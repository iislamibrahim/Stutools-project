using System.Text.RegularExpressions;

namespace StudentsTools.API.Helpers;

public static class ValidationHelper
{
    private static readonly string[] ValidConditions  = { "new", "like_new", "good", "fair", "used" };
    private static readonly string[] ValidStatuses    = { "available", "reserved", "swapped", "inactive", "free_item" };
    private static readonly string[] ValidRoles       = { "student", "administrator", "owner" };
    private static readonly string[] ValidSortOptions = { "newest", "points_asc", "points_desc", "rating" };

    // ── Email ─────────────────────────────────────────────────────────────────
    public static bool IsValidEmail(string email)
        => !string.IsNullOrWhiteSpace(email) &&
           Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$");

    // ── Password ──────────────────────────────────────────────────────────────
    public static (bool Valid, string? Error) ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
            return (false, "Password is required.");
        if (password.Length < 6)
            return (false, "Password must be at least 6 characters.");
        return (true, null);
    }

    // ── Tool condition / status ───────────────────────────────────────────────
    public static bool IsValidCondition(string condition)
        => ValidConditions.Contains(condition);

    public static bool IsValidStatus(string status)
        => ValidStatuses.Contains(status);

    // ── Sort option ───────────────────────────────────────────────────────────
    public static string SanitizeSortBy(string? sortBy)
        => ValidSortOptions.Contains(sortBy) ? sortBy! : "newest";

    // ── Pagination ────────────────────────────────────────────────────────────
    public static (int Page, int PageSize) SanitizePagination(int page, int pageSize)
        => (Math.Max(1, page), Math.Clamp(pageSize, 1, 50));

    // ── Date range ────────────────────────────────────────────────────────────
    public static bool IsValidDateRange(DateOnly start, DateOnly end)
        => end >= start;

    public static bool IsValidDateTimeRange(DateTime start, DateTime end)
        => end > start;

    // ── National ID (Egyptian format: 14 digits) ──────────────────────────────
    public static bool IsValidNationalId(string id)
        => !string.IsNullOrWhiteSpace(id) && Regex.IsMatch(id, @"^\d{14}$");

    // ── Phone number ──────────────────────────────────────────────────────────
    public static bool IsValidEgyptianPhone(string? phone)
        => string.IsNullOrWhiteSpace(phone) ||
           Regex.IsMatch(phone, @"^01[0125]\d{8}$");

    // ── Build a validation error response ─────────────────────────────────────
    public static IResult ValidationError(string message)
        => Results.BadRequest(new { error = message });
}
