using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AnalyticsEndpoints
{
    public static void MapAnalyticsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/admin/analytics")
                       .WithTags("Analytics")
                       .WithOpenApi();

        // GET /api/admin/analytics/dashboard
        group.MapGet("/dashboard", async (HttpContext ctx, AnalyticsService service) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.User)) return Results.Forbid();
            var data = await service.GetDashboardDataAsync();
            return Results.Ok(data);
        })
        .RequireAuthorization()
        .WithSummary("Get admin analytics dashboard data")
        .Produces<AnalyticsDashboardResponse>()
        .Produces(StatusCodes.Status403Forbidden);
    }
}
