using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("point_transactions")]
public class PointTransaction
{
    [Key]
    [Column("transaction_id")]
    public int TransactionId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Column("request_id")]
    public int? RequestId { get; set; }

    /// <summary>earn | redeem | bonus | withdrawal | adjustment</summary>
    [MaxLength(20)]
    [Column("transaction_type")]
    public string? TransactionType { get; set; }

    [Column("points_amount")]
    public decimal PointsAmount { get; set; }

    [MaxLength(255)]
    [Column("transaction_note")]
    public string? TransactionNote { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [ForeignKey("RequestId")]
    public SwapRequest? SwapRequest { get; set; }
}
