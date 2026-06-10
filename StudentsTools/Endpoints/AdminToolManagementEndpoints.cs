using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminToolManagementEndpoints
{
    public static void MapAdminToolManagementEndpoints(this RouteGroupBuilder group)
    {
        // PUT /api/admin/tools/{id}/edit
        group.MapPut("/tools/{id:int}/edit", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminEditToolReq>();
            if (req == null) return Results.BadRequest();

            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            tool.Title = req.Title ?? tool.Title;
            tool.Description = req.Description ?? tool.Description;
            tool.CategoryId = req.CategoryId ?? tool.CategoryId;
            tool.CashPrice = req.CashPrice ?? tool.CashPrice;
            tool.ItemCondition = req.ItemCondition ?? tool.ItemCondition;
            
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "edit_tool", id.ToString(), $"Edited details for tool {tool.Title}");

            return Results.Ok(new { message = "Tool details updated." });
        });

        // PUT /api/admin/tools/{id}/override-status
        group.MapPut("/tools/{id:int}/override-status", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminOverrideStatusReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Status)) return Results.BadRequest();

            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            var oldStatus = tool.ApprovalStatus;
            tool.ApprovalStatus = req.Status;
            if (req.Status == "suspended" || req.Status == "rejected")
            {
                tool.AvailabilityStatus = "inactive";
            }
            else if (req.Status == "approved" && tool.AvailabilityStatus == "inactive")
            {
                tool.AvailabilityStatus = "available";
            }
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "override_tool_status", id.ToString(), $"Overrode status of {tool.Title} from {oldStatus} to {req.Status}");

            return Results.Ok(new { message = $"Status changed to {req.Status}." });
        });

        // PUT /api/admin/tools/{id}/feature
        group.MapPut("/tools/{id:int}/feature", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminFeatureToolReq>();
            if (req == null) return Results.BadRequest();

            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            if (req.IsFeatured)
            {
                var feature = await db.FeaturedListings.FirstOrDefaultAsync(f => f.ToolId == id);
                if (feature == null)
                {
                    db.FeaturedListings.Add(new Models.FeaturedListing
                    {
                        ToolId = id,
                        UserId = tool.OwnerUserId,
                        StartDate = DateOnly.FromDateTime(DateTime.UtcNow),
                        EndDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(req.Days ?? 7)),
                        BoostFee = 0,
                        CreatedAt = DateTime.UtcNow
                    });
                }
                else
                {
                    feature.EndDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(req.Days ?? 7));
                }
            }
            else
            {
                var feature = await db.FeaturedListings.FirstOrDefaultAsync(f => f.ToolId == id);
                if (feature != null)
                {
                    feature.EndDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1));
                }
            }
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "feature_tool", id.ToString(), $"Changed feature status of {tool.Title} to {req.IsFeatured}");

            return Results.Ok(new { message = $"Tool feature status updated to {req.IsFeatured}." });
        });
    }
}

class AdminEditToolReq { public string? Title { get; set; } public string? Description { get; set; } public int? CategoryId { get; set; } public decimal? CashPrice { get; set; } public string? ItemCondition { get; set; } }
class AdminOverrideStatusReq { public string Status { get; set; } = string.Empty; }
class AdminFeatureToolReq { public bool IsFeatured { get; set; } public int? Days { get; set; } }
