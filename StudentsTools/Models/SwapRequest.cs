using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("swap_requests")]
public class SwapRequest
{
    [Key]
    [Column("request_id")]
    public int RequestId { get; set; }

    [Column("requester_user_id")]
    public int RequesterUserId { get; set; }

    [Column("tool_id")]
    public int ToolId { get; set; }

    [Column("offered_points")]
    public decimal OfferedPoints { get; set; } = 0;

    [Column("offered_cash")]
    public decimal OfferedCash { get; set; } = 0;

    [MaxLength(500)]
    [Column("offered_item_image_url")]
    public string? OfferedItemImageUrl { get; set; }

    /// <summary>pending | accepted | declined | cancelled | completed</summary>
    [MaxLength(20)]
    [Column("request_status")]
    public string RequestStatus { get; set; } = "pending";

    [MaxLength(500)]
    [Column("request_message")]
    public string? RequestMessage { get; set; }

    [Column("requested_at")]
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;

    [Column("responded_at")]
    public DateTime? RespondedAt { get; set; }

    [Column("owner_confirmed")]
    public bool OwnerConfirmed { get; set; } = false;

    [Column("requester_confirmed")]
    public bool RequesterConfirmed { get; set; } = false;

    // Navigation
    [ForeignKey("RequesterUserId")]
    public User? Requester { get; set; }

    [ForeignKey("ToolId")]
    public Tool? Tool { get; set; }

    public ICollection<Message> Messages { get; set; } = new List<Message>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<PointTransaction> PointTransactions { get; set; } = new List<PointTransaction>();
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
