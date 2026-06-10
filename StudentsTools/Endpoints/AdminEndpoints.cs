using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminEndpoints
{
    public static void MapAdminEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/admin")
                       .WithTags("Admin Portal")
                       .RequireAuthorization(policy => policy.RequireRole("administrator", "admin"))
                       .WithOpenApi();

        group.MapAdminUserManagementEndpoints();
        group.MapAdminToolManagementEndpoints();
        group.MapAdminSwapManagementEndpoints();
        group.MapAdminPaymentManagementEndpoints();
        group.MapAdminPointsManagementEndpoints();
        group.MapAdminReservationManagementEndpoints();
        group.MapAdminNotificationManagementEndpoints();
        group.MapAdminFeaturedListingManagementEndpoints();
        group.MapAdminRequestBoardManagementEndpoints();
        group.MapAdminVerificationManagementEndpoints();

        // GET /api/admin/users
        group.MapGet("/users", async (AppDbContext db) =>
        {
            var users = await db.Users
                .Select(u => new { 
                    u.UserId, 
                    u.FirstName, 
                    u.LastName, 
                    u.Email, 
                    u.Role, 
                    u.AccountType, 
                    u.IsVerified, 
                    u.IsActive, 
                    u.CreatedAt,
                    u.PointsBalance,
                    u.VerificationStatus,
                    u.IdVerificationImageUrl,
                    u.IsTrustedSeller
                })
                .ToListAsync();
            return Results.Ok(users);
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

        group.MapGet("/dashboard/stats", async (AppDbContext db) =>
        {
            var pendingApprovals = await db.Tools.CountAsync(t => t.ApprovalStatus == "pending");
            var pendingVerifications = await db.Verifications.CountAsync(v => v.Status == "pending");
            var openComplaints = await db.Disputes.CountAsync(d => d.Status == "open");
            var withdrawalRequests = await db.WithdrawalRequests.CountAsync(w => w.Status == "pending");

            return Results.Ok(new
            {
                pendingApprovals,
                pendingVerifications,
                openComplaints,
                withdrawalRequests
            });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"))
        .WithSummary("Get dashboard stats");

        group.MapGet("/dashboard/activity", async (AppDbContext db) =>
        {
            var logs = await db.AdminActivityLogs
                .OrderByDescending(l => l.CreatedAt)
                .Take(8)
                .Select(l => new
                {
                    id = l.LogId,
                    action = l.ActionType + " " + l.TargetDetails,
                    time = l.CreatedAt,
                    color = "bg-[#6C63FF]",
                    initials = l.AdminUser != null && l.AdminUser.FirstName.Length > 0 ? l.AdminUser.FirstName.Substring(0, 1) : "A"
                })
                .ToListAsync();

            var topUsers = await db.Users
                .OrderByDescending(u => u.OwnedTools.SelectMany(t => t.SwapRequests).Count(s => s.RequestStatus == "completed") + u.SwapRequests.Count(s => s.RequestStatus == "completed"))
                .Take(5)
                .Select(u => new
                {
                    id = u.UserId,
                    name = u.FirstName + " " + u.LastName,
                    uni = u.University != null ? u.University.UniversityName : "Unknown",
                    swaps = u.OwnedTools.SelectMany(t => t.SwapRequests).Count(s => s.RequestStatus == "completed") + u.SwapRequests.Count(s => s.RequestStatus == "completed"),
                    avatar = u.FirstName.Substring(0, 1)
                })
                .ToListAsync();

            return Results.Ok(new { recentActivities = logs, topUsers });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

        // PUT /api/admin/users/{id}/status
        group.MapPut("/users/{id:int}/status", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<UpdateStatusReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();
            if (user.Role == "administrator") return Results.BadRequest(new { error = "Cannot suspend an administrator." });

            user.IsActive = req.IsActive;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, req.IsActive ? "unsuspend_user" : "suspend_user", id.ToString(), $"User {user.Email} status changed to {(req.IsActive ? "active" : "suspended")}");

            return Results.Ok(new { message = "Status updated." });
        })
        .RequireAuthorization(policy => policy.RequireRole("administrator"))
        .WithSummary("Suspend or activate user");

        // PUT /api/admin/users/{id}/points
        group.MapPut("/users/{id:int}/points", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdjustPointsReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Reason)) return Results.BadRequest(new { error = "Reason required." });

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.PointsBalance += req.Amount;
            
            db.PointTransactions.Add(new Models.PointTransaction
            {
                UserId = id,
                TransactionType = "adjustment",
                PointsAmount = req.Amount,
                TransactionNote = $"Admin Adjustment: {req.Reason}"
            });

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "adjust_points", id.ToString(), $"Adjusted by {req.Amount}. Reason: {req.Reason}");

            return Results.Ok(new { message = "Points adjusted.", newBalance = user.PointsBalance });
        })
        .RequireAuthorization(policy => policy.RequireRole("administrator"))
        .WithSummary("Adjust user points manually");

        // DELETE /api/admin/tools/{id}
        group.MapDelete("/tools/{id:int}", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            // Handle Cascade Deletes Manually for associated entities
            var featured = await db.FeaturedListings.Where(f => f.ToolId == id).ToListAsync();
            db.FeaturedListings.RemoveRange(featured);

            var reservations = await db.Reservations.Where(r => r.ToolId == id).ToListAsync();
            db.Reservations.RemoveRange(reservations);

            var swaps = await db.SwapRequests.Where(s => s.ToolId == id).ToListAsync();
            if (swaps.Any())
            {
                var swapIds = swaps.Select(s => s.RequestId).ToList();
                db.Disputes.RemoveRange(db.Disputes.Where(d => swapIds.Contains(d.RequestId)));
                db.PaymentEscrows.RemoveRange(db.PaymentEscrows.Where(p => swapIds.Contains(p.SwapRequestId)));
                db.Payments.RemoveRange(db.Payments.Where(p => p.SwapRequestId.HasValue && swapIds.Contains(p.SwapRequestId.Value)));
                db.Reviews.RemoveRange(db.Reviews.Where(r => r.RequestId.HasValue && swapIds.Contains(r.RequestId.Value)));
                db.Messages.RemoveRange(db.Messages.Where(m => swapIds.Contains(m.RequestId)));
                db.PointTransactions.RemoveRange(db.PointTransactions.Where(pt => pt.RequestId.HasValue && swapIds.Contains(pt.RequestId.Value)));
                db.SwapRequests.RemoveRange(swaps);
            }

            db.Tools.Remove(tool);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "remove_tool", id.ToString(), $"Removed tool: {tool.Title}");

            return Results.NoContent();
        })
        .WithSummary("Remove a tool listing");

        // PUT /api/admin/disputes/{id}/resolve
        group.MapPut("/disputes/{id:int}/resolve", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<ResolveDisputeReq>();
            if (req == null) return Results.BadRequest();

            var dispute = await db.Disputes.Include(d => d.SwapRequest).FirstOrDefaultAsync(d => d.DisputeId == id);
            if (dispute == null) return Results.NotFound();

            dispute.Status = req.Action == "approve" ? "resolved_owner" : "resolved_requester"; // Adjusting based on whatever status values are permitted, or just 'resolved_requester' for reporter
            dispute.ResolutionNotes = req.Notes;
            dispute.ResolvedAt = DateTime.UtcNow;
            
            var adminId = ClaimsHelper.GetUserId(ctx.User);

            if (req.Action == "approve" && req.CompensationPoints > 0)
            {
                // Assign compensation points to the reporter
                var reporter = await db.Users.FindAsync(dispute.ReportedByUserId);
                if (reporter != null)
                {
                    reporter.PointsBalance += req.CompensationPoints;
                    db.PointTransactions.Add(new Models.PointTransaction
                    {
                        UserId = reporter.UserId,
                        TransactionType = "adjustment",
                        PointsAmount = req.CompensationPoints,
                        TransactionNote = $"Dispute Resolution Compensation (Dispute #{dispute.DisputeId})"
                    });
                }
            }

            if (req.Action == "approve" && req.PenaltyUserId.HasValue && req.PenaltyPoints > 0)
            {
                 var penalized = await db.Users.FindAsync(req.PenaltyUserId.Value);
                 if (penalized != null)
                 {
                     penalized.PointsBalance -= req.PenaltyPoints;
                     db.PointTransactions.Add(new Models.PointTransaction
                     {
                         UserId = penalized.UserId,
                         TransactionType = "adjustment",
                         PointsAmount = -req.PenaltyPoints,
                         TransactionNote = $"Dispute Penalty (Dispute #{dispute.DisputeId})"
                     });
                 }
            }

            await db.SaveChangesAsync();
            await logService.LogActionAsync(adminId, "resolve_dispute", id.ToString(), $"Resolved dispute #{id} as {req.Action}");

            return Results.Ok(new { message = "Dispute resolved." });
        })
        .WithSummary("Resolve a swap dispute");

        // GET /api/admin/settings
        group.MapGet("/settings", async (AppDbContext db) =>
        {
            var settings = await db.PlatformSettings.ToDictionaryAsync(s => s.SettingKey, s => s.SettingValue);
            return Results.Ok(settings);
        });

        // PUT /api/admin/settings
        group.MapPut("/settings", async (HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<Dictionary<string, string>>();
            if (req == null) return Results.BadRequest();

            foreach (var kvp in req)
            {
                var setting = await db.PlatformSettings.FirstOrDefaultAsync(s => s.SettingKey == kvp.Key);
                if (setting != null)
                {
                    setting.SettingValue = kvp.Value;
                    setting.UpdatedAt = DateTime.UtcNow;
                }
                else
                {
                    db.PlatformSettings.Add(new Models.PlatformSetting { SettingKey = kvp.Key, SettingValue = kvp.Value });
                }
            }
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "update_settings", null, "Updated platform settings");

            return Results.Ok(new { message = "Settings updated." });
        });

        // GET /api/admin/logs
        group.MapGet("/logs", async (AdminLogService logService) =>
        {
            var logs = await logService.GetLogsAsync();
            return Results.Ok(logs.Select(l => new {
                l.LogId,
                l.ActionType,
                l.TargetId,
                l.TargetDetails,
                l.CreatedAt,
                AdminName = l.AdminUser != null ? $"{l.AdminUser.FirstName} {l.AdminUser.LastName}" : "Unknown"
            }));
        })
        .WithSummary("Get admin activity logs");
        
        // POST /api/admin/broadcast
        group.MapPost("/broadcast", async (HttpContext ctx, NotificationService notifService, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<BroadcastReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Message)) return Results.BadRequest();
            
            // Note: NotificationService doesn't have a broadcast yet, but we can just add to db. 
            // In a real app we'd broadcast via SignalR. We will just log it for now.
            var db = ctx.RequestServices.GetRequiredService<AppDbContext>();
            var query = db.Users.AsQueryable();
            if (req.UniversityId.HasValue) query = query.Where(u => u.UniversityId == req.UniversityId.Value);
            
            var userIds = await query.Select(u => u.UserId).ToListAsync();
            var notifs = userIds.Select(uid => new Models.Notification
            {
                UserId = uid,
                Type = "system",
                Message = req.Message,
                IsRead = false
            });
            db.Notifications.AddRange(notifs);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "broadcast_notification", null, $"Broadcast to {(req.UniversityId.HasValue ? "university" : "all")}: {req.Message}");

            return Results.Ok(new { message = $"Broadcast sent to {userIds.Count} users." });
        })
        .WithSummary("Broadcast a notification");
        // GET /api/admin/tools
        group.MapGet("/tools", async (string? status, AppDbContext db) =>
        {
            var query = db.Tools.Include(t => t.Owner).AsQueryable();
            if (!string.IsNullOrEmpty(status)) query = query.Where(t => t.ApprovalStatus == status);

            var tools = await query.Select(t => new
            {
                t.ToolId,
                t.Title,
                t.Description,
                t.ItemCondition,
                t.ConditionNotes,
                t.CashPrice,
                t.PointValue,
                t.ApprovalStatus,
                t.AvailabilityStatus,
                t.CreatedAt,
                t.ImageUrl,
                t.LocationText,
                t.Quantity,
                t.AcceptsCash,
                t.AcceptsPoints,
                t.AcceptsItemSwap,
                t.AcceptsCard,
                t.SwapFor,
                t.AvailableUntil,
                OwnerName = $"{t.Owner.FirstName} {t.Owner.LastName}",
                OwnerUniversityId = t.Owner.UniversityId,
                t.FacultyName
            }).ToListAsync();

            return Results.Ok(tools);
        });

        // PUT /api/admin/tools/{id}/approve
        group.MapPut("/tools/{id:int}/approve", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService, NotificationService notifService) =>
        {
            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            tool.ApprovalStatus = "approved";
            tool.ReviewedAt = DateTime.UtcNow;
            tool.ReviewedBy = ClaimsHelper.GetUserId(ctx.User);
            tool.RejectionReason = null;
            await db.SaveChangesAsync();

            await logService.LogActionAsync(tool.ReviewedBy.Value, "approve_tool", id.ToString(), $"Approved tool: {tool.Title}");
            await notifService.CreateNotificationAsync(tool.OwnerUserId, "Tool Approved", $"Your listing '{tool.Title}' has been approved and is now live!", "tool_approved", $"/tools/{tool.ToolId}");

            return Results.Ok(new { message = "Tool approved." });
        });

        // PUT /api/admin/tools/{id}/reject
        group.MapPut("/tools/{id:int}/reject", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService, NotificationService notifService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<RejectToolReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Reason)) return Results.BadRequest(new { error = "Reason is required." });

            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            tool.ApprovalStatus = "rejected";
            tool.ReviewedAt = DateTime.UtcNow;
            tool.ReviewedBy = ClaimsHelper.GetUserId(ctx.User);
            tool.RejectionReason = req.Reason;
            await db.SaveChangesAsync();

            await logService.LogActionAsync(tool.ReviewedBy.Value, "reject_tool", id.ToString(), $"Rejected tool: {tool.Title} (Reason: {req.Reason})");
            await notifService.CreateNotificationAsync(tool.OwnerUserId, "Tool Rejected", $"Your listing '{tool.Title}' was rejected. Reason: {req.Reason}", "tool_rejected", $"/tools/{tool.ToolId}");

            return Results.Ok(new { message = "Tool rejected." });
        });

        // PUT /api/admin/tools/{id}/suspend
        group.MapPut("/tools/{id:int}/suspend", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService, NotificationService notifService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<RejectToolReq>();
            var reason = req?.Reason ?? "Admin action";

            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            tool.ApprovalStatus = "suspended";
            tool.ReviewedAt = DateTime.UtcNow;
            tool.ReviewedBy = ClaimsHelper.GetUserId(ctx.User);
            tool.RejectionReason = reason;
            await db.SaveChangesAsync();

            await logService.LogActionAsync(tool.ReviewedBy.Value, "suspend_tool", id.ToString(), $"Suspended tool: {tool.Title} (Reason: {reason})");
            await notifService.CreateNotificationAsync(tool.OwnerUserId, "Tool Suspended", $"Your listing '{tool.Title}' has been suspended. Reason: {reason}", "tool_suspended", $"/tools/{tool.ToolId}");

            return Results.Ok(new { message = "Tool suspended." });
        });

        // PUT /api/admin/tools/{id}/reinstate
        group.MapPut("/tools/{id:int}/reinstate", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService, NotificationService notifService) =>
        {
            var tool = await db.Tools.FindAsync(id);
            if (tool == null) return Results.NotFound();

            tool.ApprovalStatus = "approved";
            tool.ReviewedAt = DateTime.UtcNow;
            tool.ReviewedBy = ClaimsHelper.GetUserId(ctx.User);
            tool.RejectionReason = null;
            await db.SaveChangesAsync();

            await logService.LogActionAsync(tool.ReviewedBy.Value, "reinstate_tool", id.ToString(), $"Reinstated tool: {tool.Title}");
            await notifService.CreateNotificationAsync(tool.OwnerUserId, "Tool Reinstated", $"Your listing '{tool.Title}' has been reinstated and is now live!", "tool_approved", $"/tools/{tool.ToolId}");

            return Results.Ok(new { message = "Tool reinstated." });
        });

        // PUT /api/admin/users/{id}/trusted
        group.MapPut("/users/{id:int}/trusted", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<UpdateStatusReq>();
            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.IsTrustedSeller = req.IsActive;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "toggle_trusted_seller", id.ToString(), $"User {user.Email} Trusted Seller status changed to {req.IsActive}");

            return Results.Ok(new { message = "Trusted Seller status updated.", isTrustedSeller = user.IsTrustedSeller });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));
    }
}

class UpdateStatusReq { public bool IsActive { get; set; } }
class AdjustPointsReq { public decimal Amount { get; set; } public string Reason { get; set; } = string.Empty; }
class ResolveDisputeReq { public string Action { get; set; } = "approve"; public string Notes { get; set; } = string.Empty; public decimal CompensationPoints { get; set; } = 0; public int? PenaltyUserId { get; set; } public decimal PenaltyPoints { get; set; } = 0; }
class BroadcastReq { public string Message { get; set; } = string.Empty; public int? UniversityId { get; set; } }
class RejectToolReq { public string Reason { get; set; } = string.Empty; }
