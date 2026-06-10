using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("platform_settings")]
public class PlatformSetting
{
    [Key]
    [MaxLength(50)]
    [Column("setting_key")]
    public string SettingKey { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("setting_value")]
    public string SettingValue { get; set; } = string.Empty;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
