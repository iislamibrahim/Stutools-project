using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("verifications")]
public class Verification
{
    [Key]
    [Column("verification_id")]
    public int VerificationId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [MaxLength(20)]
    [Column("user_type")]
    public string UserType { get; set; } = "student";

    [MaxLength(500)]
    [Column("id_image_front")]
    public string? IdImageFront { get; set; }

    [MaxLength(500)]
    [Column("id_image_back")]
    public string? IdImageBack { get; set; }

    [MaxLength(500)]
    [Column("uni_id_image")]
    public string? UniIdImage { get; set; }

    /// <summary>pending | approved | rejected</summary>
    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [MaxLength(500)]
    [Column("rejection_reason")]
    public string? RejectionReason { get; set; }

    [Column("reviewed_by")]
    public int? ReviewedBy { get; set; }

    [Column("reviewed_at")]
    public DateTime? ReviewedAt { get; set; }

    [Column("submitted_at")]
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [ForeignKey("ReviewedBy")]
    public User? Reviewer { get; set; }
}
