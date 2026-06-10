using Microsoft.AspNetCore.Mvc;
using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class SupportEndpoints
{
    public static void MapSupportEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/support")
                       .WithTags("Support")
                       .WithOpenApi();

        // POST /api/support/tickets
        group.MapPost("/tickets", async (HttpContext ctx, [FromBody] CreateSupportTicketRequest req, SupportService service) =>
        {
            int? userId = null;
            if (ctx.User.Identity?.IsAuthenticated == true)
            {
                try { userId = ClaimsHelper.GetUserId(ctx.User); } catch { }
            }

            var (success, error, data) = await service.CreateTicketAsync(userId, req);

            return success ? Results.Ok(data) : Results.BadRequest(new { error });
        })
        .WithSummary("Submit a new support ticket")
        .Produces<SupportTicketResponse>()
        .Produces(StatusCodes.Status400BadRequest);
    }
}
