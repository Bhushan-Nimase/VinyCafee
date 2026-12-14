using VelvetVinylApi.Dtos;
using VelvetVinylApi.Models;
using VelvetVinylApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Controllers
{
    [Route("api/")]
    [ApiController]
    [Authorize]
    public class OrderController : ControllerBase
    {
        private const int MaxQuantityPerProduct = 50;

        private readonly ApidbContext _context;

        public OrderController(ApidbContext context)
        {
            _context = context;
        }

        // POST /api/order   (logged-in users)
        // The client only sends product ids + quantities. User, prices, total and status are set here.
        [HttpPost("order")]
        public async Task<IActionResult> PlaceOrder(CreateOrderRequest request)
        {
            var userId = User.GetUserId();
            if (userId == null || !await _context.User.AnyAsync(u => u.Id == userId.Value))
            {
                return Unauthorized();
            }

            // Merge duplicate lines (same product twice) into one.
            var lines = request.Items
                .GroupBy(i => i.ProductId)
                .Select(g => new { ProductId = g.Key, Quantity = g.Sum(i => i.Quantity) })
                .ToList();

            if (lines.Any(l => l.Quantity > MaxQuantityPerProduct))
            {
                return BadRequest($"You can order at most {MaxQuantityPerProduct} of one item.");
            }

            var productIds = lines.Select(l => l.ProductId).ToList();
            var products = await _context.Products
                .Where(p => productIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id);

            if (products.Count != productIds.Count)
            {
                return BadRequest("One or more items are no longer on the menu.");
            }

            var order = new Order
            {
                UserId = userId.Value,
                OrderDate = DateTime.UtcNow,
                Status = OrderStatus.Pending,
                Items = lines.Select(l => new OrderItem
                {
                    ProductId = l.ProductId,
                    Quantity = l.Quantity,
                    Price = products[l.ProductId].Price // price comes from the database
                }).ToList()
            };
            order.Total = order.Items.Sum(i => i.Price * i.Quantity);

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var response = await ProjectOrders(_context.Orders.AsNoTracking().Where(o => o.Id == order.Id)).FirstAsync();
            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, response);
        }

        // GET /api/orders/board   (public anonymized counter queue: active Pending/Preparing/Ready orders)
        [HttpGet("orders/board")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicBoard()
        {
            var active = await _context.Orders.AsNoTracking()
                .Where(o => o.Status == OrderStatus.Pending || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.Ready)
                .OrderByDescending(o => o.OrderDate)
                .Take(12)
                .Select(o => new
                {
                    id = o.Id,
                    status = o.Status,
                    itemCount = o.Items.Sum(i => i.Quantity),
                    orderDate = o.OrderDate
                })
                .ToListAsync();

            return Ok(active);
        }

        // GET /api/orders/my   (my order history)
        [HttpGet("orders/my")]
        public async Task<ActionResult<List<OrderResponse>>> GetMyOrders()
        {
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();

            var orders = await ProjectOrders(
                _context.Orders.AsNoTracking().Where(o => o.UserId == userId.Value)).ToListAsync();

            return Ok(orders);
        }

        // GET /api/orders?status=Pending   (admin: all orders)
        [HttpGet("orders")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<OrderResponse>>> GetAllOrders([FromQuery] string status)
        {
            var query = _context.Orders.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
            {
                var wanted = status.Trim();
                query = query.Where(o => o.Status == wanted);
            }

            return Ok(await ProjectOrders(query).ToListAsync());
        }

        // GET /api/orders/12   (the owner or an admin)
        [HttpGet("orders/{id:int}")]
        public async Task<ActionResult<OrderResponse>> GetOrder(int id)
        {
            var query = _context.Orders.AsNoTracking().Where(o => o.Id == id);

            if (!User.IsInRole("Admin"))
            {
                var userId = User.GetUserId() ?? -1;
                query = query.Where(o => o.UserId == userId);
            }

            var order = await ProjectOrders(query).FirstOrDefaultAsync();
            if (order == null) return NotFound();

            return Ok(order);
        }

        // PATCH /api/orders/12/status   (admin)  body: { "status": "Preparing" }
        [HttpPatch("orders/{id:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(int id, UpdateOrderStatusRequest request)
        {
            var status = OrderStatus.All.FirstOrDefault(s =>
                s.Equals(request.Status?.Trim(), StringComparison.OrdinalIgnoreCase));

            if (status == null)
            {
                return BadRequest($"Status must be one of: {string.Join(", ", OrderStatus.All)}.");
            }

            var order = await _context.Orders.FindAsync(id);
            if (order == null) return NotFound();

            if (order.Status == OrderStatus.Completed || order.Status == OrderStatus.Cancelled)
            {
                return Conflict($"A {order.Status.ToLower()} order can't be changed.");
            }

            order.Status = status;
            await _context.SaveChangesAsync();

            return Ok(new { id = order.Id, status = order.Status });
        }

        // POST /api/orders/12/cancel   (the owner, only while still Pending)
        [HttpPost("orders/{id:int}/cancel")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();

            var order = await _context.Orders.FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId.Value);
            if (order == null) return NotFound();

            if (order.Status != OrderStatus.Pending)
            {
                return Conflict("Only orders that are still pending can be cancelled.");
            }

            order.Status = OrderStatus.Cancelled;
            await _context.SaveChangesAsync();

            return Ok(new { id = order.Id, status = order.Status });
        }

        private static IQueryable<OrderResponse> ProjectOrders(IQueryable<Order> orders) =>
            orders
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderResponse
                {
                    Id = o.Id,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    Total = o.Total,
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
                    Items = o.Items.Select(i => new OrderItemResponse
                    {
                        ProductId = i.ProductId,
                        ProductName = i.Product.Name,
                        Quantity = i.Quantity,
                        Price = i.Price,
                        Options = i.Options
                    }).ToList()
                });
    }
}
