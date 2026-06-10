using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminUserManagementEndpoints
{
    public static void MapAdminUserManagementEndpoints(this RouteGroupBuilder group)
    {
        group.MapPost("/users", async (HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminCreateUserReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Email)) return Results.BadRequest();

            if (await db.Users.AnyAsync(u => u.Email == req.Email))
                return Results.BadRequest(new { error = "User with this email already exists." });

            var user = new Models.User
            {
                FirstName = req.FirstName,
                LastName = req.LastName,
                Email = req.Email.ToLower(),
                PasswordHash = PasswordHelper.Hash(req.Password),
                Role = req.Role ?? "student",
                AccountType = req.AccountType ?? "free",
                UniversityId = req.UniversityId,
                IsVerified = req.IsVerified,
                VerificationStatus = req.IsVerified ? "verified" : "pending",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            db.Users.Add(user);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "create_user", user.UserId.ToString(), $"Created user {user.Email}");

            return Results.Ok(new { message = "User created.", userId = user.UserId });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

        group.MapPut("/users/{id:int}", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminEditUserReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.FirstName = req.FirstName ?? user.FirstName;
            user.LastName = req.LastName ?? user.LastName;
            user.Email = req.Email?.ToLower() ?? user.Email;
            user.UniversityId = req.UniversityId ?? user.UniversityId;
            user.Role = req.Role ?? user.Role;
            user.UpdatedAt = DateTime.UtcNow;

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "edit_user", id.ToString(), $"Edited info for {user.Email}");

            return Results.Ok(new { message = "User info updated." });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

    
        group.MapPut("/users/{id:int}/verify", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminToggleVerifyReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.IsVerified = req.IsVerified;
            user.VerificationStatus = req.IsVerified ? "verified" : "unverified";
            user.VerificationBadge = req.IsVerified ? "VerifiedStudent" : null;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "toggle_verify", id.ToString(), $"Changed verification status of {user.Email} to {req.IsVerified}");

            return Results.Ok(new { message = "Verification status updated." });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

    
        group.MapDelete("/users/{id:int}", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();
            if (user.Role == "administrator") return Results.BadRequest(new { error = "Cannot delete an administrator." });

            // Manual cascade delete
            await db.Messages.Where(m => m.SenderUserId == id || m.ReceiverUserId == id).ExecuteDeleteAsync();
            await db.Reviews.Where(r => r.ReviewerUserId == id || r.ReviewedUserId == id).ExecuteDeleteAsync();
            await db.PointTransactions.Where(p => p.UserId == id).ExecuteDeleteAsync();
            await db.Notifications.Where(n => n.UserId == id).ExecuteDeleteAsync();
            await db.Verifications.Where(v => v.UserId == id).ExecuteDeleteAsync();
            await db.Disputes.Where(d => d.ReportedByUserId == id).ExecuteDeleteAsync();
            await db.PremiumSubscriptions.Where(p => p.UserId == id).ExecuteDeleteAsync();
            await db.ToolRequestBoardPosts.Where(t => t.UserId == id).ExecuteDeleteAsync();
            await db.WithdrawalRequests.Where(w => w.UserId == id).ExecuteDeleteAsync();
            await db.CashTransactions.Where(c => c.UserId == id).ExecuteDeleteAsync();
            await db.Payments.Where(p => p.UserId == id).ExecuteDeleteAsync();
            
            var userTools = await db.Tools.Where(t => t.OwnerUserId == id).Select(t => t.ToolId).ToListAsync();
            await db.FeaturedListings.Where(f => userTools.Contains(f.ToolId)).ExecuteDeleteAsync();
            await db.Reservations.Where(r => r.ReserverId == id || userTools.Contains(r.ToolId)).ExecuteDeleteAsync();

            var userSwapRequests = await db.SwapRequests.Where(s => s.RequesterUserId == id || userTools.Contains(s.ToolId)).Select(s => s.RequestId).ToListAsync();
            await db.Payments.Where(p => p.SwapRequestId != null && userSwapRequests.Contains(p.SwapRequestId.Value)).ExecuteDeleteAsync();
            await db.PaymentEscrows.Where(p => userSwapRequests.Contains(p.SwapRequestId)).ExecuteDeleteAsync();
            await db.Messages.Where(m => userSwapRequests.Contains(m.RequestId)).ExecuteDeleteAsync();
            await db.Reviews.Where(r => r.RequestId != null && userSwapRequests.Contains(r.RequestId.Value)).ExecuteDeleteAsync();
            await db.PointTransactions.Where(p => p.RequestId != null && userSwapRequests.Contains(p.RequestId.Value)).ExecuteDeleteAsync();
            await db.Disputes.Where(d => userSwapRequests.Contains(d.RequestId)).ExecuteDeleteAsync();

            await db.SwapRequests.Where(s => userSwapRequests.Contains(s.RequestId)).ExecuteDeleteAsync();
            await db.Tools.Where(t => t.OwnerUserId == id).ExecuteDeleteAsync();

            db.Users.Remove(user);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "delete_user", id.ToString(), $"Permanently deleted user {user.Email}");

            return Results.Ok(new { message = "User permanently deleted." });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

        // PUT /api/admin/users/{id}/reset-password
        group.MapPut("/users/{id:int}/reset-password", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminResetPasswordReq>();
            var newPass = req?.NewPassword ?? "TempPass123!";
            
            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.PasswordHash = PasswordHelper.Hash(newPass);
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "reset_password", id.ToString(), $"Reset password for {user.Email}");

            return Results.Ok(new { message = "Password reset successfully.", temporaryPassword = newPass });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));

        group.MapGet("/users/{id:int}/activity", async (int id, AppDbContext db) =>
        {
            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            var swaps = await db.SwapRequests.Where(s => s.RequesterUserId == id || s.Tool.OwnerUserId == id)
                .Select(s => new { s.RequestId, s.RequestStatus, s.RequestedAt, s.ToolId, s.Tool.Title })
                .ToListAsync();

            var points = await db.PointTransactions.Where(p => p.UserId == id)
                .Select(p => new { p.TransactionId, p.TransactionType, p.PointsAmount, p.CreatedAt, p.TransactionNote })
                .ToListAsync();

            var disputes = await db.Disputes
                .Where(c => c.ReportedByUserId == id)
                .Select(c => new { c.DisputeId, c.Reason, c.Status, c.CreatedAt })
                .ToListAsync();

            return Results.Ok(new { swaps, points, disputes });
        });

        group.MapPut("/users/{id:int}/subscription", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminSubscriptionReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.AccountType = req.AccountType;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "update_subscription", id.ToString(), $"Changed subscription of {user.Email} to {req.AccountType}");

            return Results.Ok(new { message = $"Subscription updated to {req.AccountType}." });
        }).RequireAuthorization(policy => policy.RequireRole("administrator"));
    }
}

class AdminCreateUserReq { public string FirstName { get; set; } = string.Empty; public string LastName { get; set; } = string.Empty; public string Email { get; set; } = string.Empty; public string Password { get; set; } = string.Empty; public string? Role { get; set; } public string? AccountType { get; set; } public int UniversityId { get; set; } public bool IsVerified { get; set; } }
class AdminEditUserReq { public string? FirstName { get; set; } public string? LastName { get; set; } public string? Email { get; set; } public int? UniversityId { get; set; } public string? Role { get; set; } }
class AdminToggleVerifyReq { public bool IsVerified { get; set; } }
class AdminResetPasswordReq { public string? NewPassword { get; set; } }
class AdminSubscriptionReq { public string AccountType { get; set; } = string.Empty; }
