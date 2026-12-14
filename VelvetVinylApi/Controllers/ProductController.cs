using VelvetVinylApi.Dtos;
using VelvetVinylApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Controllers
{
    [Route("api/")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private const long MaxImageBytes = 2 * 1024 * 1024; // 2 MB
        private static readonly HashSet<string> AllowedExtensions =
            new HashSet<string>(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };

        private readonly ApidbContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductController(ApidbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // GET /api/products?categoryId=1&search=latte   (public)
        [HttpGet("products")]
        public async Task<ActionResult<List<ProductResponse>>> GetProducts([FromQuery] int? categoryId, [FromQuery] string search)
        {
            var query = _context.Products.AsNoTracking().AsQueryable();

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(p => p.Name.Contains(term));
            }

            var products = await query
                .OrderBy(p => p.Name)
                .Select(p => new ProductResponse
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    ImageUrl = p.ImageUrl,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category.Name
                })
                .ToListAsync();

            return Ok(products);
        }

        // GET /api/products/5   (public)
        [HttpGet("products/{id:int}")]
        public async Task<ActionResult<ProductResponse>> GetProduct(int id)
        {
            var product = await _context.Products.AsNoTracking()
                .Where(p => p.Id == id)
                .Select(p => new ProductResponse
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    ImageUrl = p.ImageUrl,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category.Name
                })
                .FirstOrDefaultAsync();

            if (product == null) return NotFound();
            return Ok(product);
        }

        // POST /api/products   (admin only, multipart form-data)
        [HttpPost("products")]
        [Authorize(Roles = "Admin")]
        [RequestSizeLimit(3 * 1024 * 1024)]
        public async Task<IActionResult> AddProduct([FromForm] ProductFormRequest request)
        {
            if (!await _context.Categories.AnyAsync(c => c.Id == request.CategoryId))
            {
                return BadRequest("That category does not exist.");
            }

            var (imageUrl, imageError) = await SaveImageAsync(request.Image);
            if (imageError != null) return BadRequest(imageError);

            var product = new Product
            {
                Name = request.Name.Trim(),
                Description = request.Description?.Trim() ?? "",
                Price = request.Price,
                CategoryId = request.CategoryId,
                ImageUrl = imageUrl ?? ""
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, new ProductResponse
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                ImageUrl = product.ImageUrl,
                CategoryId = product.CategoryId
            });
        }

        // PUT /api/products/5   (admin only; image is optional - keeps the old one if omitted)
        [HttpPut("products/{id:int}")]
        [Authorize(Roles = "Admin")]
        [RequestSizeLimit(3 * 1024 * 1024)]
        public async Task<IActionResult> UpdateProduct(int id, [FromForm] ProductFormRequest request)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();

            if (!await _context.Categories.AnyAsync(c => c.Id == request.CategoryId))
            {
                return BadRequest("That category does not exist.");
            }

            var (imageUrl, imageError) = await SaveImageAsync(request.Image);
            if (imageError != null) return BadRequest(imageError);

            if (imageUrl != null)
            {
                DeleteImageFile(product.ImageUrl);
                product.ImageUrl = imageUrl;
            }

            product.Name = request.Name.Trim();
            product.Description = request.Description?.Trim() ?? "";
            product.Price = request.Price;
            product.CategoryId = request.CategoryId;

            await _context.SaveChangesAsync();

            return Ok(new ProductResponse
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                ImageUrl = product.ImageUrl,
                CategoryId = product.CategoryId
            });
        }

        // DELETE /api/products/5   (admin only)
        [HttpDelete("products/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();

            // The database cascades deletes to order items, which would silently
            // rewrite past orders. Refuse instead.
            if (await _context.OrderItems.AnyAsync(oi => oi.ProductId == id))
            {
                return Conflict("This product is part of past orders and can't be deleted. Edit it instead.");
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            DeleteImageFile(product.ImageUrl);

            return Ok(new { message = "Product deleted successfully." });
        }

        // ---- helpers ----

        // Returns (url, null) on success, (null, null) when no image was sent, (null, error) when invalid.
        private async Task<(string Url, string Error)> SaveImageAsync(IFormFile image)
        {
            if (image == null || image.Length == 0) return (null, null);

            if (image.Length > MaxImageBytes)
                return (null, "Image is too large (max 2 MB).");

            var extension = Path.GetExtension(image.FileName);
            if (string.IsNullOrEmpty(extension) || !AllowedExtensions.Contains(extension))
                return (null, "Only .jpg, .jpeg, .png and .webp images are allowed.");

            if (!await LooksLikeImageAsync(image))
                return (null, "That file is not a valid image.");

            var folder = Path.Combine(_env.WebRootPath, "images");
            Directory.CreateDirectory(folder);

            var fileName = Guid.NewGuid().ToString("N") + extension.ToLowerInvariant();
            var filePath = Path.Combine(folder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await image.CopyToAsync(stream);
            }

            return ("/images/" + fileName, null);
        }

        // Checks the first bytes of the file (JPEG / PNG / WebP), not just the file name.
        private static async Task<bool> LooksLikeImageAsync(IFormFile file)
        {
            var header = new byte[12];
            using var stream = file.OpenReadStream();
            var read = await stream.ReadAsync(header.AsMemory(0, header.Length));
            if (read < 12) return false;

            var jpeg = header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF;
            var png = header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47;
            var webp = header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46
                       && header[8] == 0x57 && header[9] == 0x45 && header[10] == 0x42 && header[11] == 0x50;

            return jpeg || png || webp;
        }

        private static readonly HashSet<string> ProtectedAssets =
            new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "beans.webp", "bg-texture.jpg", "latte.webp", "main-cup.png", "rose.png"
            };

        private void DeleteImageFile(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl) || !imageUrl.StartsWith("/images/")) return;

            var fileName = Path.GetFileName(imageUrl);
            if (ProtectedAssets.Contains(fileName)) return;

            // GetFileName strips any folder parts, so this can't escape wwwroot/images.
            var path = Path.Combine(_env.WebRootPath, "images", fileName);
            if (System.IO.File.Exists(path))
            {
                System.IO.File.Delete(path);
            }
        }
    }
}
