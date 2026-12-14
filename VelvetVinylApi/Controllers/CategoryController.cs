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
    public class CategoryController : ControllerBase
    {
        private readonly ApidbContext _context;

        public CategoryController(ApidbContext context)
        {
            _context = context;
        }

        // GET /api/categories   (public)
        [HttpGet("categories")]
        public async Task<ActionResult<List<CategoryResponse>>> GetCategories()
        {
            var categories = await _context.Categories.AsNoTracking()
                .OrderBy(c => c.Name)
                .Select(c => new CategoryResponse
                {
                    Id = c.Id,
                    Name = c.Name,
                    ProductCount = c.Products.Count
                })
                .ToListAsync();

            return Ok(categories);
        }

        // POST /api/categories   (admin only)
        [HttpPost("categories")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddCategory(CategoryRequest request)
        {
            var name = request.Name.Trim();

            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == name.ToLower()))
            {
                return Conflict("A category with this name already exists.");
            }

            var category = new Category { Name = name };
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return Ok(new CategoryResponse { Id = category.Id, Name = category.Name, ProductCount = 0 });
        }

        // PUT /api/categories/3   (admin only)
        [HttpPut("categories/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCategory(int id, CategoryRequest request)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null) return NotFound();

            var name = request.Name.Trim();

            if (await _context.Categories.AnyAsync(c => c.Id != id && c.Name.ToLower() == name.ToLower()))
            {
                return Conflict("A category with this name already exists.");
            }

            category.Name = name;
            await _context.SaveChangesAsync();

            return Ok(new CategoryResponse { Id = category.Id, Name = category.Name });
        }

        // DELETE /api/categories/3   (admin only)
        [HttpDelete("categories/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null) return NotFound();

            // Deleting a category would cascade-delete its products, so require it to be empty.
            if (await _context.Products.AnyAsync(p => p.CategoryId == id))
            {
                return Conflict("This category still has products. Move or delete them first.");
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Category deleted." });
        }
    }
}
