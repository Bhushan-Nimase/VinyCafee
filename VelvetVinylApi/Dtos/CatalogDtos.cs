using System.ComponentModel.DataAnnotations;

namespace VelvetVinylApi.Dtos
{
    public class ProductFormRequest
    {
        [Required, StringLength(100, MinimumLength = 2)]
        public string Name { get; set; }

        [StringLength(500)]
        public string Description { get; set; }

        [Range(typeof(decimal), "0.01", "100000")]
        public decimal Price { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Pick a category.")]
        public int CategoryId { get; set; }

        public IFormFile Image { get; set; }
    }

    public class ProductResponse
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string ImageUrl { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
    }

    public class CategoryRequest
    {
        [Required, StringLength(50, MinimumLength = 2)]
        public string Name { get; set; }
    }

    public class CategoryResponse
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int ProductCount { get; set; }
    }
}
