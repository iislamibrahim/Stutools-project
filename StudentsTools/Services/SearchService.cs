using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;

namespace StudentsTools.API.Services;

public class SearchService
{
    private readonly AppDbContext _db;
    public SearchService(AppDbContext db) => _db = db;

    public async Task<PagedResult<ToolResponse>> SearchToolsAsync(
        string? keyword,
        int? categoryId,
        string? condition,
        string? status,
        decimal? minPoints,
        decimal? maxPoints,
        decimal? minCash,
        decimal? maxCash,
        int? universityId,
        string sortBy,   // "newest" | "points_asc" | "points_desc" | "rating" | "distance"
        int page,
        int pageSize,
        double? lat = null,
        double? lng = null,
        double? radiusKm = null)
    {
        var query = _db.Tools
            .Include(t => t.Owner)
            .Include(t => t.Category)
            .AsQueryable();

        // ── Keyword filter ────────────────────────────────────────────────────
        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var kw = keyword.Trim().ToLower();
            query = query.Where(t =>
                t.Title.ToLower().Contains(kw) ||
                (t.Description != null && t.Description.ToLower().Contains(kw)) ||
                t.Category!.CategoryName.ToLower().Contains(kw) ||
                (t.LocationText != null && t.LocationText.ToLower().Contains(kw)));
        }

        // ── Filters ───────────────────────────────────────────────────────────
        if (categoryId.HasValue)
            query = query.Where(t => t.CategoryId == categoryId.Value);

        if (!string.IsNullOrWhiteSpace(condition))
            query = query.Where(t => t.ItemCondition == condition);

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(t => t.AvailabilityStatus == status);
        else
            // Default: only show available/free tools in search
            query = query.Where(t =>
                t.AvailabilityStatus == "available" ||
                t.AvailabilityStatus == "free_item");

        if (minPoints.HasValue) query = query.Where(t => t.PointValue >= minPoints.Value);
        if (maxPoints.HasValue) query = query.Where(t => t.PointValue <= maxPoints.Value);
        if (minCash.HasValue)   query = query.Where(t => t.CashPrice >= minCash.Value);
        if (maxCash.HasValue)   query = query.Where(t => t.CashPrice <= maxCash.Value);

        if (universityId.HasValue)
            query = query.Where(t => t.Owner!.UniversityId == universityId.Value);

        // ── Sort ──────────────────────────────────────────────────────────────
        query = sortBy switch
        {
            "points_asc"  => query.OrderByDescending(t => t.Owner!.AccountType == "premium").ThenBy(t => t.PointValue),
            "points_desc" => query.OrderByDescending(t => t.Owner!.AccountType == "premium").ThenByDescending(t => t.PointValue),
            "rating"      => query.OrderByDescending(t => t.Owner!.AccountType == "premium").ThenByDescending(t => t.Owner!.RatingAverage),
            _             => query.OrderByDescending(t => t.Owner!.AccountType == "premium").ThenByDescending(t => t.CreatedAt)   // "newest" default
        };

        var total = await query.CountAsync();
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new ToolResponse(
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
                t.University != null ? t.University.UniversityName : null,
                t.FacultyName,
                t.ConditionNotes,
                t.LocationLat,
                t.LocationLng,
                t.LocationAddress,
                t.CreatedAt,
                null,
                t.AdditionalImages,
                false))
            .ToListAsync();

        if (lat.HasValue && lng.HasValue)
        {
            var updatedItems = new List<ToolResponse>();
            foreach (var item in items)
            {
                if (item.LocationLat.HasValue && item.LocationLng.HasValue)
                {
                    updatedItems.Add(item with { Distance = CalculateHaversine(lat.Value, lng.Value, item.LocationLat.Value, item.LocationLng.Value) });
                }
                else
                {
                    updatedItems.Add(item);
                }
            }
            items = updatedItems;
            
            if (radiusKm.HasValue)
            {
                items = items.Where(i => i.Distance <= radiusKm.Value).ToList();
                total = items.Count; // Adjust total
            }

            if (sortBy == "distance")
            {
                items = items.OrderBy(i => i.Distance ?? double.MaxValue).ToList();
            }
        }

        return new PagedResult<ToolResponse>(items, total, page, pageSize);
    }

    private static double CalculateHaversine(double lat1, double lon1, double lat2, double lon2)
    {
        var r = 6371; // km
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLon = (lon2 - lon1) * Math.PI / 180;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(lat1 * Math.PI / 180) * Math.Cos(lat2 * Math.PI / 180) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return r * c;
    }
}
