using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;

namespace StudentsTools.API.Services;

public record AnalyticsDashboardResponse(
    int TotalSwapsCompleted,
    int SwapsThisMonth,
    decimal TotalCommissionPoints,
    decimal TotalCommissionEgp,
    int TotalUsers,
    int NewUsersThisMonth,
    double ComplaintResolutionRate, // Percentage
    int SponsoredClicks,
    List<CategoryStat> TopCategories,
    List<UniversityStat> TopUniversities,
    List<RegistrationTrend> RegistrationTrends
);

public record CategoryStat(string CategoryName, int RequestCount);
public record UniversityStat(string UniversityName, int ActiveUsers);
public record RegistrationTrend(string Month, int Count);

public class AnalyticsService
{
    private readonly AppDbContext _db;
    public AnalyticsService(AppDbContext db) => _db = db;

    public async Task<AnalyticsDashboardResponse> GetDashboardDataAsync()
    {
        var now = DateTime.UtcNow;
        var startOfMonth = new DateTime(now.Year, now.Month, 1);

        var allSwaps = await _db.SwapRequests.Where(s => s.RequestStatus == "completed").ToListAsync();
        var totalSwaps = allSwaps.Count;
        var swapsThisMonth = allSwaps.Count(s => s.RespondedAt >= startOfMonth);

        var commissionPoints = await _db.PointTransactions
            .Where(t => t.TransactionType == "commission")
            .SumAsync(t => Math.Abs(t.PointsAmount));
        var commissionEgp = commissionPoints * 0.10m;

        var totalUsers = await _db.Users.CountAsync();
        var newUsersThisMonth = await _db.Users.CountAsync(u => u.CreatedAt >= startOfMonth);

        var allDisputes = await _db.Disputes.ToListAsync();
        var resolvedDisputes = allDisputes.Count(d => d.Status != "pending");
        var resolutionRate = allDisputes.Count > 0 ? (double)resolvedDisputes / allDisputes.Count * 100 : 100;

        var sponsoredClicks = await _db.FeaturedListings.SumAsync(f => f.ClickCount);

        var topCategoriesRaw = await _db.SwapRequests
            .Include(s => s.Tool).ThenInclude(t => t.Category)
            .GroupBy(s => s.Tool!.Category!.CategoryName)
            .Select(g => new { CategoryName = g.Key, RequestCount = g.Count() })
            .OrderByDescending(x => x.RequestCount)
            .Take(5)
            .ToListAsync();

        var topCategories = topCategoriesRaw.Select(x => new CategoryStat(x.CategoryName, x.RequestCount)).ToList();

        var topUniversitiesRaw = await _db.Users
            .Include(u => u.University)
            .Where(u => u.IsActive)
            .GroupBy(u => u.University!.UniversityName)
            .Select(g => new { UniversityName = g.Key, ActiveUsers = g.Count() })
            .OrderByDescending(x => x.ActiveUsers)
            .Take(5)
            .ToListAsync();
            
        var topUniversities = topUniversitiesRaw.Select(x => new UniversityStat(x.UniversityName, x.ActiveUsers)).ToList();

        var sixMonthsAgo = now.AddMonths(-5);
        var trends = await _db.Users
            .Where(u => u.CreatedAt >= new DateTime(sixMonthsAgo.Year, sixMonthsAgo.Month, 1))
            .GroupBy(u => new { u.CreatedAt.Year, u.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var registrationTrends = trends
            .Select(t => new RegistrationTrend(new DateTime(t.Year, t.Month, 1).ToString("MMM yyyy"), t.Count))
            .OrderBy(x => DateTime.ParseExact(x.Month, "MMM yyyy", null))
            .ToList();

        return new AnalyticsDashboardResponse(
            totalSwaps,
            swapsThisMonth,
            commissionPoints,
            commissionEgp,
            totalUsers,
            newUsersThisMonth,
            Math.Round(resolutionRate, 1),
            sponsoredClicks,
            topCategories,
            topUniversities,
            registrationTrends
        );
    }
}
