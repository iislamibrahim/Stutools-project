using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class UserService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;
    public UserService(AppDbContext db, NotificationService notificationService) { _db = db; _notificationService = notificationService; }

    private static UserProfileResponse ToResponse(Models.User u) => new(
        u.UserId,
        $"{u.FirstName} {u.LastName}",
        u.Email,
        u.PhoneNumber,
        u.Role,
        u.AccountType,
        u.PointsBalance,
        u.CashBalance,
        u.RatingAverage,
        u.IsVerified,
        u.VerificationStatus,
        u.IdVerificationImageUrl,
        u.University?.UniversityName,
        u.UniversityId,
        u.FacultyName,
        u.LocationText,
        u.CreatedAt,
        u.StripeConnectAccountId
    );

    // ── Get profile by id ─────────────────────────────────────────────────────
    public async Task<UserProfileResponse?> GetByIdAsync(int userId)
    {
        var user = await _db.Users
            .Include(u => u.University)
            .FirstOrDefaultAsync(u => u.UserId == userId && u.IsActive);

        return user is null ? null : ToResponse(user);
    }

    // ── Update profile ────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, UserProfileResponse? Data)>
        UpdateProfileAsync(int userId, UpdateProfileRequest req)
    {
        var user = await _db.Users.Include(u => u.University)
            .FirstOrDefaultAsync(u => u.UserId == userId);

        if (user is null) return (false, "User not found.", null);

        if (!string.IsNullOrWhiteSpace(req.FirstName))  user.FirstName   = req.FirstName.Trim();
        if (!string.IsNullOrWhiteSpace(req.LastName))   user.LastName    = req.LastName.Trim();
        if (req.PhoneNumber is not null)                 user.PhoneNumber = req.PhoneNumber.Trim();
        
        user.UniversityId = req.UniversityId;
        user.FacultyName = req.FacultyName?.Trim();
        user.LocationText = req.LocationText?.Trim();

        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null, ToResponse(user));
    }

    // ── Update location ───────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> UpdateLocationAsync(int userId, double? lat, double? lng)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.");

        user.LocationLat = lat;
        user.LocationLng = lng;
        user.UpdatedAt = DateTime.UtcNow;
        
        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Change password ───────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)>
        ChangePasswordAsync(int userId, ChangePasswordRequest req)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.");

        if (!PasswordHelper.Verify(req.CurrentPassword, user.PasswordHash))
            return (false, "Current password is incorrect.");

        if (req.NewPassword.Length < 6)
            return (false, "New password must be at least 6 characters.");

        user.PasswordHash = PasswordHelper.Hash(req.NewPassword);
        user.UpdatedAt    = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Deactivate (admin) ────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> DeactivateAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.");
        user.IsActive  = false;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<List<UserProfileResponse>> GetPendingVerificationsAsync()
    {
        var users = await _db.Users
            .Include(u => u.University)
            .Where(u => u.VerificationStatus == "pending")
            .ToListAsync();

        return users.Select(u => ToResponse(u)).ToList();
    }

    // ── Get Point Transactions ────────────────────────────────────────────────
    public async Task<List<PointTransactionResponse>> GetPointTransactionsAsync(int userId)
    {
        return await _db.PointTransactions
            .Where(pt => pt.UserId == userId)
            .OrderByDescending(pt => pt.CreatedAt)
            .Select(pt => new PointTransactionResponse(
                pt.TransactionId,
                pt.RequestId,
                pt.TransactionType,
                pt.PointsAmount,
                pt.TransactionNote,
                pt.CreatedAt
            ))
            .ToListAsync();
    }

    // ── Convert Points To Cash ────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, decimal CashReceived)> ConvertPointsToCashAsync(int userId, ConvertPointsRequest req)
    {
        if (req.Points <= 0) return (false, "Points to convert must be greater than 0.", 0);

        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.", 0);

        if (user.PointsBalance < req.Points)
            return (false, "Insufficient points balance.", 0);

        // Calculate cash value with 12% commission
        // Formula: Cash received = (Points * 0.10) * 0.88
        decimal cashValue = (req.Points * 0.10m) * 0.88m;

        user.PointsBalance -= req.Points;
        user.CashBalance += cashValue;
        user.UpdatedAt = DateTime.UtcNow;

        _db.PointTransactions.Add(new PointTransaction
        {
            UserId = userId,
            TransactionType = "withdrawal",
            PointsAmount = -req.Points,
            TransactionNote = $"Converted to {cashValue:0.00} EGP (12% commission applied)"
        });

        _db.CashTransactions.Add(new CashTransaction
        {
            UserId = userId,
            Amount = cashValue,
            Type = "converted_from_points"
        });

        await _db.SaveChangesAsync();

        return (true, null, cashValue);
    }

    // ── Upload ID Verification ────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> UploadIdVerificationAsync(int userId, string imageUrl)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.");

        user.IdVerificationImageUrl = imageUrl;
        user.VerificationStatus = "pending";
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Admin: Verify User ────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> VerifyUserAsync(int adminId, int targetUserId, VerifyUserRequest req)
    {
        var admin = await _db.Users.FindAsync(adminId);
        if (admin?.Role != "administrator") return (false, "Forbidden.");

        var targetUser = await _db.Users.FindAsync(targetUserId);
        if (targetUser is null) return (false, "User not found.");

        if (req.Action == "approve")
        {
            targetUser.VerificationStatus = "verified";
            targetUser.IsVerified = true;
            targetUser.PointsBalance += 200; // 200 pts bonus

            _db.PointTransactions.Add(new PointTransaction
            {
                UserId = targetUser.UserId,
                TransactionType = "earn",
                PointsAmount = 200,
                TransactionNote = "Reward for completing University ID Verification"
            });
        }
        else if (req.Action == "reject")
        {
            targetUser.VerificationStatus = "rejected";
            targetUser.IsVerified = false;
        }
        else
        {
            return (false, "Invalid action. Use 'approve' or 'reject'.");
        }

        targetUser.UpdatedAt = DateTime.UtcNow;

        await _notificationService.CreateNotificationAsync(
            targetUser.UserId,
            "ID Verification Update",
            $"Your ID Verification has been {req.Action}d." + (req.Action == "approve" ? " You earned 200 bonus points!" : ""),
            "system",
            "/profile"
        );

        await _db.SaveChangesAsync();
        return (true, null);
    }
}
