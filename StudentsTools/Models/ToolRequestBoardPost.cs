using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("tool_request_board")]
public class ToolRequestBoardPost
{
    [Key]
    [Column("post_id")]
    public int PostId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Required]
    [MaxLength(100)]
    [Column("item_name")]
    public string ItemName { get; set; } = string.Empty;

    [Column("category_id")]
    public int CategoryId { get; set; }

    [Column("max_points")]
    public decimal MaxPoints { get; set; } = 0;

    /// <summary>low | medium | urgent</summary>
    [MaxLength(20)]
    [Column("urgency")]
    public string Urgency { get; set; } = "low";

    /// <summary>active | fulfilled | expired</summary>
    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "active";

    [Column("is_pinned")]
    public bool IsPinned { get; set; } = false;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [ForeignKey("CategoryId")]
    public Category? Category { get; set; }
}
