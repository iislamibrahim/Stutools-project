using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace StudentsTools.API.Services;

public class MatchingService
{
    private readonly AppDbContext _db;

    public MatchingService(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// Calculates the Haversine distance between two coordinates in kilometers.
    /// </summary>
    private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
    {
        var R = 6371; // Radius of the earth in km
        var dLat = Deg2Rad(lat2 - lat1);
        var dLon = Deg2Rad(lon2 - lon1);
        var a =
            Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
            Math.Cos(Deg2Rad(lat1)) * Math.Cos(Deg2Rad(lat2)) *
            Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return R * c; // Distance in km
    }

    private double Deg2Rad(double deg) => deg * (Math.PI / 180);

    public async Task<MatchScoreCache> CalculateMatchScoreAsync(int userId, int toolId)
    {
        var user = await _db.Users.Include(u => u.University).FirstOrDefaultAsync(u => u.UserId == userId);
        var tool = await _db.Tools.Include(t => t.Owner).ThenInclude(o => o.University).FirstOrDefaultAsync(t => t.ToolId == toolId);

        if (user == null || tool == null || tool.Owner == null) return null;

        // 1. Location Score (30%)
        int locationScore = 50;
        double? distanceKm = null;
        if (user.LocationLat.HasValue && user.LocationLng.HasValue && 
            tool.LocationLat.HasValue && tool.LocationLng.HasValue)
        {
            distanceKm = CalculateDistance(user.LocationLat.Value, user.LocationLng.Value, tool.LocationLat.Value, tool.LocationLng.Value);
            if (distanceKm <= 2) locationScore = 100;
            else if (distanceKm <= 5) locationScore = 85;
            else if (distanceKm <= 10) locationScore = 70;
            else if (distanceKm <= 20) locationScore = 50;
            else if (distanceKm <= 50) locationScore = 30;
            else locationScore = 10;
        }
        else if (user.LocationLat.HasValue && user.LocationLng.HasValue &&
                 tool.Owner.LocationLat.HasValue && tool.Owner.LocationLng.HasValue)
        {
            // Fallback to owner's location if tool location isn't set specifically
            distanceKm = CalculateDistance(user.LocationLat.Value, user.LocationLng.Value, tool.Owner.LocationLat.Value, tool.Owner.LocationLng.Value);
            if (distanceKm <= 2) locationScore = 100;
            else if (distanceKm <= 5) locationScore = 85;
            else if (distanceKm <= 10) locationScore = 70;
            else if (distanceKm <= 20) locationScore = 50;
            else if (distanceKm <= 50) locationScore = 30;
            else locationScore = 10;
        }

        // 2. Fairness Score (30%)
        // By default, if the user doesn't have tools, we can't do a real item-for-item comparison.
        // We will default to 100 for cash/points swaps.
        int fairnessScore = 100;
        decimal? priceDiffPercent = null;

        // Let's find the user's highest value tool to act as a potential swap, just as a baseline metric for pre-calc.
        var userHighestTool = await _db.Tools.Where(t => t.OwnerUserId == userId && t.CashPrice.HasValue).OrderByDescending(t => t.CashPrice).FirstOrDefaultAsync();
        
        if (tool.AcceptsItemSwap && tool.CashPrice.HasValue && tool.CashPrice > 0 && userHighestTool != null && userHighestTool.CashPrice.HasValue && userHighestTool.CashPrice > 0)
        {
            var diff = Math.Abs(tool.CashPrice.Value - userHighestTool.CashPrice.Value);
            var maxPrice = Math.Max(tool.CashPrice.Value, userHighestTool.CashPrice.Value);
            priceDiffPercent = (diff / maxPrice) * 100m;

            if (priceDiffPercent <= 10) fairnessScore = 100;
            else if (priceDiffPercent <= 25) fairnessScore = 80;
            else if (priceDiffPercent <= 50) fairnessScore = 60;
            else if (priceDiffPercent <= 75) fairnessScore = 40;
            else fairnessScore = 20;
        }

        // 3. Trust Score (25%)
        int trustScore = (int)(tool.Owner.RatingAverage * 20);
        var completedSwaps = await _db.SwapRequests.CountAsync(s => (s.RequesterUserId == tool.OwnerUserId || (s.Tool != null && s.Tool.OwnerUserId == tool.OwnerUserId)) && s.RequestStatus == "completed");
        
        if (completedSwaps >= 30) trustScore += 30;
        else if (completedSwaps >= 16) trustScore += 20;
        else if (completedSwaps >= 6) trustScore += 10;

        if (tool.Owner.IsVerified) trustScore += 20;
        if (tool.Owner.IsTrustedSeller) trustScore += 30;
        
        trustScore -= (tool.Owner.ComplaintsAgainstCount * 20);
        
        if (trustScore > 100) trustScore = 100;
        if (trustScore < 0) trustScore = 0;

        // 4. Compatibility Score (15%)
        int compScore = 0;
        if (user.UniversityId == tool.Owner.UniversityId && user.UniversityId.HasValue)
        {
            compScore = 60;
            if (user.FacultyName != null && tool.Owner.FacultyName != null && user.FacultyName.Equals(tool.Owner.FacultyName, StringComparison.OrdinalIgnoreCase))
            {
                compScore += 40; // Total 100
            }
        }
        else if (user.University != null && tool.Owner.University != null && user.University.City == tool.Owner.University.City)
        {
            compScore = 20;
        }

        // Final Overall Score
        int overallScore = (int)((locationScore * 0.30) + (fairnessScore * 0.30) + (trustScore * 0.25) + (compScore * 0.15));

        return new MatchScoreCache
        {
            UserId = userId,
            ToolId = toolId,
            OverallScore = overallScore,
            LocationScore = locationScore,
            FairnessScore = fairnessScore,
            TrustScore = trustScore,
            CompatibilityScore = compScore,
            DistanceKm = distanceKm,
            PriceDifference = priceDiffPercent,
            CachedAt = DateTime.UtcNow
        };
    }

    public async Task PreCalculateMatchesAsync(int userId)
    {
        // Delete old cache
        var oldCache = await _db.MatchScoreCaches.Where(m => m.UserId == userId).ToListAsync();
        _db.MatchScoreCaches.RemoveRange(oldCache);
        
        // Find available tools not owned by the user
        var tools = await _db.Tools
            .Where(t => t.ApprovalStatus == "approved" && t.AvailabilityStatus == "available" && t.OwnerUserId != userId)
            .ToListAsync();

        var newCacheEntries = new List<MatchScoreCache>();

        foreach (var tool in tools)
        {
            var score = await CalculateMatchScoreAsync(userId, tool.ToolId);
            if (score != null)
            {
                newCacheEntries.Add(score);
            }
        }

        // Sort descending by OverallScore and take top 20
        var top20 = newCacheEntries.OrderByDescending(s => s.OverallScore).Take(20).ToList();
        
        if (top20.Any())
        {
            await _db.MatchScoreCaches.AddRangeAsync(top20);
            await _db.SaveChangesAsync();
        }
    }
}
