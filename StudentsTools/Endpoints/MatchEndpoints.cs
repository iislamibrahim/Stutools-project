using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;
using System.Linq;

namespace StudentsTools.API.Endpoints;

public static class MatchEndpoints
{
    public static void MapMatchEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/matching")
                       .WithTags("Matching")
                       .WithOpenApi();

        // GET /api/matching/score?toolId=X&userId=Y (userId optional if authenticated)
        group.MapGet("/score", async (HttpContext ctx, int toolId, int? userId, MatchingService matchingService, AppDbContext db) =>
        {
            var uid = userId;
            if (!uid.HasValue && ctx.User.Identity?.IsAuthenticated == true)
            {
                try { uid = ClaimsHelper.GetUserId(ctx.User); } catch { }
            }

            if (!uid.HasValue) return Results.Unauthorized();

            // Check cache first
            var cached = await db.MatchScoreCaches.FirstOrDefaultAsync(m => m.UserId == uid.Value && m.ToolId == toolId);
            if (cached != null && (DateTime.UtcNow - cached.CachedAt).TotalHours < 12)
            {
                return Results.Ok(ToResponse(cached));
            }

            // Calculate fresh
            var fresh = await matchingService.CalculateMatchScoreAsync(uid.Value, toolId);
            if (fresh == null) return Results.NotFound(new { error = "User or Tool not found" });

            return Results.Ok(ToResponse(fresh));
        }).RequireAuthorization();

        // GET /api/matching/scores?toolIds=1,2,3
        group.MapGet("/scores", async (HttpContext ctx, string toolIds, MatchingService matchingService, AppDbContext db) =>
        {
            int? uid = null;
            if (ctx.User.Identity?.IsAuthenticated == true)
            {
                try { uid = ClaimsHelper.GetUserId(ctx.User); } catch { }
            }

            if (!uid.HasValue) return Results.Unauthorized();

            var ids = toolIds.Split(',', StringSplitOptions.RemoveEmptyEntries)
                             .Select(id => int.TryParse(id, out var i) ? i : (int?)null)
                             .Where(id => id.HasValue)
                             .Select(id => id.Value)
                             .ToList();

            var results = new List<object>();
            foreach (var id in ids)
            {
                var cached = await db.MatchScoreCaches.FirstOrDefaultAsync(m => m.UserId == uid.Value && m.ToolId == id);
                if (cached != null)
                {
                    results.Add(ToResponse(cached));
                }
                else
                {
                    var fresh = await matchingService.CalculateMatchScoreAsync(uid.Value, id);
                    if (fresh != null) results.Add(ToResponse(fresh));
                }
            }

            return Results.Ok(results);
        }).RequireAuthorization();

        // GET /api/matching/smart-picks
        group.MapGet("/smart-picks", async (HttpContext ctx, AppDbContext db) =>
        {
            int? uid = null;
            if (ctx.User.Identity?.IsAuthenticated == true)
            {
                try { uid = ClaimsHelper.GetUserId(ctx.User); } catch { }
            }

            if (!uid.HasValue) return Results.Unauthorized();

            var cached = await db.MatchScoreCaches
                .Include(m => m.Tool).ThenInclude(t => t.Owner)
                .Where(m => m.UserId == uid.Value && m.Tool.AvailabilityStatus == "available")
                .OrderByDescending(m => m.OverallScore)
                .Take(6)
                .ToListAsync();

            // If empty, they might have just logged in and background task is running, return empty list for now
            return Results.Ok(cached.Select(c => new {
                Tool = StudentsTools.API.Services.ToolService.ToResponse(c.Tool),
                MatchScore = ToResponse(c)
            }));
        }).RequireAuthorization();
    }

    private static object ToResponse(StudentsTools.API.Models.MatchScoreCache c)
    {
        string label = c.FairnessScore >= 75 ? "Fair Deal" : c.FairnessScore >= 50 ? "Slightly Uneven" : "Uneven Deal";
        string recommendation = c.OverallScore >= 90 ? "Excellent match! Same faculty, close location, and fair deal." :
                                c.OverallScore >= 75 ? "Good match! Verified seller near you." :
                                c.OverallScore >= 60 ? "Decent match. Some distance but fair pricing." :
                                "Low match score. Consider alternatives.";
                                
        return new {
            overallScore = c.OverallScore,
            locationScore = c.LocationScore,
            fairnessScore = c.FairnessScore,
            trustScore = c.TrustScore,
            compatibilityScore = c.CompatibilityScore,
            distanceKm = c.DistanceKm,
            priceDifference = c.PriceDifference,
            fairnessLabel = label,
            recommendation = recommendation,
            toolId = c.ToolId
        };
    }
}
