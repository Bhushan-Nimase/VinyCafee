using VelvetVinylApi.Dtos;
using VelvetVinylApi.Models;
using VelvetVinylApi.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using static VelvetVinylApi.Data.CoffeeShopContext;

namespace VelvetVinylApi.Controllers
{
    [Route("api/")]
    [ApiController]
    [EnableRateLimiting("auth")]
    public class AuthController : ControllerBase
    {
        private readonly ApidbContext _context;
        private readonly IPasswordService _passwords;
        private readonly ITokenService _tokens;

        public AuthController(ApidbContext context, IPasswordService passwords, ITokenService tokens)
        {
            _context = context;
            _passwords = passwords;
            _tokens = tokens;
        }

        // POST /api/register  (route matching is case-insensitive, so /api/Register still works)
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            if (await _context.User.AnyAsync(u => u.Email.ToLower() == email))
            {
                return Conflict("An account with this email already exists.");
            }

            var newUser = new User
            {
                FullName = request.FullName.Trim(),
                Email = email,
                Passwordhash = _passwords.Hash(request.Password),
                Role = "User" // role is never taken from the client
            };

            _context.User.Add(newUser);
            await _context.SaveChangesAsync();

            return Ok("New User Created!!!");
        }

        // POST /api/auth/login  (also kept as /api/login/user for the existing pages)
        [HttpPost("auth/login")]
        [HttpPost("login/user")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var user = await ValidateCredentialsAsync(request);
            if (user == null)
            {
                return Unauthorized("Invalid email or password.");
            }

            return Ok(BuildResponse(user));
        }

        // POST /api/login/admin  - same check, but only admins get through
        [HttpPost("login/admin")]
        public async Task<IActionResult> AdminLogin(LoginRequest request)
        {
            var user = await ValidateCredentialsAsync(request);
            if (user == null)
            {
                return Unauthorized("Invalid email or password.");
            }

            if (!string.Equals(user.Role?.Trim(), "Admin", StringComparison.OrdinalIgnoreCase))
            {
                return StatusCode(StatusCodes.Status403Forbidden, "Access denied: this account is not an admin.");
            }

            return Ok(BuildResponse(user));
        }

        private async Task<User> ValidateCredentialsAsync(LoginRequest request)
        {
            var email = (request.Email ?? "").Trim().ToLowerInvariant();
            var user = await _context.User.FirstOrDefaultAsync(u => u.Email.Trim().ToLower() == email);

            if (user == null || !_passwords.Verify(request.Password, user.Passwordhash, out var needsUpgrade))
            {
                return null;
            }

            if (needsUpgrade)
            {
                // Old plain-text password (or weaker hash): store it properly now.
                user.Passwordhash = _passwords.Hash(request.Password);
                await _context.SaveChangesAsync();
            }

            return user;
        }

        private AuthResponse BuildResponse(User user)
        {
            var role = string.Equals(user.Role?.Trim(), "Admin", StringComparison.OrdinalIgnoreCase)
                ? "Admin"
                : "User";

            return new AuthResponse
            {
                Token = _tokens.CreateToken(user),
                Role = role,
                FullName = user.FullName ?? ""
            };
        }
    }
}
