using CoffeeShopApi.Models;
using Microsoft.EntityFrameworkCore;
namespace CoffeeShopApi.Data
{
    public class CoffeeShopContext
    {
        public class ApidbContext : DbContext
        {
            public ApidbContext(DbContextOptions<ApidbContext> options) : base(options)
            {
            }
                public DbSet<User> User { get; set; }
                public DbSet<Category> Categories { get; set; }
                public DbSet<Order> Orders { get; set; }
                public DbSet<Product> Products { get; set; }
                public DbSet<OrderItem> OrderItems { get; set; }


        }

    }
}
