using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("disputes")]
public class Dispute
{
    [Key]
    [Column("dispute_id")]
    public int DisputeId { get; set; }

    [Column("request_id")]
    public int RequestId { get; set; }

    [Column("reported_by_user_id")]
    public int ReportedByUserId { get; set; }

    [Required]
    [MaxLength(1000)]
    [Column("reason")]
    public string Reason { get; set; } = string.Empty;

    /// <summary>pending | resolved_requester | resolved_owner</summary>
    [MaxLength(30)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [MaxLength(500)]
    [Column("evidence_image_url")]
    public string? EvidenceImageUrl { get; set; }

    [MaxLength(1000)]
    [Column("resolution_notes")]
    public string? ResolutionNotes { get; set; }

    [Column("compensation_amount")]
    public decimal CompensationAmount { get; set; } = 0;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("resolved_at")]
    public DateTime? ResolvedAt { get; set; }

    // Navigation
    [ForeignKey("RequestId")]
    public SwapRequest? SwapRequest { get; set; }

    [ForeignKey("ReportedByUserId")]
    public User? ReportedBy { get; set; }
}
