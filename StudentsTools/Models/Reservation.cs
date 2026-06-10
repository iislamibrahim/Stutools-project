using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("reservations")]
public class Reservation
{
    [Key]
    [Column("reservation_id")]
    public int ReservationId { get; set; }

    [Required]
    [Column("tool_id")]
    public int ToolId { get; set; }

    [Required]
    [Column("reserver_id")]
    public int ReserverId { get; set; }

    [Required]
    [Column("owner_id")]
    public int OwnerId { get; set; }

    [Required]
    [Column("start_date")]
    public DateTime StartDate { get; set; }

    [Required]
    [Column("end_date")]
    public DateTime EndDate { get; set; }

    /// <summary>pending | active | expired | cancelled | declined</summary>
    [MaxLength(20)]
    [Column("status")]
    public string Status { get; set; } = "pending";

    [Column("points_held")]
    public int PointsHeld { get; set; } = 0;

    [Column("cancellation_fee")]
    public int CancellationFee { get; set; } = 0;

    [MaxLength(1000)]
    [Column("notes")]
    public string? Notes { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    [ForeignKey("ToolId")]
    public Tool? Tool { get; set; }

    [ForeignKey("ReserverId")]
    public User? Reserver { get; set; }

    [ForeignKey("OwnerId")]
    public User? Owner { get; set; }
}
