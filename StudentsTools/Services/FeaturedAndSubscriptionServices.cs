using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

// ══════════════════════════════════════════════════════════════════════════════
// FEATURED LISTING SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class FeaturedListingService
{
    private readonly AppDbContext _db;
    public FeaturedListingService(AppDbContext db) => _db = db;

    private static FeaturedListingResponse ToResponse(FeaturedListing f) => new(
        f.FeaturedId,
        f.ToolId,   f.Tool!.Title,
        f.UserId,   $"{f.User!.FirstName} {f.User.LastName}",
        f.StartDate, f.EndDate,
        f.BoostFee, f.CreatedAt
    );

    private IQueryable<FeaturedListing> WithIncludes()
        => _db.FeaturedListings.Include(f => f.Tool).Include(f => f.User);

    // ── Get all active featured listings ──────────────────────────────────────
    public async Task<List<FeaturedListingResponse>> GetActiveAsync()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        return await WithIncludes()
            .Where(f => f.StartDate <= today && f.EndDate >= today)
            .OrderByDescending(f => f.CreatedAt)
            .Select(f => ToResponse(f))
            .ToListAsync();
    }

    // ── Get my featured listings ───────────────────────────────────────────────
    public async Task<List<FeaturedListingResponse>> GetByUserAsync(int userId)
        => await WithIncludes()
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.CreatedAt)
            .Select(f => ToResponse(f))
            .ToListAsync();

    // ── Create ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, FeaturedListingResponse? Data)>
        CreateAsync(int userId, CreateFeaturedListingRequest req)
    {
        if (req.EndDate < req.StartDate)
            return (false, "End date must be on or after start date.", null);

        var tool = await _db.Tools.FindAsync(req.ToolId);
        if (tool is null) return (false, "Tool not found.", null);
        if (tool.OwnerUserId != userId) return (false, "You can only feature your own tools.", null);

        // Check user is premium
        var user = await _db.Users.FindAsync(userId);
        if (user?.AccountType != "premium")
            return (false, "Only premium users can create featured listings.", null);

        var listing = new FeaturedListing
        {
            ToolId    = req.ToolId,
            UserId    = userId,
            StartDate = req.StartDate,
            EndDate   = req.EndDate,
            BoostFee  = req.BoostFee
        };

        _db.FeaturedListings.Add(listing);
        await _db.SaveChangesAsync();

        var created = await WithIncludes().FirstAsync(f => f.FeaturedId == listing.FeaturedId);
        return (true, null, ToResponse(created));
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)>
        DeleteAsync(int featuredId, int userId, bool isAdmin)
    {
        var listing = await _db.FeaturedListings.FindAsync(featuredId);
        if (listing is null) return (false, "Featured listing not found.");
        if (listing.UserId != userId && !isAdmin) return (false, "Forbidden.");

        _db.FeaturedListings.Remove(listing);
        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Track Click ───────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> TrackClickAsync(int toolId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var listing = await _db.FeaturedListings
            .Where(f => f.ToolId == toolId && f.StartDate <= today && f.EndDate >= today)
            .OrderByDescending(f => f.CreatedAt)
            .FirstOrDefaultAsync();

        if (listing is null) return (false, "Active sponsored listing not found.");

        listing.ClickCount++;
        await _db.SaveChangesAsync();
        return (true, null);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// PREMIUM SUBSCRIPTION SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class PremiumSubscriptionService
{
    private readonly AppDbContext _db;
    public PremiumSubscriptionService(AppDbContext db) => _db = db;

    private static SubscriptionResponse ToResponse(PremiumSubscription s) => new(
        s.SubscriptionId,
        s.UserId, $"{s.User!.FirstName} {s.User.LastName}",
        s.PlanName,
        s.StartDate, s.EndDate,
        s.PaymentAmount,
        s.SubscriptionStatus,
        s.CreatedAt
    );

    // ── Get my active subscription ─────────────────────────────────────────────
    public async Task<SubscriptionResponse?> GetActiveForUserAsync(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var sub = await _db.PremiumSubscriptions
            .Include(s => s.User)
            .Where(s => s.UserId == userId &&
                        s.SubscriptionStatus == "active" &&
                        s.EndDate >= today)
            .OrderByDescending(s => s.EndDate)
            .FirstOrDefaultAsync();

        return sub is null ? null : ToResponse(sub);
    }

    // ── Get full history for user ─────────────────────────────────────────────
    public async Task<List<SubscriptionResponse>> GetHistoryAsync(int userId)
        => await _db.PremiumSubscriptions
            .Include(s => s.User)
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .Select(s => ToResponse(s))
            .ToListAsync();

    // ── Subscribe ─────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, SubscriptionResponse? Data)>
        SubscribeAsync(int userId, CreateSubscriptionRequest req)
    {
        if (req.EndDate < req.StartDate)
            return (false, "End date must be on or after start date.", null);

        // Cancel any existing active subscription first
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _db.PremiumSubscriptions
            .Where(s => s.UserId == userId &&
                        s.SubscriptionStatus == "active" &&
                        s.EndDate >= today)
            .ToListAsync();

        existing.ForEach(s => s.SubscriptionStatus = "cancelled");

        var subscription = new PremiumSubscription
        {
            UserId             = userId,
            PlanName           = req.PlanName.Trim(),
            StartDate          = req.StartDate,
            EndDate            = req.EndDate,
            PaymentAmount      = req.PaymentAmount,
            SubscriptionStatus = "active"
        };

        _db.PremiumSubscriptions.Add(subscription);

        // Deduct points and upgrade user account type
        var user = await _db.Users.FindAsync(userId);
        if (user is not null)
        {
            if (user.PointsBalance < req.PaymentAmount)
                return (false, "Insufficient points to subscribe.", null);

            user.PointsBalance -= req.PaymentAmount;
            user.AccountType = "premium";
            user.UpdatedAt   = DateTime.UtcNow;

            _db.PointTransactions.Add(new PointTransaction
            {
                UserId = user.UserId,
                TransactionType = "redeem",
                PointsAmount = -req.PaymentAmount,
                TransactionNote = $"Purchased {req.PlanName} subscription"
            });
        }

        await _db.SaveChangesAsync();

        var created = await _db.PremiumSubscriptions
            .Include(s => s.User)
            .FirstAsync(s => s.SubscriptionId == subscription.SubscriptionId);

        return (true, null, ToResponse(created));
    }

    // ── Cancel subscription ───────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)>
        CancelAsync(int subscriptionId, int userId)
    {
        var sub = await _db.PremiumSubscriptions.FindAsync(subscriptionId);
        if (sub is null) return (false, "Subscription not found.");
        if (sub.UserId != userId) return (false, "Forbidden.");
        if (sub.SubscriptionStatus != "active") return (false, "Subscription is not active.");

        sub.SubscriptionStatus = "cancelled";

        // Downgrade user back to free
        var user = await _db.Users.FindAsync(userId);
        if (user is not null)
        {
            user.AccountType = "free";
            user.UpdatedAt   = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return (true, null);
    }
}
