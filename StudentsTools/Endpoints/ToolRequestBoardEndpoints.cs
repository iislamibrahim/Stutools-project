using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class ToolRequestBoardEndpoints
{
    public static void MapToolRequestBoardEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/tool-requests")
                       .WithTags("ToolRequestBoard")
                       .WithOpenApi();

        // GET /api/tool-requests
        group.MapGet("/", async (ToolRequestBoardService service) =>
        {
            var posts = await service.GetAllActiveAsync();
            return Results.Ok(posts);
        })
        .WithSummary("Get all active tool request board posts")
        .Produces<List<ToolRequestBoardPostResponse>>();

        // POST /api/tool-requests
        group.MapPost("/", async (HttpContext ctx, CreateToolRequestBoardPost req, ToolRequestBoardService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.CreateAsync(userId, req);
            return success ? Results.Ok(data) : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Create a new tool request post")
        .Produces<ToolRequestBoardPostResponse>()
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/tool-requests/{id}/status
        group.MapPut("/{id:int}/status", async (int id, HttpContext ctx, string status, ToolRequestBoardService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error) = await service.UpdateStatusAsync(id, userId, status, isAdmin);
            return success ? Results.Ok(new { message = "Status updated successfully." })
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Update the status of a tool request post")
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/tool-requests/{id}/fulfill
        group.MapPut("/{id:int}/fulfill", async (int id, HttpContext ctx, FulfillToolRequest req, ToolRequestBoardService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.FulfillAsync(id, userId, req.ToolId);
            return success ? Results.Ok(new { message = "Request fulfilled successfully." }) : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Offer a tool to fulfill a tool request post");

        // DELETE /api/tool-requests/{id}
        group.MapDelete("/{id:int}", async (int id, HttpContext ctx, ToolRequestBoardService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error) = await service.DeleteAsync(id, userId, isAdmin);
            return success ? Results.NoContent()
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.NotFound(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Delete a tool request post")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status404NotFound);
    }
}
