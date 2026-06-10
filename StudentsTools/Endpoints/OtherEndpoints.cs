using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;
using StudentsTools.API.Data;
using Microsoft.EntityFrameworkCore;

namespace StudentsTools.API.Endpoints;

// ══════════════════════════════════════════════════════════════════════════════
// SWAP REQUESTS
// ══════════════════════════════════════════════════════════════════════════════
public static class SwapRequestEndpoints
{
    public static void MapSwapRequestEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/swap-requests")
                       .WithTags("Swap Requests")
                       .RequireAuthorization()
                       .WithOpenApi();

        // GET /api/swap-requests/incoming  — requests on my tools
        group.MapGet("/incoming", async (HttpContext ctx, SwapRequestService service) =>
            Results.Ok(await service.GetForOwnerAsync(ClaimsHelper.GetUserId(ctx.User))))
        .WithSummary("Get incoming swap requests on my tools")
        .Produces<List<SwapRequestResponse>>();

        // GET /api/swap-requests/outgoing  — requests I made
        group.MapGet("/outgoing", async (HttpContext ctx, SwapRequestService service) =>
            Results.Ok(await service.GetByRequesterAsync(ClaimsHelper.GetUserId(ctx.User))))
        .WithSummary("Get my outgoing swap requests")
        .Produces<List<SwapRequestResponse>>();

        // GET /api/swap-requests/{id}
        group.MapGet("/{id:int}", async (int id, SwapRequestService service) =>
        {
            var req = await service.GetByIdAsync(id);
            return req is null ? Results.NotFound(new { error = "Request not found." }) : Results.Ok(req);
        })
        .WithSummary("Get a specific swap request")
        .Produces<SwapRequestResponse>()
        .Produces(StatusCodes.Status404NotFound);

