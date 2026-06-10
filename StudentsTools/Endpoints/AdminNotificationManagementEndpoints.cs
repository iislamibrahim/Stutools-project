using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Models;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminNotificationManagementEndpoints
{
    public static void MapAdminNotificationManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/notifications
        group.MapGet("/notifications", async (AppDbContext db) =>
        {
            var notifs = await db.Notifications
                .Where(n => n.Type == "system")
                .OrderByDescending(n => n.CreatedAt)
                .Take(100)
                .Select(n => new {
                    n.Id,
                    n.UserId,
                    UserName = n.User != null ? $"{n.User.FirstName} {n.User.LastName}" : "System",
                    n.Message,
                    n.CreatedAt
                })
                .ToListAsync();

            return Results.Ok(notifs);
        });

        // POST /api/admin/notifications/broadcast
        group.MapPost("/notifications/broadcast", async (HttpContext ctx, AppDbContext db, AdminLogService logService, NotificationService notifService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminBroadcastReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Message)) return Results.BadRequest();

            var usersQuery = db.Users.AsQueryable();
            if (req.UserId.HasValue) usersQuery = usersQuery.Where(u => u.UserId == req.UserId.Value);
            
            var users = await usersQuery.Select(u => u.UserId).ToListAsync();
            
            foreach (var uId in users)
            {
                await notifService.CreateNotificationAsync(uId, "System Broadcast", req.Message, "system");
            }

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            var target = req.UserId.HasValue ? $"User {req.UserId.Value}" : "All Users";
            await logService.LogActionAsync(adminId, "send_notification", "", $"Broadcast to {target}: {req.Message}");

            return Results.Ok(new { message = $"Notification sent to {users.Count} users." });
        });

        // DELETE /api/admin/notifications/{id}
        group.MapDelete("/notifications/{id:int}", async (int id, AppDbContext db, HttpContext ctx, AdminLogService logService) =>
        {
            var notif = await db.Notifications.FindAsync(id);
            if (notif == null) return Results.NotFound();

            db.Notifications.Remove(notif);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "delete_notification", id.ToString(), "Deleted system notification.");

            return Results.Ok(new { message = "Notification deleted." });
        });
    }
}

class AdminBroadcastReq
{
    public string Message { get; set; } = string.Empty;
    public int? UserId { get; set; }
}
