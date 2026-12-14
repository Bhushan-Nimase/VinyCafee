using VelvetVinylApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Controllers
{
    [Route("api/admin/")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class MenuSeedController : ControllerBase
    {
        // Nocturne Roastery curated specialty coffeehouse menu.
        // Prices can be adjusted at any time from the Admin Roastery Console.
        private static readonly Dictionary<string, (string Name, string Description, decimal Price)[]> Sample =
            new Dictionary<string, (string Name, string Description, decimal Price)[]>
            {
                ["Signature Espresso"] = new[]
                {
                    ("Double Ristretto Espresso", "Syrupy dual-shot pull from single-estate Chikmagalur Arabica with a dark cocoa finish.", 110m),
                    ("Velvet Cortado", "Equal parts double espresso and silky micro-foamed milk, balanced and bold.", 140m),
                    ("Nocturne Crema Latte", "Slow-steamed milk over burnt-caramel espresso with toasted hazelnut aroma.", 170m),
                    ("Madagascar Vanilla Flat White", "Double ristretto layered with velvety textured milk and real vanilla bean.", 180m),
                    ("Spiced Cacao Mocha", "70% dark couverture ganache melted into fresh espresso and steamed milk.", 190m),
                    ("Brass Filter Kaapi", "Traditional South Indian slow-drip decoction frothed with farm milk and jaggery hint.", 95m)
                },
                ["Cold Brew & Pour-Over"] = new[]
                {
                    ("18-Hour Kyoto Cold Brew", "Steeped overnight in chilled filtered water; clean dark chocolate and stone-fruit finish.", 180m),
                    ("Valencia Espresso Tonic", "Chilled double espresso layered over botanical tonic water and charred orange peel.", 210m),
                    ("Brown Sugar Shaken Espresso", "Hand-shaken espresso with muscovado syrup and oat milk over crystal ice.", 195m),
                    ("V60 Single-Origin Pour-Over", "Hand-poured filter brew highlighting bright berry acidity and floral aromatics.", 200m),
                    ("Salted Caramel Cold Foam Brew", "Velvety cold brew crowned with whipped sea-salt caramel micro-foam.", 215m)
                },
                ["Matcha & Artisanal Teas"] = new[]
                {
                    ("Ceremonial Uji Matcha Latte", "First-harvest stone-ground Japanese matcha whisked to order with milk.", 220m),
                    ("Iced Strawberry Matcha Cloud", "House berry compote, chilled milk, and whisked ceremonial matcha.", 240m),
                    ("Kashmiri Saffron Kahwa", "Whole-leaf green tea steeped with crushed green cardamom, almonds, and saffron.", 140m),
                    ("Slow-Simmered Masala Chai", "Assam CTC brewed with crushed ginger, black pepper, and green cardamom.", 85m),
                    ("Single-Estate Hot Chocolate", "Rich 70% dark couverture whisked into steamed milk with toasted cacao nibs.", 185m)
                },
                ["Artisan Bakery & Savory"] = new[]
                {
                    ("Cultured Butter Croissant", "27-layer laminated French pastry baked golden every morning.", 130m),
                    ("Pain au Chocolat", "Crisp flaky pastry wrapped around twin batons of dark Belgian chocolate.", 160m),
                    ("Burnt Basque Cheesecake", "Caramelised amber crust with a molten, custard-soft vanilla cream centre.", 240m),
                    ("Espresso Walnut Brownie", "Fudgy dark chocolate square laced with roasted walnuts and flaky sea salt.", 150m),
                    ("Truffle Mushroom Brioche", "Roasted wild mushrooms, aged cheddar, and herb oil on toasted brioche.", 220m),
                    ("Pesto Mozzarella Focaccia", "Rosemary focaccia pressed warm with house basil pesto and heirloom tomato.", 210m)
                },
                ["Whole Bean & Roasts"] = new[]
                {
                    ("Midnight Blend (250g Beans)", "Dark-medium roast: dark chocolate, toasted almond, and roasted molasses notes.", 480m),
                    ("Chikmagalur Estate (250g Beans)", "Medium-light roast: blood orange, wildflower honey, and cacao nib.", 540m),
                    ("Monsoon Malabar (250g Beans)", "Low-acid artisanal roast with cedar spice, walnut, and lingering crema body.", 510m)
                }
            };

        private readonly ApidbContext _context;

        public MenuSeedController(ApidbContext context)
        {
            _context = context;
        }

        // POST /api/admin/sample-menu?replaceUnused=false
        // Adds missing categories and items. When replaceUnused=true, un-ordered old items and empty categories are cleared first.
        [HttpPost("sample-menu")]
        public async Task<IActionResult> AddSampleMenu([FromQuery] bool replaceUnused = false)
        {
            int removedItems = 0;

            if (replaceUnused)
            {
                var orderedProductIds = await _context.OrderItems
                    .Select(oi => oi.ProductId)
                    .Distinct()
                    .ToListAsync();

                var removableProducts = await _context.Products
                    .Where(p => !orderedProductIds.Contains(p.Id))
                    .ToListAsync();

                if (removableProducts.Count > 0)
                {
                    _context.Products.RemoveRange(removableProducts);
                    removedItems = removableProducts.Count;
                    await _context.SaveChangesAsync();
                }

                var emptyCategories = await _context.Categories
                    .Where(c => !c.Products.Any())
                    .ToListAsync();

                if (emptyCategories.Count > 0)
                {
                    _context.Categories.RemoveRange(emptyCategories);
                    await _context.SaveChangesAsync();
                }
            }

            var categories = await _context.Categories.ToListAsync();
            var existingNames = new HashSet<string>(
                await _context.Products.Select(p => p.Name).ToListAsync(),
                StringComparer.OrdinalIgnoreCase);

            int categoriesAdded = 0, itemsAdded = 0;

            foreach (var entry in Sample)
            {
                var category = categories.FirstOrDefault(c =>
                    string.Equals(c.Name, entry.Key, StringComparison.OrdinalIgnoreCase));

                if (category == null)
                {
                    category = new Category { Name = entry.Key };
                    _context.Categories.Add(category);
                    categories.Add(category);
                    categoriesAdded++;
                }

                foreach (var item in entry.Value)
                {
                    if (!existingNames.Add(item.Name)) continue;

                    _context.Products.Add(new Product
                    {
                        Name = item.Name,
                        Description = item.Description,
                        Price = item.Price,
                        ImageUrl = "",
                        Category = category
                    });
                    itemsAdded++;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { categoriesAdded, itemsAdded, removedItems });
        }
    }
}
