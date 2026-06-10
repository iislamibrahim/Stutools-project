using System.Security.Claims;

namespace StudentsTools.API.Helpers;

public static class ClaimsHelper
{
    public static int GetUserId(ClaimsPrincipal user)
    {
        var claim = user.FindFirst("userId") ?? user.FindFirst(ClaimTypes.NameIdentifier);
        return int.TryParse(claim?.Value, out var id) ? id : 0;
    }

    public static string GetRole(ClaimsPrincipal user)
        => user.FindFirst("role")?.Value ?? user.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;

    public static bool IsAdmin(ClaimsPrincipal user)
        => GetRole(user) is "administrator" or "owner";
}
