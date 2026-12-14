using VelvetVinylApi.Dtos;
using VelvetVinylApi.Models;
using VelvetVinylApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Controllers
{
    /// <summary>
    /// Endpoints for the React storefront (the "frontend" folder).
    /// The existing admin pages keep using the original product and order endpoints.
    /// </summary>
    [Route("api/storefront/")]
    [ApiController]
    public class StorefrontController : ControllerBase
    {
        private const int MaxQuantityPerProduct = 50;
        private const string StatusPending = "Pending";

        private static int _seededThisRun; // 0 = not yet, 1 = done

        private readonly ApidbContext _context;
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _config;
        private readonly ILogger<StorefrontController> _logger;

        public StorefrontController(
            ApidbContext context, IWebHostEnvironment env, IConfiguration config, ILogger<StorefrontController> logger)
        {
            _context = context;
            _env = env;
            _config = config;
            _logger = logger;
        }

        // GET /api/storefront/menu   (public) - every item with its options, in display order
        [HttpGet("menu")]
        public async Task<ActionResult<List<StorefrontProduct>>> GetMenu()
        {
            // While developing, the first menu request adds the storefront's starter menu so the page
            // isn't empty. Turn it off with  "Seed": { "StorefrontMenu": false }  in appsettings.
            if (_env.IsDevelopment()
                && _config.GetValue("Seed:StorefrontMenu", true)
                && Interlocked.Exchange(ref _seededThisRun, 1) == 0)
            {
                try
                {
                    var seeded = await StorefrontMenuSeeder.SeedAsync(_context);
                    _logger.LogInformation(
                        "Storefront menu: {Added} items added, {Updated} updated, {Categories} categories added.",
                        seeded.ItemsAdded, seeded.ItemsUpdated, seeded.CategoriesAdded);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not add the starter menu. Has the database been updated (dotnet ef database update)?");
                }
            }

            var menu = await _context.Products.AsNoTracking()
                .OrderBy(p => p.Category.Name)
                .ThenBy(p => p.Id)
                .Select(p => new StorefrontProduct
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    ImageUrl = p.ImageUrl,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category.Name,
                    OriginNote = p.OriginNote,
                    Tag = p.Tag,
                    DairyFreeDefault = p.DairyFreeDefault,
                    OptionsJson = p.OptionsJson
                })
                .ToListAsync();

            return Ok(menu);
        }

        // POST /api/storefront/seed-menu   (admin) - adds any missing starter items
        [HttpPost("seed-menu")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SeedMenu()
        {
            return Ok(await StorefrontMenuSeeder.SeedAsync(_context));
        }

        // POST /api/storefront/orders   (signed in)
        [HttpPost("orders")]
        [Authorize]
        public async Task<IActionResult> PlaceOrder(StorefrontOrderRequest request)
        {
            var userId = User.GetUserId();
            var account = userId == null
                ? null
                : await _context.User.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (account == null) return Unauthorized();

            // ---- checkout details ----
            var fulfillment = (request.Fulfillment ?? "pickup").Trim().ToLowerInvariant();
            if (fulfillment != "pickup" && fulfillment != "delivery")
                return BadRequest("Fulfillment must be 'pickup' or 'delivery'.");

            if (!StorefrontPricing.TipPercents.Contains(request.TipPercent))
                return BadRequest("Tip must be 0, 10, 15 or 20 percent.");

            var contactName = string.IsNullOrWhiteSpace(request.ContactName)
                ? account.FullName
                : request.ContactName.Trim();
            if (string.IsNullOrWhiteSpace(contactName) || contactName.Length < 2)
                return BadRequest("Please enter your name.");

            var phone = request.Phone?.Trim();
            var phoneDigits = phone?.Count(char.IsDigit) ?? 0;
            if (!string.IsNullOrEmpty(phone) && (phoneDigits < 10 || phoneDigits > 12))
                return BadRequest("Enter a valid 10-digit Indian phone number.");

            var address = request.Address?.Trim();
            if (fulfillment == "delivery" && (address == null || address.Length < 6))
                return BadRequest("Enter a flat or street address for bike courier delivery.");

            // ---- items ----
            if (request.Items.Any(i => i.Extras != null && i.Extras.Any(e => e == null || e.Length > 60)))
                return BadRequest("One of the extras isn't valid.");

            var tooMany = request.Items
                .GroupBy(i => i.ProductId)
                .Any(g => g.Sum(i => i.Quantity) > MaxQuantityPerProduct);
            if (tooMany)
                return BadRequest($"You can order at most {MaxQuantityPerProduct} of one item.");

            var productIds = request.Items.Select(i => i.ProductId).Distinct().ToList();
            var products = await _context.Products.AsNoTracking()
                .Where(p => productIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id);
            if (products.Count != productIds.Count)
                return BadRequest("One or more items are no longer on the menu.");

            var orderItems = new List<OrderItem>();
            foreach (var line in request.Items)
            {
                var product = products[line.ProductId];
                var priced = StorefrontPricing.PriceLine(product, line, out var error);
                if (priced == null) return BadRequest(error);

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = line.Quantity,
                    Price = priced.UnitPrice,          // from the database, never from the browser
                    Options = priced.Summary,
                    SelectionJson = priced.SelectionJson
                });
            }

            var subtotal = orderItems.Sum(i => i.Price * i.Quantity);
            var totals = StorefrontPricing.CalculateTotals(subtotal, fulfillment == "delivery", request.TipPercent);

            var order = new Order
            {
                UserId = account.Id,
                OrderDate = DateTime.UtcNow,
                Status = StatusPending,
                Fulfillment = fulfillment,
                ContactName = contactName,
                Phone = phone,
                PickupWindow = fulfillment == "pickup" ? request.PickupWindow?.Trim() : null,
                Address = fulfillment == "delivery" ? address : null,
                Subtotal = totals.Subtotal,
                DeliveryFee = totals.DeliveryFee,
                Tax = totals.Tax,
                Tip = totals.Tip,
                Total = totals.Total,
                Items = orderItems
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var saved = await ProjectOrders(_context.Orders.AsNoTracking().Where(o => o.Id == order.Id)).FirstAsync();
            return Created($"/api/orders/{order.Id}", saved);
        }

        // GET /api/storefront/orders/my   (signed in) - newest first
        [HttpGet("orders/my")]
        [Authorize]
        public async Task<ActionResult<List<StorefrontOrder>>> GetMyOrders()
        {
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();

            var orders = await ProjectOrders(
                _context.Orders.AsNoTracking().Where(o => o.UserId == userId.Value)).ToListAsync();

            return Ok(orders);
        }

        private static IQueryable<StorefrontOrder> ProjectOrders(IQueryable<Order> orders) =>
            orders
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new StorefrontOrder
                {
                    Id = o.Id,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    CustomerName = o.User.FullName,
                    Fulfillment = o.Fulfillment,
                    ContactName = o.ContactName,
                    Phone = o.Phone,
                    PickupWindow = o.PickupWindow,
                    Address = o.Address,
                    Subtotal = o.Subtotal,
                    DeliveryFee = o.DeliveryFee,
                    Tax = o.Tax,
                    Tip = o.Tip,
                    Total = o.Total,
                    Items = o.Items.Select(i => new StorefrontLine
                    {
                        ProductId = i.ProductId,
                        ProductName = i.Product.Name,
                        Quantity = i.Quantity,
                        Price = i.Price,
                        Options = i.Options,
                        SelectionJson = i.SelectionJson
                    }).ToList()
                });
    }
}
