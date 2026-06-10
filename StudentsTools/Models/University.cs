using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("universities")]
public class University
{
    [Key]
    [Column("university_id")]
    public int UniversityId { get; set; }

    [Required]
    [MaxLength(150)]
    [Column("university_name")]
    public string UniversityName { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("city")]
    public string? City { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<User> Users { get; set; } = new List<User>();
}
