using Microsoft.AspNetCore.Mvc;
using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminSupportEndpoints
{
    public static void MapAdminSupportEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/admin/support/tickets")
                       .WithTags("Admin Support")
                       .RequireAuthorization()
                       .WithOpenApi();

        // Middleware to enforce Admin role
        group.AddEndpointFilter(async (ctx, next) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.HttpContext.User)) return Results.Forbid();
            return await next(ctx);
        });

        // GET /api/admin/support/tickets
        group.MapGet("/", async (SupportService service) =>
        {
            return Results.Ok(await service.GetAllTicketsAsync());
        })
        .WithSummary("Get all support tickets (admin)");

        // PUT /api/admin/support/tickets/{id}/reply
        group.MapPut("/{id:int}/reply", async (int id, [FromBody] ReplySupportTicketRequest req, SupportService service) =>
        {
            var (success, error) = await service.ReplyToTicketAsync(id, req.ReplyMessage);
            return success ? Results.Ok(new { message = "Reply sent successfully." }) : Results.BadRequest(new { error });
        })
        .WithSummary("Reply to a support ticket (admin)");

        // PUT /api/admin/support/tickets/{id}/status
        group.MapPut("/{id:int}/status", async (int id, [FromBody] UpdateTicketStatusRequest req, SupportService service) =>
        {
            var (success, error) = await service.UpdateStatusAsync(id, req.Status);
            return success ? Results.Ok(new { message = "Status updated successfully." }) : Results.BadRequest(new { error });
        })
        .WithSummary("Update a support ticket status (admin)");
    }
}