        // POST /api/swap-requests
        group.MapPost("/", async (HttpContext ctx, CreateSwapRequest req, SwapRequestService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.CreateAsync(userId, req);
            return success
                ? Results.Created($"/api/swap-requests/{data!.RequestId}", data)
                : Results.BadRequest(new { error });
        })
        .WithSummary("Send a swap request for a tool")
        .Produces<SwapRequestResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/swap-requests/{id}/respond
        group.MapPut("/{id:int}/respond", async (int id, HttpContext ctx, SwapRequestService service) =>
        {
            using var reader = new System.IO.StreamReader(ctx.Request.Body);
            var body = await reader.ReadToEndAsync();
            Console.WriteLine($"[DEBUG] Received respond body: '{body}'");
            
            var req = string.IsNullOrWhiteSpace(body) 
                ? new RespondSwapRequest() 
                : System.Text.Json.JsonSerializer.Deserialize<RespondSwapRequest>(body, new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (req == null) req = new RespondSwapRequest();

            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.RespondAsync(id, userId, req);
            return success ? Results.Ok(data)
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.BadRequest(new { error });
        })
        .WithSummary("Accept or decline a swap request (tool owner only)")
        .Produces<SwapRequestResponse>()
        .Produces(StatusCodes.Status400BadRequest)
        .Produces(StatusCodes.Status403Forbidden);

        // PUT /api/swap-requests/{id}/cancel
        group.MapPut("/{id:int}/cancel", async (int id, HttpContext ctx, SwapRequestService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.CancelAsync(id, userId);
            return success ? Results.Ok(new { message = "Request cancelled." })
                           : Results.BadRequest(new { error });
        })
        .WithSummary("Cancel a pending swap request")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/swap-requests/{id}/confirm
        group.MapPut("/{id:int}/confirm", async (int id, HttpContext ctx, SwapRequestService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.ConfirmReceiptAsync(id, userId);
            return success ? Results.Ok(new { message = "Receipt confirmed." })
                           : Results.BadRequest(new { error });
        })
        .WithSummary("Confirm receipt for a swap request (two-step confirmation)")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// RESERVATIONS
// ══════════════════════════════════════════════════════════════════════════════
public static class ReservationEndpoints
{
    public static void MapReservationEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/reservations")
                       .WithTags("Reservations")
                       .RequireAuthorization()
                       .WithOpenApi();

        // POST /api/reservations
        group.MapPost("/", async (HttpContext ctx, ReservationRequestDto req, ReservationService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.CreateReservationAsync(userId, req.ToolId, req.StartDate, req.EndDate, req.Notes);
            return success ? Results.Ok(new { message = "Reservation requested successfully." }) : Results.BadRequest(new { error });
        });

        // PUT /api/reservations/{id}/accept
        group.MapPut("/{id:int}/accept", async (int id, HttpContext ctx, ReservationService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.AcceptReservationAsync(userId, id);
            return success ? Results.Ok(new { message = "Reservation accepted." }) : Results.BadRequest(new { error });
        });

        // PUT /api/reservations/{id}/decline
        group.MapPut("/{id:int}/decline", async (int id, HttpContext ctx, ReservationService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.DeclineReservationAsync(userId, id);
            return success ? Results.Ok(new { message = "Reservation declined." }) : Results.BadRequest(new { error });
        });

        // PUT /api/reservations/{id}/cancel
        group.MapPut("/{id:int}/cancel", async (int id, HttpContext ctx, ReservationService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.CancelReservationAsync(userId, id);
            return success ? Results.Ok(new { message = "Reservation cancelled." }) : Results.BadRequest(new { error });
        });

        // GET /api/reservations/dashboard
        group.MapGet("/dashboard", async (HttpContext ctx, ReservationService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var data = await service.GetMyReservationsAsync(userId);
            return Results.Ok(data);
        });
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// MESSAGES
// ══════════════════════════════════════════════════════════════════════════════
public static class MessageEndpoints
{
    public static void MapMessageEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/messages")
                       .WithTags("Messages")
                       .RequireAuthorization()
                       .WithOpenApi();

        // GET /api/messages/request/{requestId}
        group.MapGet("/request/{requestId:int}", async (int requestId, HttpContext ctx, MessageService service) =>
        {
            var userId   = ClaimsHelper.GetUserId(ctx.User);
            var messages = await service.GetByRequestAsync(requestId, userId);
            return Results.Ok(messages);
        })
        .WithSummary("Get all messages for a swap request")
        .Produces<List<MessageResponse>>();

        // POST /api/messages
        group.MapPost("/", async (HttpContext ctx, SendMessageRequest req, MessageService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.SendAsync(userId, req);
            return success
                ? Results.Created($"/api/messages/request/{req.RequestId}", data)
                : Results.BadRequest(new { error });
        })
        .WithSummary("Send a message within a swap request")
        .Produces<MessageResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/messages/request/{requestId}/read
        group.MapPut("/request/{requestId:int}/read", async (int requestId, HttpContext ctx, MessageService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            await service.MarkReadAsync(requestId, userId);
            return Results.Ok(new { message = "Messages marked as read." });
        })
        .WithSummary("Mark all messages in a request as read")
        .Produces(StatusCodes.Status200OK);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// REVIEWS
// ══════════════════════════════════════════════════════════════════════════════
public static class ReviewEndpoints
{
    public static void MapReviewEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/reviews")
                       .WithTags("Reviews")
                       .WithOpenApi();

        // GET /api/reviews/user/{userId}
        group.MapGet("/user/{userId:int}", async (int userId, ReviewService service) =>
            Results.Ok(await service.GetForUserAsync(userId)))
        .WithSummary("Get all reviews for a user")
        .Produces<List<ReviewResponse>>();

        // POST /api/reviews
        group.MapPost("/", async (HttpContext ctx, CreateReviewRequest req, ReviewService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.CreateAsync(userId, req);
            return success
                ? Results.Created($"/api/reviews/user/{req.ReviewedUserId}", data)
                : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Submit a review after a completed swap")
        .Produces<ReviewResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════════
public static class NotificationEndpoints
{
    public static void MapNotificationEndpoints(this WebApplication app)
    {
        // Get all notifications for logged-in user
        app.MapGet("/api/notifications", async (AppDbContext db, HttpContext http) =>
        {
            var userId = ClaimsHelper.GetUserId(http.User);
            var notifications = await db.Notifications
                .Where(n => n.UserId == userId)
                .OrderByDescending(n => n.CreatedAt)
                .Take(50)
                .Select(n => new {
                    id = n.Id,
                    title = n.Title,
                    message = n.Message,
                    type = n.Type,
                    link = n.Link,
                    isRead = n.IsRead,
                    createdAt = n.CreatedAt
                })
                .ToListAsync();
            return Results.Ok(notifications);
        }).RequireAuthorization();

        // Get unread count only
        app.MapGet("/api/notifications/unread-count", async (AppDbContext db, HttpContext http) =>
        {
            var userId = ClaimsHelper.GetUserId(http.User);
            var count = await db.Notifications
                .CountAsync(n => n.UserId == userId && !n.IsRead);
            return Results.Ok(new { count });
        }).RequireAuthorization();

        // Mark one as read
        app.MapPut("/api/notifications/{id}/read", async (int id, AppDbContext db, HttpContext http) =>
        {
            var userId = ClaimsHelper.GetUserId(http.User);
            var notification = await db.Notifications
                .FirstOrDefaultAsync(n => n.Id == id && n.UserId == userId);
            if (notification == null) return Results.NotFound();
            notification.IsRead = true;
            await db.SaveChangesAsync();
            return Results.Ok();
        }).RequireAuthorization();

        // Mark all as read
        app.MapPut("/api/notifications/read-all", async (AppDbContext db, HttpContext http) =>
        {
            var userId = ClaimsHelper.GetUserId(http.User);
            var unread = await db.Notifications
                .Where(n => n.UserId == userId && !n.IsRead)
                .ToListAsync();
            unread.ForEach(n => n.IsRead = true);
            await db.SaveChangesAsync();
            return Results.Ok();
        }).RequireAuthorization();
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// POINT TRANSACTIONS
// ══════════════════════════════════════════════════════════════════════════════
public static class PointTransactionEndpoints
{
    public static void MapPointTransactionEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/points")
                       .WithTags("Points")
                       .RequireAuthorization()
                       .WithOpenApi();

        // GET /api/points/balance
        group.MapGet("/balance", async (HttpContext ctx, PointTransactionService service) =>
        {
            var userId  = ClaimsHelper.GetUserId(ctx.User);
            var balance = await service.GetBalanceAsync(userId);
            return Results.Ok(new { balance });
        })
        .WithSummary("Get current user's point balance")
        .Produces(StatusCodes.Status200OK);

        // GET /api/points/history
        group.MapGet("/history", async (HttpContext ctx, PointTransactionService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            return Results.Ok(await service.GetForUserAsync(userId));
        })
        .WithSummary("Get current user's point transaction history")
        .Produces<List<PointTransactionResponse>>();
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// UPLOADS
// ══════════════════════════════════════════════════════════════════════════════
public static class UploadEndpoints
{
    public static void MapUploadEndpoints(this WebApplication app)
    {
        app.MapPost("/api/upload", async (IFormFile file, IWebHostEnvironment env) =>
        {
            if (file == null || file.Length == 0)
                return Results.BadRequest(new { error = "No file uploaded." });

            var uploadsFolder = Path.Combine(env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative URL for frontend
            var url = $"/uploads/{uniqueFileName}";
            return Results.Ok(new { url });
        })
        .WithTags("Uploads")
        .WithSummary("Upload an image file")
        .Accepts<IFormFile>("multipart/form-data")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest)
        .DisableAntiforgery();
    }
}
