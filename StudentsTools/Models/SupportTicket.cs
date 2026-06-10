using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("support_tickets")]
public class SupportTicket
{
    [Key]
    [Column("ticket_id")]
    public int TicketId { get; set; }

    [Column("user_id")]
    public int? UserId { get; set; }

    [Required]
    [Column("email")]
    [StringLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [Column("subject")]
    [StringLength(100)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    [Column("message")]
    public string Message { get; set; } = string.Empty;

    [Required]
    [Column("status")]
    [StringLength(50)]
    public string Status { get; set; } = "open"; // open, in_progress, resolved

    [Column("admin_reply")]
    public string? AdminReply { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    [ForeignKey("UserId")]
    public User? User { get; set; }
}
