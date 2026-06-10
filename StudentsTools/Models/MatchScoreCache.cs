using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentsTools.API.Models;

[Table("match_score_cache")]
public class MatchScoreCache
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    [Column("id")]
    public int Id { get; set; }

    [Column("user_id")]
    public int UserId { get; set; }

    [Column("tool_id")]
    public int ToolId { get; set; }

    [Column("overall_score")]
    public int OverallScore { get; set; }

    [Column("location_score")]
    public int LocationScore { get; set; }

    [Column("fairness_score")]
    public int FairnessScore { get; set; }

    [Column("trust_score")]
    public int TrustScore { get; set; }

    [Column("compatibility_score")]
    public int CompatibilityScore { get; set; }
    
    [Column("distance_km")]
    public double? DistanceKm { get; set; }
    
    [Column("price_difference")]
    public decimal? PriceDifference { get; set; }

    [Column("cached_at")]
    public DateTime CachedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [ForeignKey("ToolId")]
    public Tool? Tool { get; set; }
}
