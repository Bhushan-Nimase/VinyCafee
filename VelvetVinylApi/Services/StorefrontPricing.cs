using System.Text.Json;
using VelvetVinylApi.Dtos;
using VelvetVinylApi.Models;

namespace VelvetVinylApi.Services
{
    public class OptionChoice
    {
        public string Label { get; set; }
        public decimal Delta { get; set; }
    }

    // What a customer can choose for a product. Stored as JSON in Product.OptionsJson.
    public class ProductOptions
    {
        public List<OptionChoice> Sizes { get; set; } = new List<OptionChoice>();
        public List<OptionChoice> Milks { get; set; } = new List<OptionChoice>();
        public List<string> Temps { get; set; } = new List<string>();
        public List<OptionChoice> Extras { get; set; } = new List<OptionChoice>();

        private static readonly JsonSerializerOptions JsonSettings = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };

        public static ProductOptions Parse(string json)
        {
            if (string.IsNullOrWhiteSpace(json)) return new ProductOptions();
            try
            {
                var parsed = JsonSerializer.Deserialize<ProductOptions>(json, JsonSettings) ?? new ProductOptions();
                parsed.Sizes ??= new List<OptionChoice>();
                parsed.Milks ??= new List<OptionChoice>();
                parsed.Temps ??= new List<string>();
                parsed.Extras ??= new List<OptionChoice>();
                return parsed;
            }
            catch (JsonException)
            {
                return new ProductOptions();
            }
        }
    }

    public class PricedLine
    {
        public decimal UnitPrice { get; set; }
        public string Summary { get; set; }
        public string SelectionJson { get; set; }
    }

    public class OrderTotals
    {
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public decimal Tax { get; set; }
        public decimal Tip { get; set; }
        public decimal Total { get; set; }
    }

    /// <summary>
    /// The pricing rules. The storefront shows an estimate using the same rules (whole cents,
    /// rounding half up), but this is the version that counts.
    /// </summary>
    public static class StorefrontPricing
    {
        public const decimal FreeDeliveryThreshold = 999m;
        public const decimal DeliveryFee = 49m;
        public const decimal TaxRate = 0.05m;
        public static readonly int[] TipPercents = { 0, 10, 15, 20 };

        public static decimal Round2(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);

        /// <summary>
        /// Checks the customer's choices against the product's options and works out the unit price.
        /// Returns null (and an error message) when a choice isn't offered for this product.
        /// </summary>
        public static PricedLine PriceLine(Product product, StorefrontLineRequest line, out string error)
        {
            error = null;
            var options = ProductOptions.Parse(product.OptionsJson);

            // Size: the first one is the default. Products without sizes are sold as "Standard".
            var size = "Standard";
            var sizeDelta = 0m;
            if (options.Sizes.Count > 0)
            {
                var wanted = string.IsNullOrWhiteSpace(line.Size) ? options.Sizes[0].Label : line.Size;
                var match = options.Sizes.FirstOrDefault(s => s.Label == wanted);
                if (match == null)
                {
                    error = $"\"{wanted}\" isn't a size option for {product.Name}.";
                    return null;
                }
                size = match.Label;
                sizeDelta = match.Delta;
            }

            string milk = null;
            var milkDelta = 0m;
            if (options.Milks.Count > 0)
            {
                var wanted = string.IsNullOrWhiteSpace(line.Milk) ? options.Milks[0].Label : line.Milk;
                var match = options.Milks.FirstOrDefault(m => m.Label == wanted);
                if (match == null)
                {
                    error = $"\"{wanted}\" isn't a milk option for {product.Name}.";
                    return null;
                }
                milk = match.Label;
                milkDelta = match.Delta;
            }

            string temp = null;
            if (options.Temps.Count > 0)
            {
                var wanted = string.IsNullOrWhiteSpace(line.Temp) ? options.Temps[0] : line.Temp;
                temp = options.Temps.FirstOrDefault(t => t == wanted);
                if (temp == null)
                {
                    error = $"\"{wanted}\" isn't a temperature option for {product.Name}.";
                    return null;
                }
            }

            var extras = new List<string>();
            var extrasDelta = 0m;
            foreach (var label in (line.Extras ?? new List<string>()).Distinct())
            {
                var match = options.Extras.FirstOrDefault(e => e.Label == label);
                if (match == null)
                {
                    error = $"\"{label}\" isn't an extra for {product.Name}.";
                    return null;
                }
                extras.Add(match.Label);
                extrasDelta += match.Delta;
            }

            var note = (line.Note ?? "").Trim();

            // Same order the storefront uses: size, temperature, milk, extras, then the note.
            var parts = new List<string> { size };
            if (temp != null) parts.Add(temp);
            if (milk != null) parts.Add(milk);
            parts.AddRange(extras);
            if (note.Length > 0) parts.Add($"\"{note}\"");

            var summary = string.Join(" · ", parts);
            if (summary.Length > 500) summary = summary.Substring(0, 500);

            return new PricedLine
            {
                UnitPrice = Round2(product.Price + sizeDelta + milkDelta + extrasDelta),
                Summary = summary,
                SelectionJson = JsonSerializer.Serialize(new { size, milk, temp, extras, note })
            };
        }

        public static OrderTotals CalculateTotals(decimal subtotal, bool delivery, int tipPercent)
        {
            subtotal = Round2(subtotal);
            var fee = delivery && subtotal > 0 && subtotal < FreeDeliveryThreshold ? DeliveryFee : 0m;
            var tax = Round2(subtotal * TaxRate);
            var tip = Round2(subtotal * tipPercent / 100m);

            return new OrderTotals
            {
                Subtotal = subtotal,
                DeliveryFee = fee,
                Tax = tax,
                Tip = tip,
                Total = Round2(subtotal + fee + tax + tip)
            };
        }
    }
}
