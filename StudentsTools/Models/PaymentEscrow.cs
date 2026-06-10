using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("payment_escrows")]
public class PaymentEscrow
{
    [Key]
    [Column("escrow_id")]
    public int EscrowId { get; set; }

    [Column("swap_request_id")]
    public int SwapRequestId { get; set; }

    [Column("buyer_user_id")]
    public int BuyerUserId { get; set; }

    [Column("seller_user_id")]
    public int SellerUserId { get; set; }

    [Column("amount")]
    public decimal Amount { get; set; }

    [Column("platform_fee")]
    public decimal PlatformFee { get; set; }

    /// <summary>visa | fawry | vodafone | instapay</summary>
    [Required]
    [MaxLength(20)]
    [Column("payment_method")]
    public string PaymentMethod { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [Column("reference_id")]
    public string ReferenceId { get; set; } = string.Empty;

    /// <summary>pending | released | refunded | disputed</summary>
    [Required]
    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("SwapRequestId")]
    public SwapRequest? SwapRequest { get; set; }

    [ForeignKey("BuyerUserId")]
    public User? BuyerUser { get; set; }

    [ForeignKey("SellerUserId")]
    public User? SellerUser { get; set; }
}
