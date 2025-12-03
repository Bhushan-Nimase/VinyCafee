using CoffeeShopApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using static CoffeeShopApi.Data.CoffeeShopContext;

namespace CoffeeShopApi.Controllers
{
    [Route("api/")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApidbContext _Context;
        public AuthController(ApidbContext context)
        {
            _Context = context;
        }
        [HttpPost("Register")]
        public IActionResult Register(User user)
        {
            if (_Context.User.Any(u => u.Email == user.Email))
            {
                return BadRequest("User already exists !!!");
            }
            user.Role = "User";
            _Context.User.Add(user);
            _Context.SaveChanges();
            return Ok("New User Created!!!");
        }
        [HttpPost("login/admin")]
        public IActionResult AdminLogin(User LoginData)
        {
            var user = _Context.User.FirstOrDefault(u => u.Email == LoginData.Email && u.Passwordhash == LoginData.Passwordhash);

            if (user == null)
            {
                return NotFound("Invalid Credentials");
            }
            if (user.Role != "Admin")
            {
                return Unauthorized("Access Denied: You are not an Admin !!!");
            }
            var tokenHandler = new JwtSecurityTokenHandler();
            var jwtKey = Encoding.ASCII.GetBytes("pLz6vR7xT2yU5iO8kW1eQ3sA9dFgHjKlMnBcVnZqXwSrYpIoUuLtNzGfHjKlMnBcV");

            var tokenInfo = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new Claim[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Email, user.Email),
                    new Claim(ClaimTypes.Role, user.Role)
                }),
                Expires = DateTime.UtcNow.AddDays(1), 
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(jwtKey), SecurityAlgorithms.HmacSha256)
            };
            var token = tokenHandler.CreateToken(tokenInfo);
            return Ok(new { Token = tokenHandler.WriteToken(token), Role = user.Role, Message = "Admin Logged In" });
        }

        [HttpPost("login/user")]
        public IActionResult UserLogin(User LoginData)
        {
            var User = _Context.User.FirstOrDefault(u => u.Email == LoginData.Email && u.Passwordhash == LoginData.Passwordhash);
            if (User == null)
            {
                return NotFound("Enter valid login !!!");
            }

            var tokenHandler = new JwtSecurityTokenHandler();
            var jwtKey = Encoding.ASCII.GetBytes("pLz6vR7xT2yU5iO8kW1eQ3sA9dFgHjKlMnBcVnZqXwSrYpIoUuLtNzGfHjKlMnBcV");

            var tokenInfo = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new Claim[]
                {
                    new Claim(ClaimTypes.NameIdentifier, User.Id.ToString()),
                    new Claim(ClaimTypes.Email, User.Email),
                    new Claim(ClaimTypes.Role, User.Role)
                }),
                Expires = DateTime.UtcNow.AddHours(3),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(jwtKey), SecurityAlgorithms.HmacSha256)
            };

            var token = tokenHandler.CreateToken(tokenInfo);
            return Ok(new { Token = tokenHandler.WriteToken(token), Role = User.Role });
        }
    }
}