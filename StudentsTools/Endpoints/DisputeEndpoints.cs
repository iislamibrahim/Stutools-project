using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class DisputeEndpoints
{
    public static void MapDisputeEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/disputes")
                       .WithTags("Disputes")
                       .WithOpenApi();

        // POST /api/disputes
        group.MapPost("", async (HttpContext ctx, FileComplaintRequest req, DisputeService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.ReportIssueAsync(req.RequestId, userId, req.Reason, req.EvidenceImageUrl);
            return success ? Results.Ok(new { message = "Dispute reported successfully." })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Report an issue with a swap request")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // GET /api/disputes/admin
        group.MapGet("/admin", async (HttpContext ctx, DisputeService service) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.User)) return Results.Forbid();
            var disputes = await service.GetAllPendingAsync();
            return Results.Ok(disputes);
        })
        .RequireAuthorization()
        .WithSummary("Get all pending disputes (Admin only)")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status403Forbidden);

        // PUT /api/disputes/{id}/resolve
        group.MapPut("/{id:int}/resolve", async (int id, HttpContext ctx, ResolveComplaintRequest req, DisputeService service) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.User)) return Results.Forbid();
            var (success, error) = await service.ResolveDisputeAsync(id, req);
            return success ? Results.Ok(new { message = "Dispute resolved." })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Resolve a dispute (Admin only)")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);
    }
}
