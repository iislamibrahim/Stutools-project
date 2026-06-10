using StudentsTools.API.DTOs;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class ToolEndpoints
{
    public static void MapToolEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/tools")
                       .WithTags("Tools")
                       .WithOpenApi();

        // GET /api/tools?page=1&pageSize=10&categoryId=1&status=available&condition=good&locationText=cairo
        group.MapGet("/", async (
            HttpContext ctx,
            ToolService service,
            int page = 1, int pageSize = 10,
            int? categoryId = null, string? status = null,
            string? condition = null, int? universityId = null, string? locationText = null,
            double? lat = null, double? lng = null, double? radiusKm = null) =>
        {
            var userId = ctx.User.Identity?.IsAuthenticated == true ? ClaimsHelper.GetUserId(ctx.User) : (int?)null;
            var isAdmin = ctx.User.Identity?.IsAuthenticated == true && ClaimsHelper.IsAdmin(ctx.User);

            var result = await service.GetAllAsync(page, pageSize, categoryId, status, condition, universityId, locationText, lat, lng, radiusKm, isAdmin, userId);
            return Results.Ok(result);
        })
        .WithSummary("List all tools with optional filters")
        .Produces<PagedResult<ToolResponse>>();

        // GET /api/tools/{id}
        group.MapGet("/{id:int}", async (int id, ToolService service) =>
        {
            var tool = await service.GetByIdAsync(id);
            return tool is null ? Results.NotFound(new { error = "Tool not found." }) : Results.Ok(tool);
        })
        .WithSummary("Get a tool by ID")
        .Produces<ToolResponse>()
        .Produces(StatusCodes.Status404NotFound);

        // GET /api/tools/{id}/alternatives
        group.MapGet("/{id:int}/alternatives", async (int id, ToolService service) =>
        {
            var alts = await service.GetAlternativesAsync(id);
            return Results.Ok(alts);
        })
        .WithSummary("Get intelligent alternative tool suggestions")
        .Produces<List<ToolResponse>>();

        // GET /api/tools/my  — tools owned by the logged-in user
        group.MapGet("/my", async (HttpContext ctx, ToolService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var tools  = await service.GetByOwnerAsync(userId);
            return Results.Ok(tools);
        })
        .RequireAuthorization()
        .WithSummary("Get tools owned by the current user")
        .Produces<List<ToolResponse>>();

        // GET /api/tools/user/{userId}
        group.MapGet("/user/{userId:int}", async (int userId, ToolService service) =>
            Results.Ok(await service.GetByOwnerAsync(userId)))
        .WithSummary("Get tools by a specific user")
        .Produces<List<ToolResponse>>();

        // GET /api/tools/recommended
        group.MapGet("/recommended", async (HttpContext ctx, ToolService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var tools = await service.GetSmartRecommendationsAsync(userId);
            return Results.Ok(tools);
        })
        .RequireAuthorization()
        .WithSummary("Get AI smart matching recommendations for the current user")
        .Produces<List<ToolResponse>>();

        // POST /api/tools/sponsor/click/{toolId}
        group.MapPost("/sponsor/click/{toolId:int}", async (int toolId, FeaturedListingService service) =>
        {
            var (success, error) = await service.TrackClickAsync(toolId);
            return success ? Results.Ok() : Results.BadRequest(new { error });
        })
        .WithSummary("Track a click on a sponsored listing")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status400BadRequest);

        // POST /api/tools
        group.MapPost("/", async (HttpContext ctx, CreateToolRequest req, ToolService service) =>
        {
            var userId = ClaimsHelper.GetUserId(ctx.User);
            var (success, error, data) = await service.CreateAsync(userId, req);
            return success
                ? Results.Created($"/api/tools/{data!.ToolId}", data)
                : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Create a new tool listing")
        .Produces<ToolResponse>(StatusCodes.Status201Created)
        .Produces(StatusCodes.Status400BadRequest);

        // PUT /api/tools/{id}
        group.MapPut("/{id:int}", async (int id, HttpContext ctx, UpdateToolRequest req, ToolService service) =>
        {
            var userId  = ClaimsHelper.GetUserId(ctx.User);
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error, data) = await service.UpdateAsync(id, userId, isAdmin, req);
            return success ? Results.Ok(data)
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.NotFound(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Update a tool listing")
        .Produces<ToolResponse>()
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status404NotFound);

        // DELETE /api/tools/{id}
        group.MapDelete("/{id:int}", async (int id, HttpContext ctx, ToolService service) =>
        {
            var userId  = ClaimsHelper.GetUserId(ctx.User);
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error) = await service.DeleteAsync(id, userId, isAdmin);
            return success ? Results.NoContent()
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.NotFound(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Delete a tool listing")
        .Produces(StatusCodes.Status204NoContent)
        .Produces(StatusCodes.Status403Forbidden)
        .Produces(StatusCodes.Status404NotFound);

        // PUT /api/tools/{id}/approve
        group.MapPut("/{id:int}/approve", async (int id, HttpContext ctx, ToolService service) =>
        {
            var isAdmin = ClaimsHelper.IsAdmin(ctx.User);
            var (success, error) = await service.ApproveAsync(id, isAdmin);
            return success ? Results.Ok(new { message = "Tool approved." })
                           : error == "Forbidden." ? Results.Forbid()
                           : Results.BadRequest(new { error });
        })
        .RequireAuthorization()
        .WithSummary("Approve a tool listing (Admin only)")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status403Forbidden);

        // POST /api/tools/ai/generate-description
        group.MapPost("/ai/generate-description", async (AiDescriptionRequest req) =>
        {
            await Task.Delay(1500); // Simulate AI thinking time
            var conditionText = req.Condition?.Replace("_", " ") ?? "used";
            var titleStr = req.Title?.ToLowerInvariant() ?? "tool";

            string featureDetails = "It includes all standard components and is verified to be in perfect working order. Ready for immediate use in any academic setting.";
            string usageDetails = "Ideal for university assignments, practical exams, and general coursework.";
            string conditionDetails = conditionText.Contains("new") ? "It has barely been used, maintaining its original pristine quality and showing absolutely no signs of wear." : "It has been tested thoroughly, maintained properly, and performs exactly as a new one would.";
            string proTip = "Clean it regularly to ensure longevity.";
            string toolCategory = "Academic Supply";

            if (titleStr.Contains("calculator") || titleStr.Contains("casio") || titleStr.Contains("scientific"))
            {
                toolCategory = "Electronics & Computation";
                featureDetails = "Features advanced computational functions, a high-resolution LCD display, multi-replay functionality, and comes with a durable slide-on protective hard cover.";
                usageDetails = "An absolute essential for complex calculations in Engineering, Physics, and Advanced Mathematics exams. Approved for most standard university tests.";
                proTip = "Keep it stored in its hard case when placed in your backpack to prevent screen damage or accidental button presses.";
            }
            else if (titleStr.Contains("stethoscope") || titleStr.Contains("littmann") || titleStr.Contains("medical"))
            {
                toolCategory = "Medical Equipment";
                featureDetails = "Offers outstanding acoustic sensitivity, a versatile dual-sided chestpiece (tunable diaphragm), and highly durable next-generation tubing that resists skin oils and alcohol.";
                usageDetails = "Perfect for medical and nursing students during clinical rotations, physical assessments, and daily ward duties.";
                proTip = "Clean the eartips and chestpiece with a 70% isopropyl alcohol wipe after each patient use to maintain hygiene.";
            }
            else if (titleStr.Contains("coat") || titleStr.Contains("scrub") || titleStr.Contains("lab"))
            {
                toolCategory = "Medical & Lab Apparel";
                featureDetails = "Made from high-quality, breathable, and stain-resistant fabric. Tailored for professional appearance while ensuring absolute comfort during long hours in the lab or hospital.";
                usageDetails = "Mandatory for all practical chemistry/biology lab sessions and clinical duties. Features deep pockets to hold essential tools and notes.";
                proTip = "Wash separately in cold water to maintain the pristine white color and prevent any chemical stains from setting.";
            }
            else if (titleStr.Contains("drafting") || titleStr.Contains("t-square") || titleStr.Contains("board") || titleStr.Contains("architecture"))
            {
                toolCategory = "Architecture & Design Tools";
                featureDetails = "Built with ultra-precision edges, shatter-resistant acrylic, and sturdy base materials to guarantee perfectly straight lines and highly accurate millimeter measurements.";
                usageDetails = "A must-have requirement for Architecture, Fine Arts, and Engineering drafting courses. Ideal for blueprints, schematics, and structural sketches.";
                proTip = "Store flat or hang vertically to prevent warping of the straight edges over time.";
            }
            else if (titleStr.Contains("dental") || titleStr.Contains("forceps") || titleStr.Contains("kit") || titleStr.Contains("teeth"))
            {
                toolCategory = "Dentistry Instruments";
                featureDetails = "Constructed from premium surgical-grade stainless steel. Corrosion-resistant and fully autoclavable for complete sterilization.";
                usageDetails = "Required for dental students in pre-clinical labs and phantom head practice. Ensures a precise grip and excellent tactile feedback.";
                proTip = "Always dry completely after washing before placing into the autoclave pouch to prevent water spots and rust over the long term.";
            }
            else if (titleStr.Contains("color") || titleStr.Contains("paint") || titleStr.Contains("canvas") || titleStr.Contains("brush"))
            {
                toolCategory = "Fine Arts Materials";
                featureDetails = "High pigment concentration ensures vibrant, long-lasting results. The set is carefully maintained, with no dried-out elements or frayed brush tips.";
                usageDetails = "Perfect for applied arts projects, canvas painting, and design assignments. Delivers professional-grade blending and texture.";
                proTip = "Always clean brushes with appropriate solvent or warm soapy water immediately after use to maintain bristle shape.";
            }

            var desc = $@"✨ **Premium {req.Title}** ✨

I am offering a high-quality **{req.Title}** classified under the **{toolCategory}** category. This item is currently in **{conditionText.ToUpper()}** condition. {conditionDetails}

🔹 **Key Features:**
• {featureDetails}

🎯 **Best Used For:**
• {usageDetails}

💡 **Student Pro-Tip:**
• {proTip}

This is a fantastic opportunity to secure a reliable piece of equipment at a highly student-friendly price, bypassing the high costs of retail stores. It is ready to be used immediately for your courses without any extra setup. 

Feel free to send me a message if you have any questions, need more pictures, or want to negotiate a swap!";

            return Results.Ok(new { description = desc });
        })
        .WithSummary("Generate an AI description based on title and condition");

        // POST /api/tools/ai/estimate-price
        group.MapPost("/ai/estimate-price", async (AiPriceRequest req) =>
        {
            await Task.Delay(1200); // Simulate AI thinking time
            decimal basePoints = req.CategoryId switch
            {
                1 => 200, // Engineering
                3 or 4 => 300, // Medical/Dentistry
                8 => 150, // CS
                9 => 100, // Textbooks
                _ => 100
            };
            
            decimal multiplier = req.Condition switch
            {
                "new" => 1.5m,
                "like_new" => 1.2m,
                "good" => 1.0m,
                "fair" => 0.8m,
                "used" => 0.6m,
                _ => 1.0m
            };

            var points = Math.Round(basePoints * multiplier);
            var cash = Math.Round(points * 1.5m); // Roughly 1.5 EGP per point
            return Results.Ok(new { points, cashPrice = cash });
        })
        .WithSummary("Estimate optimal points and cash price based on category and condition");
    }
}
