using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminSwapManagementEndpoints
{
    public static void MapAdminSwapManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/swaps
        group.MapGet("/swaps", async (AppDbContext db) =>
        {
            var swaps = await db.SwapRequests
                .Include(s => s.Tool)
                .ThenInclude(t => t.Owner)
                .Include(s => s.Requester)
                .Select(s => new
                {
                    s.RequestId,
                    s.ToolId,
                    ToolTitle = s.Tool.Title,
                    s.RequesterUserId,
                    RequesterName = $"{s.Requester.FirstName} {s.Requester.LastName}",
                    OwnerId = s.Tool.OwnerUserId,
                    OwnerName = $"{s.Tool.Owner.FirstName} {s.Tool.Owner.LastName}",
                    s.RequestStatus,
                    s.RequestedAt,
                    s.RespondedAt,
                    s.OwnerConfirmed,
                    s.RequesterConfirmed
                })
                .OrderByDescending(s => s.RequestedAt)
                .ToListAsync();

            return Results.Ok(swaps);
        });

        // PUT /api/admin/swaps/{id}/force-complete
        group.MapPut("/swaps/{id:int}/force-complete", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var swap = await db.SwapRequests.Include(s => s.Tool).FirstOrDefaultAsync(s => s.RequestId == id);
            if (swap == null) return Results.NotFound();

            if (swap.RequestStatus == "completed") return Results.BadRequest(new { error = "Swap is already completed." });

            swap.RequestStatus = "completed";
            swap.RespondedAt = DateTime.UtcNow;

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "force_complete_swap", id.ToString(), $"Force completed swap #{id}");

            return Results.Ok(new { message = "Swap force-completed successfully." });
        });

        // PUT /api/admin/swaps/{id}/force-cancel
        group.MapPut("/swaps/{id:int}/force-cancel", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminForceCancelReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Reason)) return Results.BadRequest(new { error = "Reason is required." });

            var swap = await db.SwapRequests.Include(s => s.Tool).FirstOrDefaultAsync(s => s.RequestId == id);
            if (swap == null) return Results.NotFound();

            if (swap.RequestStatus == "completed" || swap.RequestStatus == "cancelled") 
                return Results.BadRequest(new { error = $"Swap is already {swap.RequestStatus}." });

            swap.RequestStatus = "cancelled";
            swap.RespondedAt = DateTime.UtcNow;

            db.Notifications.Add(new Models.Notification { UserId = swap.RequesterUserId, Type = "system", Message = $"Your swap for '{swap.Tool.Title}' was cancelled by admin. Reason: {req.Reason}" });
            db.Notifications.Add(new Models.Notification { UserId = swap.Tool.OwnerUserId, Type = "system", Message = $"Your swap for '{swap.Tool.Title}' was cancelled by admin. Reason: {req.Reason}" });

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "force_cancel_swap", id.ToString(), $"Force cancelled swap #{id}. Reason: {req.Reason}");

            return Results.Ok(new { message = "Swap force-cancelled successfully." });
        });

        // PUT /api/admin/swaps/{id}/trigger-confirm
        group.MapPut("/swaps/{id:int}/trigger-confirm", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminTriggerConfirmReq>();
            if (req == null) return Results.BadRequest();

            var swap = await db.SwapRequests.Include(s => s.Tool).FirstOrDefaultAsync(s => s.RequestId == id);
            if (swap == null) return Results.NotFound();

            if (req.Party == "owner") swap.OwnerConfirmed = true;
            if (req.Party == "requester") swap.RequesterConfirmed = true;

            if (swap.OwnerConfirmed && swap.RequesterConfirmed && swap.RequestStatus != "completed")
            {
                swap.RequestStatus = "completed";
                swap.RespondedAt = DateTime.UtcNow;
            }

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "trigger_confirm_swap", id.ToString(), $"Manually confirmed swap #{id}");

            return Results.Ok(new { message = $"Swap confirmed." });
        });
    }
}

class AdminForceCancelReq { public string Reason { get; set; } = string.Empty; }
class AdminTriggerConfirmReq { public string Party { get; set; } = string.Empty; }
