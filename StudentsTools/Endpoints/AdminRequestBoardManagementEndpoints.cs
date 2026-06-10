using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminRequestBoardManagementEndpoints
{
    public static void MapAdminRequestBoardManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/request-board
        group.MapGet("/request-board", async (AppDbContext db) =>
        {
            var posts = await db.ToolRequestBoardPosts
                .Include(p => p.User)
                .Include(p => p.Category)
                .OrderByDescending(p => p.IsPinned)
                .ThenByDescending(p => p.CreatedAt)
                .Select(p => new {
                    p.PostId,
                    p.UserId,
                    UserName = p.User != null ? $"{p.User.FirstName} {p.User.LastName}" : "Unknown",
                    p.ItemName,
                    CategoryName = p.Category != null ? p.Category.CategoryName : "Unknown",
                    p.MaxPoints,
                    p.Urgency,
                    p.Status,
                    p.IsPinned,
                    p.CreatedAt
                })
                .ToListAsync();

            return Results.Ok(posts);
        });

        // PUT /api/admin/request-board/{id}/pin
        group.MapPut("/request-board/{id:int}/pin", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminPinReq>();
            if (req == null) return Results.BadRequest();

            var post = await db.ToolRequestBoardPosts.FindAsync(id);
            if (post == null) return Results.NotFound();

            post.IsPinned = req.IsPinned;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "pin_request_post", id.ToString(), $"Set request post {id} pin status to {req.IsPinned}");

            return Results.Ok(new { message = $"Post {(req.IsPinned ? "pinned" : "unpinned")} successfully." });
        });

        // DELETE /api/admin/request-board/{id}
        group.MapDelete("/request-board/{id:int}", async (int id, AppDbContext db, HttpContext ctx, AdminLogService logService) =>
        {
            var post = await db.ToolRequestBoardPosts.FindAsync(id);
            if (post == null) return Results.NotFound();

            db.ToolRequestBoardPosts.Remove(post);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "delete_request_post", id.ToString(), $"Deleted request post {id}");

            return Results.NoContent();
        });
    }
}

class AdminPinReq
{
    public bool IsPinned { get; set; }
}
