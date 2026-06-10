using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class ToolService
{
    private readonly AppDbContext _db;
    public ToolService(AppDbContext db) => _db = db;

    // ── Map entity → DTO ──────────────────────────────────────────────────────
    public static ToolResponse ToResponse(Tool t) => new(
        t.ToolId,
        t.OwnerUserId,
        $"{t.Owner!.FirstName} {t.Owner.LastName}",
        t.Owner.Email,
        t.Owner.PhoneNumber,
        t.Owner.AccountType,
        t.Owner.VerificationBadge,
        t.Owner.VerificationStatus,
        t.CategoryId,
        t.Category!.CategoryName,
        t.Title,
        t.Description,
        t.ItemCondition,
        t.PointValue,
        t.CashPrice,
        t.AvailabilityStatus,
        t.ImageUrl,
        t.LocationText,
        t.AcceptsPoints,
        t.AcceptsCash,
        t.AcceptsItemSwap,
        t.AcceptsCard,
        t.SwapFor,
        t.Quantity,
        t.AvailableUntil,
        t.UniversityId,
        t.University?.UniversityName,
        t.FacultyName,
        t.ConditionNotes,
        t.LocationLat,
        t.LocationLng,
        t.LocationAddress,
        t.CreatedAt,
        null,
        t.AdditionalImages,
        t.FeaturedListings.Any(f => f.EndDate >= DateOnly.FromDateTime(DateTime.UtcNow))
    );

    private IQueryable<Tool> WithIncludes()
        => _db.Tools.Include(t => t.Owner).Include(t => t.Category).Include(t => t.University).Include(t => t.FeaturedListings);

    // ── Get all (with optional filters) ──────────────────────────────────────
    public async Task<PagedResult<ToolResponse>> GetAllAsync(
        int page, int pageSize,
        int? categoryId, string? status, string? condition, int? universityId, string? locationText,
        double? lat = null, double? lng = null, double? radiusKm = null,
        bool isAdmin = false, int? currentUserId = null)
    {
        var query = WithIncludes().AsQueryable();

        if (!isAdmin)
        {
            query = query.Where(t => t.ApprovalStatus == "approved");
        }

        if (categoryId.HasValue)    query = query.Where(t => t.CategoryId == categoryId);
        if (!string.IsNullOrEmpty(status))    query = query.Where(t => t.AvailabilityStatus == status);
        if (!string.IsNullOrEmpty(condition)) query = query.Where(t => t.ItemCondition == condition);
        if (universityId.HasValue)  query = query.Where(t => t.Owner!.UniversityId == universityId);
        if (!string.IsNullOrEmpty(locationText)) query = query.Where(t => t.LocationText != null && t.LocationText.Contains(locationText));

        if (lat.HasValue && lng.HasValue)
        {
            var radius = radiusKm ?? 10.0;
            double latDelta = radius / 111.0;
            double lngDelta = radius / (111.0 * Math.Cos(lat.Value * Math.PI / 180.0));
            
            var minLat = lat.Value - latDelta;
            var maxLat = lat.Value + latDelta;
            var minLng = lng.Value - lngDelta;
            var maxLng = lng.Value + lngDelta;
            
            query = query.Where(t => t.LocationLat >= minLat && t.LocationLat <= maxLat && 
                                     t.LocationLng >= minLng && t.LocationLng <= maxLng);
        }

        var total = await query.CountAsync();
        
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var items = await query
            .OrderByDescending(t => _db.FeaturedListings.Any(f => f.ToolId == t.ToolId && f.EndDate >= today))
            .ThenByDescending(t => t.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => ToResponse(t))
            .ToListAsync();

        return new PagedResult<ToolResponse>(items, total, page, pageSize);
    }

    // ── Get by id ─────────────────────────────────────────────────────────────
    public async Task<ToolResponse?> GetByIdAsync(int id)
    {
        var tool = await WithIncludes().FirstOrDefaultAsync(t => t.ToolId == id);
        return tool is null ? null : ToResponse(tool);
    }

    // ── Get by owner ──────────────────────────────────────────────────────────
    public async Task<List<ToolResponse>> GetByOwnerAsync(int ownerUserId)
        => await WithIncludes()
            .Where(t => t.OwnerUserId == ownerUserId)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => ToResponse(t))
            .ToListAsync();

    // ── AI Smart Matching (Recommendations) ──────────────────────────────────
    public async Task<List<ToolResponse>> GetSmartRecommendationsAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return new List<ToolResponse>();

        // Find categories the user has shown interest in (via previous swap requests)
        var interestedCategoryIds = await _db.SwapRequests
            .Where(s => s.RequesterUserId == userId)
            .Select(s => s.Tool!.CategoryId)
            .Distinct()
            .ToListAsync();

        var query = WithIncludes()
            .Where(t => t.ApprovalStatus == "approved" && t.AvailabilityStatus == "available" && t.OwnerUserId != userId);

        if (interestedCategoryIds.Any())
        {
            // Prioritize interested categories, but fallback to general ones
            query = query.Where(t => interestedCategoryIds.Contains(t.CategoryId));
        }

        // Prioritize premium users' tools
        var recommendations = await query
            .OrderByDescending(t => t.Owner!.AccountType == "premium")
            .ThenByDescending(t => t.Owner!.RatingAverage) // highly rated owner
            .ThenByDescending(t => t.CreatedAt)
            .Take(6)
            .Select(t => ToResponse(t))
            .ToListAsync();

        // If not enough, backfill with premium tools
        if (recommendations.Count < 6)
        {
            var existingIds = recommendations.Select(r => r.ToolId).ToList();
            var backfill = await WithIncludes()
                .Where(t => t.ApprovalStatus == "approved" && t.AvailabilityStatus == "available" && t.OwnerUserId != userId && !existingIds.Contains(t.ToolId))
                .OrderByDescending(t => t.Owner!.AccountType == "premium")
                .Take(6 - recommendations.Count)
                .Select(t => ToResponse(t))
                .ToListAsync();

            recommendations.AddRange(backfill);
        }

        return recommendations;
    }
    // ── Intelligent Alternatives ─────────────────────────────────────────────
    public async Task<List<ToolResponse>> GetAlternativesAsync(int toolId)
    {
        var target = await _db.Tools.Include(t => t.Owner).FirstOrDefaultAsync(t => t.ToolId == toolId);
        if (target == null) return new List<ToolResponse>();

        var candidates = await WithIncludes()
            .Where(t => t.ApprovalStatus == "approved" && 
                        t.AvailabilityStatus == "available" && 
                        t.ToolId != toolId &&
                        t.CategoryId == target.CategoryId)
            .ToListAsync();

        var scored = candidates.Select(t => {
            int score = 0;
            if (t.UniversityId == target.UniversityId) score += 20;
            if (t.FacultyName == target.FacultyName) score += 20;
            if (t.ItemCondition == target.ItemCondition) score += 15;
            
            if (t.CashPrice.HasValue && target.CashPrice.HasValue && target.CashPrice > 0) {
                var diff = Math.Abs(t.CashPrice.Value - target.CashPrice.Value);
                if ((diff / target.CashPrice.Value) <= 0.20m) score += 15;
            }

            if (t.AcceptsItemSwap == target.AcceptsItemSwap && target.AcceptsItemSwap) score += 10;
            if (t.AcceptsPoints == target.AcceptsPoints && target.AcceptsPoints) score += 10;
            
            if (t.Owner?.AccountType == "premium") score += 15;

            return new { Tool = t, Score = score };
        });

        return scored
            .OrderByDescending(x => x.Score)
            .ThenByDescending(x => x.Tool.CreatedAt)
            .Take(4)
            .Select(x => ToResponse(x.Tool))
            .ToList();
    }
    // ── Create ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, ToolResponse? Data)>
        CreateAsync(int ownerUserId, CreateToolRequest req)
    {
        if (!await _db.Categories.AnyAsync(c => c.CategoryId == req.CategoryId))
            return (false, "Category not found.", null);

        var validConditions = new[] { "new", "like_new", "good", "fair", "used" };
        if (!validConditions.Contains(req.ItemCondition))
            return (false, $"Invalid condition. Must be one of: {string.Join(", ", validConditions)}", null);

        var validStatuses = new[] { "available", "reserved", "swapped", "inactive", "free_item" };
        if (!validStatuses.Contains(req.AvailabilityStatus))
            return (false, $"Invalid status. Must be one of: {string.Join(", ", validStatuses)}", null);

        if (string.IsNullOrWhiteSpace(req.Description))
            return (false, "Description is required.", null);

        if (string.IsNullOrWhiteSpace(req.ImageUrl))
            return (false, "Image is required.", null);

        if (!req.UniversityId.HasValue || req.UniversityId.Value <= 0)
            return (false, "University is required.", null);

        if (string.IsNullOrWhiteSpace(req.FacultyName))
            return (false, "Faculty name is required.", null);

        if (req.AvailabilityStatus != "free_item")
        {
            if (req.PointValue <= 0)
                return (false, "Point value must be greater than zero.", null);

            if (!req.CashPrice.HasValue || req.CashPrice.Value <= 0)
                return (false, "Cash price must be greater than zero.", null);
        }

        var owner = await _db.Users.FindAsync(ownerUserId);
        if (owner == null)
            return (false, "Owner not found.", null);

        if (owner.VerificationStatus != "verified")
            return (false, "ID verification is required before uploading tools.", null);

        var tool = new Tool
        {
            OwnerUserId        = ownerUserId,
            CategoryId         = req.CategoryId,
            Title              = req.Title.Trim(),
            Description        = req.Description?.Trim(),
            ItemCondition      = req.ItemCondition,
            PointValue         = req.PointValue,
            CashPrice          = req.CashPrice,
            AvailabilityStatus = req.AvailabilityStatus,
            ImageUrl           = req.ImageUrl,
            LocationText       = req.LocationText?.Trim(),
            AcceptsPoints      = req.AcceptsPoints,
            AcceptsCash        = req.AcceptsCash,
            AcceptsItemSwap    = req.AcceptsItemSwap,
            AcceptsCard        = req.AcceptsCard,
            SwapFor            = req.SwapFor?.Trim(),
            Quantity           = req.Quantity,
            AvailableUntil     = req.AvailableUntil,
            UniversityId       = req.UniversityId,
            FacultyName        = req.FacultyName?.Trim(),
            ConditionNotes     = req.ConditionNotes?.Trim(),
            LocationLat        = req.LocationLat,
            LocationLng        = req.LocationLng,
            LocationAddress    = req.LocationAddress?.Trim(),
            AdditionalImages   = req.AdditionalImages ?? new List<string>(),
            ApprovalStatus     = owner.IsTrustedSeller ? "approved" : "pending"
        };

        _db.Tools.Add(tool);
        await _db.SaveChangesAsync();

        // Reload with includes for response
        var created = await WithIncludes().FirstAsync(t => t.ToolId == tool.ToolId);
        return (true, null, ToResponse(created));
    }

    // ── Update ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, ToolResponse? Data)>
        UpdateAsync(int toolId, int requestingUserId, bool isAdmin, UpdateToolRequest req)
    {
        var tool = await WithIncludes().FirstOrDefaultAsync(t => t.ToolId == toolId);
        if (tool is null) return (false, "Tool not found.", null);
        if (tool.OwnerUserId != requestingUserId && !isAdmin)
            return (false, "Forbidden.", null);

        if (req.Title        is not null) tool.Title              = req.Title.Trim();
        if (req.Description  is not null) tool.Description        = req.Description.Trim();
        if (req.ItemCondition is not null) tool.ItemCondition     = req.ItemCondition;
        if (req.PointValue   is not null) tool.PointValue         = req.PointValue.Value;
        if (req.CashPrice    is not null) tool.CashPrice          = req.CashPrice;
        if (req.AvailabilityStatus is not null) tool.AvailabilityStatus = req.AvailabilityStatus;
        if (req.ImageUrl     is not null) tool.ImageUrl           = req.ImageUrl;
        if (req.LocationText is not null) tool.LocationText       = req.LocationText.Trim();
        if (req.AcceptsPoints is not null) tool.AcceptsPoints     = req.AcceptsPoints.Value;
        if (req.AcceptsCash  is not null) tool.AcceptsCash        = req.AcceptsCash.Value;
        if (req.AcceptsItemSwap is not null) tool.AcceptsItemSwap = req.AcceptsItemSwap.Value;
        if (req.AcceptsCard  is not null) tool.AcceptsCard        = req.AcceptsCard.Value;
        if (req.SwapFor      is not null) tool.SwapFor            = req.SwapFor.Trim();
        if (req.Quantity     is not null) tool.Quantity           = req.Quantity.Value;
        if (req.AvailableUntil is not null) tool.AvailableUntil   = req.AvailableUntil.Value;
        if (req.UniversityId is not null) tool.UniversityId       = req.UniversityId.Value;
        if (req.FacultyName  is not null) tool.FacultyName        = req.FacultyName.Trim();
        if (req.ConditionNotes is not null) tool.ConditionNotes   = req.ConditionNotes.Trim();
        if (req.LocationLat  is not null) tool.LocationLat        = req.LocationLat.Value;
        if (req.LocationLng  is not null) tool.LocationLng        = req.LocationLng.Value;
        if (req.LocationAddress is not null) tool.LocationAddress = req.LocationAddress.Trim();
        if (req.AdditionalImages is not null) tool.AdditionalImages = req.AdditionalImages;

        if (!isAdmin)
        {
            var owner = await _db.Users.FindAsync(tool.OwnerUserId);
            if (owner != null && !owner.IsTrustedSeller)
            {
                bool significantChange = req.Title != null || req.Description != null || req.ImageUrl != null || req.CashPrice != null || req.PointValue != null || req.ItemCondition != null || req.Quantity != null;
                
                if (significantChange && (tool.ApprovalStatus == "approved" || tool.ApprovalStatus == "rejected"))
                {
                    tool.ApprovalStatus = "pending";
                    tool.RejectionReason = null;
                }
            }
        }

        tool.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return (true, null, ToResponse(tool));
    }

    // ── Approve (Admin Only) ──────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> ApproveAsync(int toolId, bool isAdmin)
    {
        if (!isAdmin) return (false, "Forbidden. Only administrators can approve tools.");
        
        var tool = await _db.Tools.FindAsync(toolId);
        if (tool is null) return (false, "Tool not found.");

        tool.ApprovalStatus = "approved"; // Admin approval logic will handle this properly, but for now we might leave it or let admin use PUT
        tool.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)>
        DeleteAsync(int toolId, int requestingUserId, bool isAdmin)
    {
        var tool = await _db.Tools.FindAsync(toolId);
        if (tool is null) return (false, "Tool not found.");
        if (tool.OwnerUserId != requestingUserId && !isAdmin)
            return (false, "Forbidden.");

        // Manual Cascade Delete due to DeleteBehavior.Restrict
        _db.Reservations.RemoveRange(await _db.Reservations.Where(r => r.ToolId == toolId).ToListAsync());

        var swaps = await _db.SwapRequests.Where(s => s.ToolId == toolId).ToListAsync();
        foreach (var swap in swaps)
        {
            _db.Messages.RemoveRange(_db.Messages.Where(m => m.RequestId == swap.RequestId));
            _db.Reviews.RemoveRange(_db.Reviews.Where(r => r.RequestId == swap.RequestId));
            _db.PointTransactions.RemoveRange(_db.PointTransactions.Where(p => p.RequestId == swap.RequestId));
            _db.Disputes.RemoveRange(_db.Disputes.Where(d => d.RequestId == swap.RequestId));
            _db.Payments.RemoveRange(_db.Payments.Where(p => p.SwapRequestId == swap.RequestId));
            _db.PaymentEscrows.RemoveRange(_db.PaymentEscrows.Where(pe => pe.SwapRequestId == swap.RequestId));
        }
        _db.SwapRequests.RemoveRange(swaps);
        _db.FeaturedListings.RemoveRange(_db.FeaturedListings.Where(f => f.ToolId == toolId));
        _db.MatchScoreCaches.RemoveRange(_db.MatchScoreCaches.Where(m => m.ToolId == toolId));

        _db.Tools.Remove(tool);
        await _db.SaveChangesAsync();
        return (true, null);
    }
}
