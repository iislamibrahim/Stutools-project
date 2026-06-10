using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("featured_listings")]
public class FeaturedListing
{
    [Key]
    [Column("featured_id")]
    public int FeaturedId { get; set; }

    [Column("tool_id")]
    public int ToolId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Required]
    [Column("start_date")]
    public DateOnly StartDate { get; set; }

    [Required]
    [Column("end_date")]
    public DateOnly EndDate { get; set; }

    [Column("click_count")]
    public int ClickCount { get; set; } = 0;

    [Column("boost_fee")]
    public decimal BoostFee { get; set; } = 0;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("ToolId")]
    public Tool? Tool { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }
}
