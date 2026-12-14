using VelvetVinylApi.Models;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Services
{
    public class StorefrontSeedResult
    {
        public int CategoriesAdded { get; set; }
        public int ItemsAdded { get; set; }
        public int ItemsUpdated { get; set; }
    }

    /// <summary>
    /// The storefront's starter menu. Safe to run any number of times: it adds what is missing and
    /// keeps the storefront-only details (options, origin, tag, dairy-free default) in sync for items
    /// that already exist by name. It never touches the price, description or photo an admin may
    /// have changed. The admin console does not edit options, so refreshing them here also lets
    /// existing databases pick up renamed or repriced choices.
    /// </summary>
    public static class StorefrontMenuSeeder
    {
        private record SeedItem(
            string Name, string Category, decimal Price, string OriginNote,
            string Description, string Tag, bool DairyFree, string OptionsJson);

        private static readonly SeedItem[] Items =
        {
            new SeedItem("Forest Cortado", "Espresso", 240m, "House Blend · 4oz / 8oz", "Double ristretto pulled at 9 bars with textured microfoam and dark cacao aromatics.", "Signature", false,
                """{"sizes":[{"label":"Classic (4.5oz)","delta":0},{"label":"Double (8oz)","delta":70}],"milks":[{"label":"Oat Milk","delta":0},{"label":"Whole Milk","delta":0},{"label":"Almond Milk","delta":40},{"label":"Macadamia Milk","delta":60}],"temps":["Hot","Iced"],"extras":[{"label":"Extra Espresso Shot","delta":90},{"label":"Raw Wildflower Honey","delta":40},{"label":"Vanilla Bean Syrup","delta":50}]}"""),
            new SeedItem("Single-Origin V60", "Espresso", 300m, "Ethiopia · Washed", "Hand-poured filter coffee yielding bright bergamot, white peach, and clean jasmine tea clarity.", "Single Lot", true,
                """{"sizes":[{"label":"Carafe (10oz)","delta":0},{"label":"Sharing (16oz)","delta":100}],"temps":["Hot","Iced"],"extras":[{"label":"Side of Oat Cream","delta":40}]}"""),
            new SeedItem("Kyoto Slow-Drip Bottle", "Espresso", 320m, "14-Hr Cold Extraction · 250ml", "Ice-water tower drip brewed drop by drop for syrupy body, dark cherry depth, and zero bitterness.", null, true,
                """{"sizes":[{"label":"250ml Glass Bottle","delta":0},{"label":"500ml Share Bottle","delta":220}],"temps":["Iced"],"extras":[{"label":"Orange Peel Twist","delta":20},{"label":"Side of Oat Milk","delta":40}]}"""),
            new SeedItem("Iced Uji Matcha Oat", "Matcha & Tea", 320m, "Kyoto First Harvest", "Stone-milled shade-grown tencha whisked to order with bamboo chasen over chilled oat milk.", "House Favorite", true,
                """{"sizes":[{"label":"Regular (8oz)","delta":0},{"label":"Large (12oz)","delta":60}],"milks":[{"label":"Oat Milk","delta":0},{"label":"Whole Milk","delta":0},{"label":"Almond Milk","delta":40},{"label":"Macadamia Milk","delta":60}],"temps":["Iced","Hot"],"extras":[{"label":"Extra Matcha Whisk","delta":100},{"label":"Raw Wildflower Honey","delta":40}]}"""),
            new SeedItem("Hojicha Roasted Latte", "Matcha & Tea", 280m, "Charcoal Roasted · Low Caffeine", "Slow-roasted Kyoto bancha leaves stone-ground for comforting notes of toasted hazelnut and caramel.", null, true,
                """{"sizes":[{"label":"Regular (8oz)","delta":0},{"label":"Large (12oz)","delta":60}],"milks":[{"label":"Oat Milk","delta":0},{"label":"Whole Milk","delta":0},{"label":"Almond Milk","delta":40},{"label":"Macadamia Milk","delta":60}],"temps":["Hot","Iced"],"extras":[{"label":"Maple Reduction","delta":50},{"label":"Extra Espresso Shot","delta":90}]}"""),
            new SeedItem("Nordic Cardamom Knot", "Pastries", 180m, "Baked 6:30 AM Daily", "Hand-braided laminated spelt brioche infused with freshly mortar-crushed green cardamom pods.", "Fresh Batch", false,
                """{"sizes":[{"label":"Single Knot","delta":0},{"label":"Box of 4","delta":600}],"extras":[{"label":"Warmed in Oven","delta":0},{"label":"Cultured Butter Cup","delta":60}]}"""),
            new SeedItem("Bronte Pistachio Croissant", "Pastries", 260m, "72-Hr Fermented Butter", "Crisp honeycomb lamination filled with roasted Sicilian pistachio praline and crushed green nuts.", null, false,
                """{"sizes":[{"label":"Single Croissant","delta":0},{"label":"Box of 4","delta":800}],"extras":[{"label":"Warmed in Oven","delta":0}]}"""),
            new SeedItem("Ethiopia Worka Sakaro", "Whole Beans", 1450m, "Gedeb · 2,100m · Light Roast", "Whole specialty beans roasted every Tuesday. Expect bergamot zest, nectarine, and crisp honey finish.", "Roast Lot 14", true,
                """{"sizes":[{"label":"250g Tin","delta":0},{"label":"500g Bag","delta":1250}],"extras":[{"label":"Grind for Espresso","delta":0},{"label":"Grind for Pour-Over","delta":0}]}"""),
            new SeedItem("Colombia Pink Bourbon", "Whole Beans", 1600m, "Huila · 1,850m · Washed", "Rare Pink Bourbon cultivar balanced with blood orange acidity, raw panela sweetness, and silky cacao.", null, true,
                """{"sizes":[{"label":"250g Tin","delta":0},{"label":"500g Bag","delta":1400}],"extras":[{"label":"Grind for Espresso","delta":0},{"label":"Grind for Pour-Over","delta":0}]}"""),
        };

        public static async Task<StorefrontSeedResult> SeedAsync(ApidbContext db)
        {
            var result = new StorefrontSeedResult();
            var categories = await db.Categories.ToListAsync();
            var products = await db.Products.ToListAsync();

            foreach (var item in Items)
            {
                var category = categories.FirstOrDefault(c =>
                    string.Equals(c.Name, item.Category, StringComparison.OrdinalIgnoreCase));

                if (category == null)
                {
                    category = new Category { Name = item.Category };
                    db.Categories.Add(category);
                    categories.Add(category);
                    result.CategoriesAdded++;
                }

                var existing = products.FirstOrDefault(p =>
                    string.Equals(p.Name, item.Name, StringComparison.OrdinalIgnoreCase));

                if (existing == null)
                {
                    var product = new Product
                    {
                        Name = item.Name,
                        Description = item.Description,
                        Price = item.Price,
                        ImageUrl = "",
                        Category = category, // linked by navigation, so brand-new categories work too
                        OriginNote = item.OriginNote,
                        Tag = item.Tag,
                        DairyFreeDefault = item.DairyFree,
                        OptionsJson = item.OptionsJson
                    };
                    db.Products.Add(product);
                    products.Add(product);
                    result.ItemsAdded++;
                    continue;
                }

                var changed = false;
                if (existing.OptionsJson != item.OptionsJson) { existing.OptionsJson = item.OptionsJson; changed = true; }
                if (existing.OriginNote != item.OriginNote) { existing.OriginNote = item.OriginNote; changed = true; }
                if (existing.Tag != item.Tag) { existing.Tag = item.Tag; changed = true; }
                if (existing.DairyFreeDefault != item.DairyFree) { existing.DairyFreeDefault = item.DairyFree; changed = true; }
                if (changed) result.ItemsUpdated++;
            }

            await db.SaveChangesAsync();
            return result;
        }
    }
}
