using CoffeeShopApi.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using static CoffeeShopApi.Data.CoffeeShopContext;

namespace CoffeeShopApi.Controllers
{
    [Route("api/")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly ApidbContext _context;
        public OrderController(ApidbContext context)
        {
            _context = context;
        }
        [HttpPost("order")]
        public IActionResult placeOrder(Order order)
        {
            _context.Orders.Add(order);
            _context.SaveChanges();

            return Ok("Order Saved!!!");
        }

    }
}
