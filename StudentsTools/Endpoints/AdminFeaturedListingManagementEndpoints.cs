using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminFeaturedListingManagementEndpoints
{
    public static void MapAdminFeaturedListingManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/featured
        group.MapGet("/featured", async (AppDbContext db) =>
        {
            var listings = await db.FeaturedListings
                .Include(f => f.Tool)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new {
                    f.FeaturedId,
                    f.ToolId,
                    ToolTitle = f.Tool.Title,
                    OwnerId = f.Tool.OwnerUserId,
                    f.StartDate,
                    f.EndDate,
                    TotalCost = f.BoostFee,
                    f.CreatedAt,
                    IsActive = f.StartDate <= DateOnly.FromDateTime(DateTime.UtcNow) && f.EndDate >= DateOnly.FromDateTime(DateTime.UtcNow)
                })
                .ToListAsync();

            return Results.Ok(listings);
        });

        // DELETE /api/admin/featured/{id}
        group.MapDelete("/featured/{id:int}", async (int id, AppDbContext db, HttpContext ctx, AdminLogService logService) =>
        {
            var listing = await db.FeaturedListings.FindAsync(id);
            if (listing == null) return Results.NotFound();

            db.FeaturedListings.Remove(listing);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "delete_featured_listing", id.ToString(), $"Deleted featured listing {id}");

            return Results.NoContent();
        });
    }
}
