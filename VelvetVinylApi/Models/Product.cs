namespace VelvetVinylApi.Models
{
    public class Product
    {
        public int Id { get; set; } 
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string? ImageUrl { get; set; }
        public int CategoryId { get; set; }
        public Category? Category { get; set; }

        // Storefront details. All optional: items added in the admin panel can leave them empty.
        public string? OriginNote { get; set; }
        public string? Tag { get; set; }
        public bool DairyFreeDefault { get; set; }

        // Choices the customer can make and what they cost, as JSON:
        // { "sizes": [{"label":"Large (12oz)","delta":1}], "milks": [...], "temps": ["Hot","Iced"], "extras": [...] }
        public string? OptionsJson { get; set; }
    }
}
