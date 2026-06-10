using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("reviews")]
public class Review
{
    [Key]
    [Column("review_id")]
    public int ReviewId { get; set; }

    [Column("request_id")]
    public int? RequestId { get; set; }

    [Column("reviewer_user_id")]
    public int ReviewerUserId { get; set; }

    [Column("reviewed_user_id")]
    public int ReviewedUserId { get; set; }

    [Range(1, 5)]
    [Column("rating_value")]
    public int RatingValue { get; set; }

    [MaxLength(500)]
    [Column("review_comment")]
    public string? ReviewComment { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("RequestId")]
    public SwapRequest? SwapRequest { get; set; }

    [ForeignKey("ReviewerUserId")]
    public User? Reviewer { get; set; }

    [ForeignKey("ReviewedUserId")]
    public User? ReviewedUser { get; set; }
}
