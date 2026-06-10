using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("withdrawal_requests")]
public class WithdrawalRequest
{
    [Key]
    [Column("withdrawal_id")]
    public int WithdrawalId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Column("amount")]
    public decimal Amount { get; set; }

    /// <summary>bank | vodafone | instapay | fawry</summary>
    [Required]
    [MaxLength(20)]
    [Column("method")]
    public string Method { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("account_details")]
    public string AccountDetails { get; set; } = string.Empty;

    /// <summary>pending | processed | rejected</summary>
    [Required]
    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [MaxLength(500)]
    [Column("admin_notes")]
    public string? AdminNotes { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("processed_at")]
    public DateTime? ProcessedAt { get; set; }

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }
}
