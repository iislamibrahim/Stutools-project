using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs.Verification;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class VerificationService
{
    private readonly AppDbContext _db;

    public VerificationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<(bool Success, string? Error, VerificationResponse? Data)>
        SubmitVerificationAsync(int userId, UploadVerificationRequest req)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return (false, "User not found.", null);

        if (user.UserType == "student" && string.IsNullOrWhiteSpace(req.UniIdImage))
        {
            return (false, "University ID image is required for students.", null);
        }

        if ((user.UserType == "graduate" || user.UserType == "freelancer") &&
            (string.IsNullOrWhiteSpace(req.IdImageFront) || string.IsNullOrWhiteSpace(req.IdImageBack)))
        {
            return (false, "National ID front and back images are required.", null);
        }

        // Cancel any pending verifications for this user
        var pending = await _db.Verifications
            .Where(v => v.UserId == userId && v.Status == "pending")
            .ToListAsync();
            
        foreach (var v in pending)
        {
            v.Status = "canceled"; // Or just delete them
        }

        var verification = new Verification
        {
            UserId = userId,
            UserType = user.UserType,
            IdImageFront = req.IdImageFront,
            IdImageBack = req.IdImageBack,
            UniIdImage = req.UniIdImage,
            Status = "pending"
        };

        _db.Verifications.Add(verification);
        
        user.VerificationStatus = "pending";
        user.VerificationBadge = "Unverified";

        await _db.SaveChangesAsync();

        return (true, null, new VerificationResponse(
            verification.VerificationId,
            verification.UserId,
            verification.UserType,
            verification.Status,
            verification.RejectionReason,
            verification.SubmittedAt
        ));
    }
}
