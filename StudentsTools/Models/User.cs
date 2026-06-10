using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("users")]
public class User
{
    [Key]
    [Column("user_id")]
    public int UserId { get; set; }

    [Column("university_id")]
    public int? UniversityId { get; set; }

    [Required]
    [MaxLength(50)]
    [Column("first_name")]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    [Column("last_name")]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    [Column("national_id")]
    public string NationalId { get; set; } = string.Empty;

    [MaxLength(20)]
    [Column("phone_number")]
    public string? PhoneNumber { get; set; }

    /// <summary>student | administrator | owner</summary>
    [MaxLength(20)]
    [Column("role")]
    public string Role { get; set; } = "student";

    /// <summary>free | premium</summary>
    [MaxLength(20)]
    [Column("account_type")]
    public string AccountType { get; set; } = "free";

    [Column("points_balance")]
    public decimal PointsBalance { get; set; } = 0;

    [Column("cash_balance")]
    public decimal CashBalance { get; set; } = 0;

    [Column("is_wallet_frozen")]
    public bool IsWalletFrozen { get; set; } = false;

    [Column("rating_average")]
    public decimal RatingAverage { get; set; } = 0;

    [Column("is_verified")]
    public bool IsVerified { get; set; } = false;

    /// <summary>unverified | pending | verified | rejected</summary>
    [MaxLength(20)]
    [Column("verification_status")]
    public string VerificationStatus { get; set; } = "unverified";

    [MaxLength(500)]
    [Column("id_verification_image_url")]
    public string? IdVerificationImageUrl { get; set; }

    [Column("complaints_against_count")]
    public int ComplaintsAgainstCount { get; set; } = 0;

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("is_trusted_seller")]
    public bool IsTrustedSeller { get; set; } = false;

    [Column("failed_login_attempts")]
    public int FailedLoginAttempts { get; set; } = 0;

    [Column("reset_password_token")]
    [MaxLength(255)]
    public string? ResetPasswordToken { get; set; }

    [Column("reset_password_token_expiry")]
    public DateTime? ResetPasswordTokenExpiry { get; set; }

    [Column("lockout_end")]
    public DateTime? LockoutEnd { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // --- New Fields for Registration, Verification, and Stripe ---
    
    /// <summary>student | graduate | freelancer</summary>
    [MaxLength(20)]
    [Column("user_type")]
    public string UserType { get; set; } = "student";

    [MaxLength(100)]
    [Column("faculty_name")]
    public string? FacultyName { get; set; }

    [MaxLength(20)]
    [Column("academic_year")]
    public string? AcademicYear { get; set; }

    [MaxLength(100)]
    [Column("field_of_work")]
    public string? FieldOfWork { get; set; }

    [MaxLength(100)]
    [Column("job_title")]
    public string? JobTitle { get; set; }

    /// <summary>VerifiedStudent | VerifiedGraduate | Unverified</summary>
    [MaxLength(30)]
    [Column("verification_badge")]
    public string VerificationBadge { get; set; } = "Unverified";

    [MaxLength(255)]
    [Column("stripe_customer_id")]
    public string? StripeCustomerId { get; set; }

    [MaxLength(255)]
    [Column("stripe_subscription_id")]
    public string? StripeSubscriptionId { get; set; }

    [MaxLength(255)]
    [Column("stripe_connect_account_id")]
    public string? StripeConnectAccountId { get; set; }

    [Column("premium_expiry_date")]
    public DateTime? PremiumExpiryDate { get; set; }

    // -------------------------------------------------------------

    [Column("location_lat")]
    public double? LocationLat { get; set; }

    [Column("location_lng")]
    public double? LocationLng { get; set; }

    [Column("location_updated_at")]
    public DateTime? LocationUpdatedAt { get; set; }

    [Column("location_text")]
    public string? LocationText { get; set; }

    // Navigation
    [ForeignKey("UniversityId")]
    public University? University { get; set; }

    public ICollection<Tool> OwnedTools { get; set; } = new List<Tool>();
    public ICollection<SwapRequest> SwapRequests { get; set; } = new List<SwapRequest>();
    public ICollection<Message> SentMessages { get; set; } = new List<Message>();
    public ICollection<Message> ReceivedMessages { get; set; } = new List<Message>();
    public ICollection<Review> ReviewsGiven { get; set; } = new List<Review>();
    public ICollection<Review> ReviewsReceived { get; set; } = new List<Review>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<PointTransaction> PointTransactions { get; set; } = new List<PointTransaction>();
    public ICollection<CashTransaction> CashTransactions { get; set; } = new List<CashTransaction>();
    public ICollection<WithdrawalRequest> WithdrawalRequests { get; set; } = new List<WithdrawalRequest>();
    public ICollection<PaymentEscrow> EscrowsAsBuyer { get; set; } = new List<PaymentEscrow>();
    public ICollection<PaymentEscrow> EscrowsAsSeller { get; set; } = new List<PaymentEscrow>();
    public ICollection<PremiumSubscription> PremiumSubscriptions { get; set; } = new List<PremiumSubscription>();
    public ICollection<FeaturedListing> FeaturedListings { get; set; } = new List<FeaturedListing>();
}
