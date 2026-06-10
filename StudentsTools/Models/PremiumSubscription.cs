using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("premium_subscriptions")]
public class PremiumSubscription
{
    [Key]
    [Column("subscription_id")]
    public int SubscriptionId { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [MaxLength(100)]
    [Column("plan_name")]
    public string? PlanName { get; set; }

    [Required]
    [Column("start_date")]
    public DateOnly StartDate { get; set; }

    [Required]
    [Column("end_date")]
    public DateOnly EndDate { get; set; }

    [Column("payment_amount")]
    public decimal? PaymentAmount { get; set; }

    /// <summary>active | expired | cancelled</summary>
    [MaxLength(20)]
    [Column("subscription_status")]
    public string? SubscriptionStatus { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UserId")]
    public User? User { get; set; }
}
