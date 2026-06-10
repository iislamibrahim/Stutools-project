using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("cash_transactions")]
public class CashTransaction
{
    [Key]
    [Column("transaction_id")]
    public int TransactionId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    /// <summary>Positive for earned, negative for withdrawn/fees</summary>
    [Column("amount")]
    public decimal Amount { get; set; }

    /// <summary>earned | withdrawn | refunded | converted_from_points | fee</summary>
    [Required]
    [MaxLength(30)]
    [Column("transaction_type")]
    public string Type { get; set; } = string.Empty;

    /// <summary>Nullable ID linking to EscrowId or WithdrawalId</summary>
    [Column("reference_id")]
    public int? ReferenceId { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }
}
