using System.ComponentModel.DataAnnotations;

namespace VelvetVinylApi.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }
        [Required]
        public string FullName { get; set; }
        [Required] 
        
        public string Email { get; set; }
        [Required]
        public string Passwordhash { get; set; } 
        public string Role { get; set; } 
    }
}
