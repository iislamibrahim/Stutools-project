using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("admin_activity_logs")]
public class AdminActivityLog
{
    [Key]
    [Column("log_id")]
    public int LogId { get; set; }

    [Column("admin_user_id")]
    public int AdminUserId { get; set; }

    [Required]
    [MaxLength(50)]
    [Column("action_type")]
    public string ActionType { get; set; } = string.Empty;

    [MaxLength(50)]
    [Column("target_id")]
    public string? TargetId { get; set; }

    [MaxLength(500)]
    [Column("target_details")]
    public string? TargetDetails { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [ForeignKey("AdminUserId")]
    public User? AdminUser { get; set; }
}
