using CoffeeShopApi.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.IO;
using static CoffeeShopApi.Data.CoffeeShopContext;
namespace CoffeeShopApi.Controllers
{
    [Route("api/")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly ApidbContext _context;
        private readonly IWebHostEnvironment _env;
        public ProductController(ApidbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpGet("products")]
        public IActionResult GetProducts()
        {
            return Ok(_context.Products.ToList());
        }

        [HttpPost("products")]
        public async Task<IActionResult> AddProduct(
            [FromForm] string name, 
            [FromForm] decimal price,
            [FromForm] int categoryId,
            [FromForm] IFormFile? image
            )
        {
            string imageUrl = "";

            if (image != null)
            {
                var folder = Path.Combine(_env.WebRootPath, "images");
                if (!Directory.Exists(folder))
                    Directory.CreateDirectory(folder);

                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(image.FileName);
                var filePath = Path.Combine(folder, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await image.CopyToAsync(stream);
                }
                imageUrl = "/images/" + fileName;
            }

            var newProduct = new Product
            {
                Name = name,
                Price = price,
                CategoryId = categoryId,
                ImageUrl = imageUrl
            };

            _context.Products.Add(newProduct);
            _context.SaveChanges();

            return Ok(newProduct);
        }

        [HttpDelete("products/{id}")]

        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if(product == null)
            {
                return NotFound();
            }
            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok("Product deleted successfully!!!");
        }
    }
}
