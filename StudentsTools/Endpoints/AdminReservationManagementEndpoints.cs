using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminReservationManagementEndpoints
{
    public static void MapAdminReservationManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/reservations
        group.MapGet("/reservations", async (AppDbContext db) =>
        {
            var res = await db.Reservations
                .Include(r => r.Tool)
                .Include(r => r.Reserver)
                .Include(r => r.Owner)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new {
                    r.ReservationId,
                    r.ToolId,
                    ToolTitle = r.Tool.Title,
                    r.ReserverId,
                    ReserverName = $"{r.Reserver.FirstName} {r.Reserver.LastName}",
                    r.OwnerId,
                    OwnerName = $"{r.Owner.FirstName} {r.Owner.LastName}",
                    r.StartDate,
                    r.EndDate,
                    r.Status,
                    r.PointsHeld,
                    r.CreatedAt
                })
                .ToListAsync();

            return Results.Ok(res);
        });

        // PUT /api/admin/reservations/{id}/cancel
        group.MapPut("/reservations/{id:int}/cancel", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminCancelResReq>();
            var reason = req?.Reason ?? "Cancelled by admin.";

            var res = await db.Reservations.FindAsync(id);
            if (res == null) return Results.NotFound();

            res.Status = "cancelled";
            res.Notes = string.IsNullOrEmpty(res.Notes) ? reason : $"{res.Notes} | Admin: {reason}";

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "cancel_reservation", id.ToString(), $"Cancelled reservation #{id}. Reason: {reason}");

            return Results.Ok(new { message = "Reservation cancelled." });
        });

        // PUT /api/admin/reservations/{id}/extend
        group.MapPut("/reservations/{id:int}/extend", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminExtendResReq>();
            if (req == null || req.Days <= 0) return Results.BadRequest();

            var res = await db.Reservations.FindAsync(id);
            if (res == null) return Results.NotFound();

            res.EndDate = res.EndDate.AddDays(req.Days);

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "extend_reservation", id.ToString(), $"Extended reservation #{id} by {req.Days} days.");

            return Results.Ok(new { message = "Reservation extended." });
        });

        // PUT /api/admin/reservations/{id}/expire
        group.MapPut("/reservations/{id:int}/expire", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var res = await db.Reservations.FindAsync(id);
            if (res == null) return Results.NotFound();

            res.Status = "expired";
            res.EndDate = DateTime.UtcNow; // force expire now

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "expire_reservation", id.ToString(), $"Forced expired reservation #{id}.");

            return Results.Ok(new { message = "Reservation forcefully expired." });
        });
    }
}

class AdminCancelResReq { public string? Reason { get; set; } }
class AdminExtendResReq { public int Days { get; set; } }
