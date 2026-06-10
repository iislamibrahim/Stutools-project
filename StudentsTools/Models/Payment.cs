using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("payments")]
public class Payment
{
    [Key]
    [Column("payment_id")]
    public int PaymentId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Column("swap_request_id")]
    public int? SwapRequestId { get; set; }

    /// <summary>swap | premium</summary>
    [Required]
    [MaxLength(20)]
    [Column("type")]
    public string Type { get; set; } = "swap";

    [Column("amount")]
    public decimal Amount { get; set; }

    [Required]
    [MaxLength(10)]
    [Column("currency")]
    public string Currency { get; set; } = "EGP";

    /// <summary>pending | requires_action | processing | succeeded | failed | canceled | escrow_released</summary>
    [Required]
    [MaxLength(30)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [MaxLength(255)]
    [Column("stripe_payment_intent_id")]
    public string? StripePaymentIntentId { get; set; }

    [MaxLength(255)]
    [Column("stripe_subscription_id")]
    public string? StripeSubscriptionId { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [ForeignKey("SwapRequestId")]
    public SwapRequest? SwapRequest { get; set; }
}
