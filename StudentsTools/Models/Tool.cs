using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("tools")]
public class Tool
{
    [Key]
    [Column("tool_id")]
    public int ToolId { get; set; }

    [Column("owner_user_id")]
    public int OwnerUserId { get; set; }

    [Column("category_id")]
    public int CategoryId { get; set; }

    [Required]
    [MaxLength(150)]
    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("description")]
    public string? Description { get; set; }

    /// <summary>new | like_new | good | fair | used</summary>
    [Required]
    [MaxLength(20)]
    [Column("item_condition")]
    public string ItemCondition { get; set; } = string.Empty;

    [Column("point_value")]
    public decimal PointValue { get; set; } = 0;

    [Column("cash_price")]
    public decimal? CashPrice { get; set; }

    /// <summary>available | reserved | swapped | inactive | free_item</summary>
    [MaxLength(20)]
    [Column("availability_status")]
    public string AvailabilityStatus { get; set; } = "available";

    [MaxLength(255)]
    [Column("image_url")]
    public string? ImageUrl { get; set; }

    [MaxLength(150)]
    [Column("location_text")]
    public string? LocationText { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [MaxLength(20)]
    [Column("approval_status")]
    public string ApprovalStatus { get; set; } = "pending";

    [MaxLength(500)]
    [Column("rejection_reason")]
    public string? RejectionReason { get; set; }

    [Column("reviewed_by")]
    public int? ReviewedBy { get; set; }

    [Column("reviewed_at")]
    public DateTime? ReviewedAt { get; set; }

    // --- New Fields ---
    [Column("accepts_points")]
    public bool AcceptsPoints { get; set; } = true;

    [Column("accepts_cash")]
    public bool AcceptsCash { get; set; } = false;

    [Column("accepts_item_swap")]
    public bool AcceptsItemSwap { get; set; } = false;

    [Column("accepts_card")]
    public bool AcceptsCard { get; set; } = false;

    [MaxLength(255)]
    [Column("swap_for")]
    public string? SwapFor { get; set; }

    [Column("quantity")]
    public int Quantity { get; set; } = 1;

    [Column("available_until")]
    public DateTime? AvailableUntil { get; set; }

    [Column("university_id")]
    public int? UniversityId { get; set; }

    [MaxLength(100)]
    [Column("faculty_name")]
    public string? FacultyName { get; set; }

    [MaxLength(500)]
    [Column("condition_notes")]
    public string? ConditionNotes { get; set; }

    [Column("location_lat")]
    public double? LocationLat { get; set; }

    [Column("location_lng")]
    public double? LocationLng { get; set; }

    [MaxLength(255)]
    [Column("location_address")]
    public string? LocationAddress { get; set; }

    [Column("additional_images")]
    public List<string> AdditionalImages { get; set; } = new();
    // ------------------

    // Navigation
    [ForeignKey("OwnerUserId")]
    public User? Owner { get; set; }

    [ForeignKey("CategoryId")]
    public Category? Category { get; set; }

    [ForeignKey("UniversityId")]
    public University? University { get; set; }

    public ICollection<SwapRequest> SwapRequests { get; set; } = new List<SwapRequest>();
    public ICollection<FeaturedListing> FeaturedListings { get; set; } = new List<FeaturedListing>();
}
