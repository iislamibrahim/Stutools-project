using StudentsTools.API.DTOs.Auth;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/auth")
                       .WithTags("Auth")
                       .WithOpenApi();

        // ── POST /api/auth/send-registration-otp ──────────────────────────
        group.MapPost("/send-registration-otp", async (SendRegistrationOtpRequest req, AuthService service) =>
        {
            if (string.IsNullOrWhiteSpace(req.Email))
                return Results.BadRequest(new { error = "Email is required." });

            var (success, error) = await service.SendRegistrationOtpAsync(req.Email);

            return success
                ? Results.Ok(new { message = "OTP sent successfully." })
                : Results.BadRequest(new { error });
        })
        .WithSummary("Send an OTP to verify email before registration");

        // ── POST /api/auth/register ───────────────────────────────────────
        group.MapPost("/register", async (RegisterRequest req, AuthService service) =>
        {
            // Basic validation
            if (string.IsNullOrWhiteSpace(req.Email))
                return Results.BadRequest(new { error = "Email is required." });

            if (string.IsNullOrWhiteSpace(req.Password) || req.Password.Length < 6)
                return Results.BadRequest(new { error = "Password must be at least 6 characters." });

            if (string.IsNullOrWhiteSpace(req.FirstName) || string.IsNullOrWhiteSpace(req.LastName))
                return Results.BadRequest(new { error = "First and last name are required." });

            // Removed unconditional NationalId validation as it's handled in AuthService

            var (success, error, data) = await service.RegisterAsync(req);

            return success
                ? Results.Created($"/api/users/{data!.UserId}", data)
                : Results.Conflict(new { error });
        })
        .WithSummary("Register a new student account")
        .Produces<RegisterResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest)
        .Produces(StatusCodes.Status409Conflict);

        // ── POST /api/auth/login ─────────────────────────────────────────
        group.MapPost("/login", async (LoginRequest req, AuthService service) =>
        {
            if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
                return Results.BadRequest(new { error = "Email and password are required." });

            var (success, error, data) = await service.LoginAsync(req);

            return success
                ? Results.Ok(data)
                : Results.Unauthorized();
        })
        .WithSummary("Login and receive a JWT token")
        .Produces<LoginResponse>(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest)
        .Produces(StatusCodes.Status401Unauthorized);
        // ── POST /api/auth/forgot-password ───────────────────────────────
        group.MapPost("/forgot-password", async (ForgotPasswordRequest req, AuthService service) =>
        {
            if (string.IsNullOrWhiteSpace(req.Email))
                return Results.BadRequest(new { error = "Email is required." });

            var result = await service.ForgotPasswordAsync(req.Email);
            
            if (result == null)
                return Results.BadRequest(new { error = "Email not found in our records" });
            
            return Results.Ok(new { message = "Password reset link has been sent." });
        })
        .WithSummary("Request a password reset link");

        // ── GET /api/auth/verify-token ───────────────────────────────────
        group.MapGet("/verify-token", async (string token, AuthService service) =>
        {
            if (string.IsNullOrWhiteSpace(token))
                return Results.BadRequest(new { error = "Token is required." });

            var isValid = await service.VerifyResetTokenAsync(token);
            if (!isValid)
                return Results.BadRequest(new { error = "Invalid or expired token." });

            return Results.Ok(new { message = "Token is valid." });
        })
        .WithSummary("Verify a password reset token");

        // ── POST /api/auth/reset-password ────────────────────────────────
        group.MapPost("/reset-password", async (ResetPasswordRequest req, AuthService service) =>
        {
            if (string.IsNullOrWhiteSpace(req.Token) || string.IsNullOrWhiteSpace(req.NewPassword))
                return Results.BadRequest(new { error = "Token and new password are required." });

            try
            {
                await service.ResetPasswordAsync(req.Token, req.NewPassword);
                return Results.Ok(new { message = "Password reset successfully." });
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .WithSummary("Reset password using a token");
    }
}

public record ForgotPasswordRequest(string Email);
public record ResetPasswordRequest(string Token, string NewPassword);
