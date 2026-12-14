using VelvetVinylApi.Models;
using Microsoft.EntityFrameworkCore;
namespace VelvetVinylApi.Data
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

            protected override void OnModelCreating(ModelBuilder modelBuilder)
            {
                base.OnModelCreating(modelBuilder);

                modelBuilder.Entity<User>(entity =>
                {
                    // An index needs a bounded column, so cap the email length.
                    entity.Property(u => u.Email).HasMaxLength(254);
                    entity.HasIndex(u => u.Email).IsUnique();
                    entity.Property(u => u.FullName).HasMaxLength(100);
                    entity.Property(u => u.Role).HasMaxLength(20);
                });

                modelBuilder.Entity<Product>(entity =>
                {
                    entity.Property(p => p.Name).HasMaxLength(100);
                    entity.Property(p => p.Description).HasMaxLength(500);
                    entity.Property(p => p.Price).HasPrecision(18, 2);
                    entity.Property(p => p.OriginNote).HasMaxLength(120);
                    entity.Property(p => p.Tag).HasMaxLength(40);
                });

                modelBuilder.Entity<Category>(entity =>
                {
                    entity.Property(c => c.Name).HasMaxLength(50);
                });

                modelBuilder.Entity<Order>(entity =>
                {
                    entity.Property(o => o.Status).HasMaxLength(20);
                    entity.Property(o => o.Fulfillment).HasMaxLength(20);
                    entity.Property(o => o.ContactName).HasMaxLength(100);
                    entity.Property(o => o.Phone).HasMaxLength(30);
                    entity.Property(o => o.PickupWindow).HasMaxLength(50);
                    entity.Property(o => o.Address).HasMaxLength(300);
                    entity.Property(o => o.Total).HasPrecision(18, 2);
                    entity.Property(o => o.Subtotal).HasPrecision(18, 2);
                    entity.Property(o => o.DeliveryFee).HasPrecision(18, 2);
                    entity.Property(o => o.Tax).HasPrecision(18, 2);
                    entity.Property(o => o.Tip).HasPrecision(18, 2);
                });

                modelBuilder.Entity<OrderItem>(entity =>
                {
                    entity.Property(i => i.Price).HasPrecision(18, 2);
                    entity.Property(i => i.Options).HasMaxLength(500);
                    entity.Property(i => i.SelectionJson).HasMaxLength(1000);
                });
            }
        }

    }
}
