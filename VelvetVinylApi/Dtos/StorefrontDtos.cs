using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace VelvetVinylApi.Dtos
{
    internal static class StorefrontJson
    {
        // Turns a stored JSON string into real JSON for the response (null when empty or invalid).
        public static JsonElement? ParseOrNull(string json)
        {
            if (string.IsNullOrWhiteSpace(json)) return null;
            try
            {
                using var doc = JsonDocument.Parse(json);
                return doc.RootElement.Clone();
            }
            catch (JsonException)
            {
                return null;
            }
        }
    }

    // ---------- menu ----------

    public class StorefrontProduct
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string ImageUrl { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public string OriginNote { get; set; }
        public string Tag { get; set; }
        public bool DairyFreeDefault { get; set; }

        [JsonIgnore]
        public string OptionsJson { get; set; }

        // Sizes, milks, temperatures and extras (with their price changes) as real JSON.
        public JsonElement? Options => StorefrontJson.ParseOrNull(OptionsJson);
    }

    // ---------- placing an order ----------

    public class StorefrontLineRequest
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 50)]
        public int Quantity { get; set; }

        [StringLength(60)] public string Size { get; set; }
        [StringLength(60)] public string Milk { get; set; }
        [StringLength(20)] public string Temp { get; set; }
        public List<string> Extras { get; set; }
        [StringLength(200)] public string Note { get; set; }
    }

    // The customer sends what they picked. Prices, tax, delivery fee, tip and total are
    // always worked out on the server.
    public class StorefrontOrderRequest
    {
        [Required, MinLength(1, ErrorMessage = "An order needs at least one item.")]
        public List<StorefrontLineRequest> Items { get; set; }

        [StringLength(20)] public string Fulfillment { get; set; }   // "pickup" (default) or "delivery"
        [StringLength(100)] public string ContactName { get; set; }
        [StringLength(30)] public string Phone { get; set; }
        [StringLength(50)] public string PickupWindow { get; set; }
        [StringLength(300)] public string Address { get; set; }

        [Range(0, 100)]
        public int TipPercent { get; set; }
    }

    // ---------- orders going back to the customer ----------

    public class StorefrontLine
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string Options { get; set; }

        [JsonIgnore]
        public string SelectionJson { get; set; }

        // What the customer picked, so the order can be repeated later.
        public JsonElement? Selection => StorefrontJson.ParseOrNull(SelectionJson);
    }

    public class StorefrontOrder
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; }
        public string CustomerName { get; set; }
        public string Fulfillment { get; set; }
        public string ContactName { get; set; }
        public string Phone { get; set; }
        public string PickupWindow { get; set; }
        public string Address { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public decimal Tax { get; set; }
        public decimal Tip { get; set; }
        public decimal Total { get; set; }
        public List<StorefrontLine> Items { get; set; }
    }
}
