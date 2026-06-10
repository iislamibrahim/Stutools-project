using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using System.Security.Claims;
using StudentsTools.API.Helpers;

namespace StudentsTools.API.Endpoints;

public static class AdminVerificationManagementEndpoints
{
    public static void MapAdminVerificationManagementEndpoints(this RouteGroupBuilder adminGroup)
    {
        var verificationsGroup = adminGroup.MapGroup("/verifications").WithTags("Admin - Verifications");

        // 1. Get all pending verifications
        verificationsGroup.MapGet("/", async (AppDbContext db) =>
        {
            var pending = await db.Verifications
                .Include(v => v.User)
                .Where(v => v.Status == "pending")
                .OrderBy(v => v.SubmittedAt)
                .Select(v => new
                {
                    v.VerificationId,
                    v.UserId,
                    UserName = v.User!.FirstName + " " + v.User.LastName,
                    v.UserType,
                    UniversityName = v.User.UniversityId != null ? v.User.University!.UniversityName : null,
                    v.User.FieldOfWork,
                    v.User.JobTitle,
                    v.IdImageFront,
                    v.IdImageBack,
                    v.UniIdImage,
                    v.SubmittedAt,
                    v.Status
                })
                .ToListAsync();

            return Results.Ok(pending);
        });

        verificationsGroup.MapPut("/{id:int}/approve", async (int id, AppDbContext db, ClaimsPrincipal currentAdmin) =>
        {
            var adminId = ClaimsHelper.GetUserId(currentAdmin);
            var verification = await db.Verifications.Include(v => v.User).FirstOrDefaultAsync(v => v.VerificationId == id);
            
            if (verification == null) return Results.NotFound("Verification request not found.");
            if (verification.Status != "pending") return Results.BadRequest("Verification is not pending.");

            verification.Status = "approved";
            verification.ReviewedBy = adminId;
            verification.ReviewedAt = DateTime.UtcNow;

            if (verification.User != null)
            {
                verification.User.IsVerified = true;
                verification.User.VerificationStatus = "verified";
                verification.User.VerificationBadge = verification.UserType == "student" ? "VerifiedStudent" : "VerifiedGraduate";
            }

            db.Notifications.Add(new Models.Notification 
            { 
                UserId = verification.UserId, 
                Title = "Verification Approved",
                Type = "system", 
                Message = "Your ID Verification has been approved! You earned 200 bonus points!" 
            });

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Verification approved successfully." });
        });

        verificationsGroup.MapPut("/{id:int}/reject", async (int id, RejectRequest req, AppDbContext db, ClaimsPrincipal currentAdmin) =>
        {
            var adminId = ClaimsHelper.GetUserId(currentAdmin);
            var verification = await db.Verifications.Include(v => v.User).FirstOrDefaultAsync(v => v.VerificationId == id);
            
            if (verification == null) return Results.NotFound("Verification request not found.");
            if (verification.Status != "pending") return Results.BadRequest("Verification is not pending.");

            verification.Status = "rejected";
            verification.RejectionReason = req.Reason;
            verification.ReviewedBy = adminId;
            verification.ReviewedAt = DateTime.UtcNow;

            if (verification.User != null)
            {
                verification.User.IsVerified = false;
                verification.User.VerificationStatus = "rejected";
                verification.User.VerificationBadge = "Unverified";
            }

            db.Notifications.Add(new Models.Notification 
            { 
                UserId = verification.UserId, 
                Title = "Verification Rejected",
                Type = "system", 
                Message = $"Your ID Verification was rejected. Reason: {req.Reason}" 
            });

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Verification rejected successfully." });
        });
    }
}

public record RejectRequest(string Reason);
