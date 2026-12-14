namespace VelvetVinylApi.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Pending";
        public decimal Total { get; set; }
        public List<OrderItem> Items { get; set; }

        // Checkout details
        public string Fulfillment { get; set; } = "pickup";   // "pickup" or "delivery"
        public string? ContactName { get; set; }
        public string? Phone { get; set; }
        public string? PickupWindow { get; set; }
        public string? Address { get; set; }

        // How the total was worked out (all calculated on the server)
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public decimal Tax { get; set; }
        public decimal Tip { get; set; }
    }
    public class OrderItem
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public Order? Order { get; set; }
        public int ProductId { get; set; }
        public Product? Product { get; set; }
        public int Quantity { get; set; }

        // Unit price including the chosen size, milk and extras
        public decimal Price { get; set; }

        // What the customer picked, readable ("Double (8oz) · Iced · Oat Milk") and as JSON for reordering
        public string? Options { get; set; }
        public string? SelectionJson { get; set; }
    }
}
