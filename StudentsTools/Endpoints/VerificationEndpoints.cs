using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using StudentsTools.API.DTOs.Verification;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class VerificationEndpoints
{
    public static void MapVerificationEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/verification")
                       .WithTags("Verifications")
                       .RequireAuthorization()
                       .WithOpenApi();

        group.MapPost("/upload", async (UploadVerificationRequest req, ClaimsPrincipal user, VerificationService service) =>
        {
            var userIdStr = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId))
                return Results.Unauthorized();

            var (success, error, data) = await service.SubmitVerificationAsync(userId, req);
            
            return success ? Results.Ok(data) : Results.BadRequest(new { error });
        })
        .WithSummary("Upload ID documents for verification");
    }
}
