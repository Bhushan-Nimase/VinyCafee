using System.ComponentModel.DataAnnotations;

namespace VelvetVinylApi.Dtos
{
    public static class OrderStatus
    {
        public const string Pending = "Pending";
        public const string Preparing = "Preparing";
        public const string Ready = "Ready";
        public const string Completed = "Completed";
        public const string Cancelled = "Cancelled";

        public static readonly string[] All = { Pending, Preparing, Ready, Completed, Cancelled };
    }

    public class OrderItemRequest
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 50)]
        public int Quantity { get; set; }
    }

    // Only product ids and quantities come from the client.
    // User, prices, total and status are decided by the server.
    public class CreateOrderRequest
    {
        [Required, MinLength(1, ErrorMessage = "An order needs at least one item.")]
        public List<OrderItemRequest> Items { get; set; }
    }

    public class UpdateOrderStatusRequest
    {
        [Required]
        public string Status { get; set; }
    }

    public class OrderItemResponse
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public string Options { get; set; }
    }

    public class OrderResponse
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; }
        public decimal Total { get; set; }
        public string CustomerName { get; set; }

        // Checkout details (shown in the admin console; empty on orders created by the old API flow)
        public string Fulfillment { get; set; }
        public string ContactName { get; set; }
        public string Phone { get; set; }
        public string PickupWindow { get; set; }
        public string Address { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public decimal Tax { get; set; }
        public decimal Tip { get; set; }

        public List<OrderItemResponse> Items { get; set; }
    }
}
