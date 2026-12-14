using VelvetVinylApi.Models;
using VelvetVinylApi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using System.Security.Claims;
using System.Text;
using System.Threading.RateLimiting;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // ---- Database ----
            builder.Services.AddDbContext<ApidbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

            // ---- JWT settings (the key is a secret: never put it in code or in git) ----
            var jwtSection = builder.Configuration.GetSection("Jwt");
            builder.Services.Configure<JwtSettings>(jwtSection);
            var jwt = jwtSection.Get<JwtSettings>() ?? new JwtSettings();

            builder.Services.AddScoped<IPasswordService, PasswordService>();
            builder.Services.AddScoped<ITokenService, TokenService>();

            // ---- CORS: only the origins listed in Cors:AllowedOrigins ----
            var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowFrontend", policy =>
                {
                    if (allowedOrigins.Length > 0)
                    {
                        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
                    }
                });
            });

            // ---- Authentication / authorization ----
            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.RequireHttpsMetadata = !builder.Environment.IsDevelopment();
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
                        ValidateIssuer = true,
                        ValidIssuer = jwt.Issuer,
                        ValidateAudience = true,
                        ValidAudience = jwt.Audience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.FromMinutes(1),
                        RoleClaimType = ClaimTypes.Role,
                        NameClaimType = ClaimTypes.NameIdentifier
                    };
                });
            builder.Services.AddAuthorization();

            // ---- Rate limiting for login/register (10 requests per minute per IP) ----
            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.AddPolicy("auth", httpContext =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                        _ => new FixedWindowRateLimiterOptions
                        {
                            PermitLimit = 10,
                            Window = TimeSpan.FromMinutes(1),
                            QueueLimit = 0
                        }));
            });

            // ---- Response compression (smaller JSON and static assets) ----
            builder.Services.AddResponseCompression(options =>
            {
                options.EnableForHttps = true;
                options.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(
                    new[] { "application/json", "image/svg+xml" });
            });

            builder.Services.AddProblemDetails();
            builder.Services.AddControllers();
            builder.Services.AddOpenApi();

            var app = builder.Build();

            // Checked here (not earlier) so design-time tools like `dotnet ef` can still load the app.
            if (string.IsNullOrWhiteSpace(jwt.Key) || jwt.Key.Length < 32)
            {
                throw new InvalidOperationException(
                    "Jwt:Key is missing or shorter than 32 characters. Set it once with:\n" +
                    "  dotnet user-secrets set \"Jwt:Key\" \"<a long random string, 64+ characters>\"\n" +
                    "In production, set the Jwt__Key environment variable instead.");
            }

            // ---- Seed the first admin from config (replaces the manual SQL UPDATE) ----
            await SeedAdminAsync(app);

            // ---- HTTP pipeline ----
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                app.MapScalarApiReference();
            }
            else
            {
                app.UseExceptionHandler();
            }

            app.UseHttpsRedirection();

            // ---- Static files: the built React app (frontend -> wwwroot) and uploaded photos ----
            app.UseResponseCompression();
            app.UseDefaultFiles();
            app.UseStaticFiles(new StaticFileOptions
            {
                OnPrepareResponse = context =>
                {
                    var path = context.Context.Request.Path.Value ?? string.Empty;

                    // Vite fingerprints files in /assets, and uploaded photos are stored under
                    // random names, so both can be cached for a long time.
                    if (path.StartsWith("/assets/", StringComparison.OrdinalIgnoreCase)
                        || path.StartsWith("/src/assets/", StringComparison.OrdinalIgnoreCase)
                        || path.StartsWith("/images/", StringComparison.OrdinalIgnoreCase))
                    {
                        context.Context.Response.Headers.CacheControl = "public,max-age=31536000,immutable";
                    }
                    else if (path.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
                    {
                        // Always revalidate the app shell so new deploys are picked up.
                        context.Context.Response.Headers.CacheControl = "no-cache";
                    }
                }
            });

            app.UseCors("AllowFrontend");
            app.UseRateLimiter();

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();

            // Unknown /api routes must return 404 instead of the React app shell.
            app.Map("/api/{**path}", () => Results.NotFound());

            // Every other route is handled by the React app (client-side navigation).
            app.MapFallbackToFile("index.html");

            app.Run();
        }

        // Creates the admin account if Admin:Email / Admin:Password are configured.
        // Set them with:  dotnet user-secrets set "Admin:Email" "you@example.com"
        //                 dotnet user-secrets set "Admin:Password" "a-strong-password"
        private static async Task SeedAdminAsync(WebApplication app)
        {
            var email = app.Configuration["Admin:Email"];
            var password = app.Configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            if (password.Length < 8)
            {
                app.Logger.LogWarning("Admin:Password is shorter than 8 characters, so no admin was seeded.");
                return;
            }

            try
            {
                using var scope = app.Services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<ApidbContext>();
                var hasher = scope.ServiceProvider.GetRequiredService<IPasswordService>();

                var normalized = email.Trim().ToLowerInvariant();
                var existing = await db.User.FirstOrDefaultAsync(u => u.Email.ToLower() == normalized);

                if (existing == null)
                {
                    db.User.Add(new User
                    {
                        FullName = "Administrator",
                        Email = normalized,
                        Passwordhash = hasher.Hash(password),
                        Role = "Admin"
                    });
                    await db.SaveChangesAsync();
                    app.Logger.LogInformation("Seeded admin account {Email}.", normalized);
                }
                else if (existing.Role != "Admin")
                {
                    existing.Role = "Admin";
                    await db.SaveChangesAsync();
                    app.Logger.LogInformation("Promoted {Email} to Admin.", normalized);
                }
            }
            catch (Exception ex)
            {
                // Most likely the database or migrations aren't ready yet. Don't block startup.
                app.Logger.LogWarning(ex, "Could not seed the admin account.");
            }
        }
    }
}
