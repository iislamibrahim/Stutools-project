using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

// ══════════════════════════════════════════════════════════════════════════════
// FEATURED LISTINGS
// ══════════════════════════════════════════════════════════════════════════════
public static class FeaturedListingEndpoints
{
    public static void MapFeaturedListingEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/featured")
                       .WithTags("Featured Listings")
                       .WithOpenApi();

        // GET /api/featured  — all active featured tools (public)
        group.MapGet("/", async (FeaturedListingService service) =>
            Results.Ok(await service.GetActiveAsync()))
        .WithSummary("Get all currently active featured tool listings")
        .Produces<List<FeaturedListingResponse>>();

        // GET /api/featured/my  — my featured listings
        group.MapGet("/my", async (HttpContext ctx, FeaturedListingService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            return Results.Ok(await service.GetByUserAsync(userId));
        })
        .RequireAuthorization()
        .WithSummary("Get my featured listings")
        .Produces<List<FeaturedListingResponse>>();

        // POST /api/featured
        group.MapPost("/", async (HttpContext ctx, CreateFeaturedListingRequest req, FeaturedListingService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.CreateAsync(userId, req);
            return success
                ? Results.Created($"/api/featured/{data!.FeaturedId}", data)
                : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Create a featured listing for a tool (premium users only)")
        .Produces<FeaturedListingResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // DELETE /api/featured/{id}
        group.MapDelete("/{id:int}", async (int id, HttpContext ctx, FeaturedListingService service) =>
        {
            var userId  = ClaimsHelper.GetUserId(ctx.User);
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error) = await service.DeleteAsync(id, userId, isAdmin);
            return success ? Results.NoContent()
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.NotFound(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Delete a featured listing")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status404NotFound);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// PREMIUM SUBSCRIPTIONS
// ══════════════════════════════════════════════════════════════════════════════
public static class PremiumSubscriptionEndpoints
{
    public static void MapPremiumSubscriptionEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/subscriptions")
                       .WithTags("Premium Subscriptions")
                       .RequireAuthorization()
                       .WithOpenApi();

        // GET /api/subscriptions/active
        group.MapGet("/active", async (HttpContext ctx, PremiumSubscriptionService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var sub    = await service.GetActiveForUserAsync(userId);
            return sub is null
                ? Results.NotFound(new { message = "No active subscription found." })
                : Results.Ok(sub);
        })
        .WithSummary("Get my current active subscription")
        .Produces<SubscriptionResponse>()
        .Produces(StatusCodes.Status404NotFound);

        // GET /api/subscriptions/history
        group.MapGet("/history", async (HttpContext ctx, PremiumSubscriptionService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            return Results.Ok(await service.GetHistoryAsync(userId));
        })
        .WithSummary("Get my full subscription history")
        .Produces<List<SubscriptionResponse>>();

        // POST /api/subscriptions
        group.MapPost("/", async (HttpContext ctx, CreateSubscriptionRequest req, PremiumSubscriptionService service) =>
        {
            if (string.IsNullOrWhiteSpace(req.PlanName))
                return Results.BadRequest(new { error = "Plan name is required." });

            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.SubscribeAsync(userId, req);
            return success
                ? Results.Created("/api/subscriptions/active", data)
                : Results.BadRequest(new { error });
        })
        .WithSummary("Subscribe to a premium plan")
        .Produces<SubscriptionResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/subscriptions/{id}/cancel
        group.MapPut("/{id:int}/cancel", async (int id, HttpContext ctx, PremiumSubscriptionService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error) = await service.CancelAsync(id, userId);
            return success
                ? Results.Ok(new { message = "Subscription cancelled. Account downgraded to free." })
                : Results.BadRequest(new { error });
        })
        .WithSummary("Cancel an active subscription")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);
    }
}
