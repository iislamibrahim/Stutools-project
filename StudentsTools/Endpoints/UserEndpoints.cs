using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class UserEndpoints
{
    public static void MapUserEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/users")
                       .WithTags("Users")
                       .WithOpenApi();

        // GET /api/users/me
        group.MapGet("/me", async (HttpContext ctx, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var user   = await service.GetByIdAsync(userId);
            return user is null ? Results.NotFound() : Results.Ok(user);
        })
        .RequireAuthorization()
        .WithSummary("Get the current user's profile")
        .Produces<UserProfileResponse>();

        // GET /api/users/{id}
        group.MapGet("/{id:int}", async (int id, UserService service) =>
        {
            var user = await service.GetByIdAsync(id);
            return user is null ? Results.NotFound(new { error = "User not found." }) : Results.Ok(user);
        })
        .WithSummary("Get a user's public profile")
        .Produces<UserProfileResponse>()
        .Produces(StatusCodes.Status404NotFound);

        // PUT /api/users/me
        group.MapPut("/me", async (HttpContext ctx, UpdateProfileRequest req, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.UpdateProfileAsync(userId, req);
            return success ? Results.Ok(data) : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Update current user's profile")
        .Produces<UserProfileResponse>()
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/users/me/password
        group.MapPut("/me/password", async (HttpContext ctx, ChangePasswordRequest req, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.ChangePasswordAsync(userId, req);
            return success ? Results.Ok(new { message = "Password updated successfully." })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Change current user's password")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/users/me/location
        group.MapPut("/me/location", async (HttpContext ctx, UpdateLocationRequest req, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.UpdateLocationAsync(userId, req.Lat, req.Lng);
            return success ? Results.Ok(new { message = "Location updated successfully." })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Update current user's location")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // GET /api/users/me/transactions
        group.MapGet("/me/transactions", async (HttpContext ctx, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var transactions = await service.GetPointTransactionsAsync(userId);
            return Results.Ok(transactions);
        })
        .RequireAuthorization()
        .WithSummary("Get current user's point transactions")
        .Produces<List<PointTransactionResponse>>();

        // POST /api/users/me/convert-points
        group.MapPost("/me/convert-points", async (HttpContext ctx, ConvertPointsRequest req, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, cash) = await service.ConvertPointsToCashAsync(userId, req);
            return success ? Results.Ok(new { message = $"Successfully converted points to {cash:0.00} EGP", cashReceived = cash })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Convert points to cash")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // DELETE /api/users/{id}  — admin only
        group.MapDelete("/{id:int}", async (int id, HttpContext ctx, UserService service) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.User)) return Results.Forbid();
            var (success, error) = await service.DeactivateAsync(id);
            return success ? Results.NoContent() : Results.NotFound(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Deactivate a user account (admin only)")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status404NotFound);

        // POST /api/users/me/verify-id
        group.MapPost("/me/verify-id", async (HttpContext ctx, IFormFile file, UserService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            if (file == null || file.Length == 0) return Results.BadRequest(new { error = "No file uploaded." });

            // Ensure Uploads folder exists
            var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "Uploads");
            if (!Directory.Exists(uploadsPath)) Directory.CreateDirectory(uploadsPath);

            var fileName = $"{Guid.NewGuid()}_{file.FileName}";
            var filePath = Path.Combine(uploadsPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var imageUrl = $"/Uploads/{fileName}";
            var (success, error) = await service.UploadIdVerificationAsync(userId, imageUrl);

            return success ? Results.Ok(new { message = "ID Verification uploaded successfully.", imageUrl })
                           : Results.BadRequest(new { error });
        })
        .DisableAntiforgery()
        .RequireAuthorization()
        .WithSummary("Upload University ID for verification")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/users/{id}/verify-status
        group.MapPut("/{id:int}/verify-status", async (int id, HttpContext ctx, VerifyUserRequest req, UserService service) =>
        {
            var adminId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.VerifyUserAsync(adminId, id, req);
            return success ? Results.Ok(new { message = $"User verification status updated to {req.Action}." })
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Approve or reject a user's ID verification (admin only)")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // GET /api/users/admin/pending-verifications
        group.MapGet("/admin/pending-verifications", async (HttpContext ctx, UserService service) =>
        {
            if (!ClaimsHelper.IsAdmin(ctx.User)) return Results.Forbid();
            var users = await service.GetPendingVerificationsAsync();
            return Results.Ok(users);
        })
        .RequireAuthorization()
        .WithSummary("Get users with pending ID verifications (admin only)")
        .Produces<List<UserProfileResponse>>()
        .Produces(StatusCodes.Status403Forbidden);
    }
}
