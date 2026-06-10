using StudentsTools.API.DTOs;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class SearchEndpoints
{
    public static void MapSearchEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/search")
                       .WithTags("Search")
                       .WithOpenApi();

        // GET /api/search/tools?keyword=multimeter&categoryId=1&condition=good
        //     &status=available&minPoints=10&maxPoints=200
        //     &minCash=50&maxCash=500&universityId=1
        //     &sortBy=newest&page=1&pageSize=10
        group.MapGet("/tools", async (
            SearchService service,
            string? keyword     = null,
            int?    categoryId  = null,
            string? condition   = null,
            string? status      = null,
            decimal? minPoints  = null,
            decimal? maxPoints  = null,
            decimal? minCash    = null,
            decimal? maxCash    = null,
            int?    universityId = null,
            string  sortBy      = "newest",
            int     page        = 1,
            int     pageSize    = 10,
            double? lat         = null,
            double? lng         = null,
            double? radiusKm    = null) =>
        {
            if (page < 1)     page     = 1;
            if (pageSize < 1) pageSize = 10;
            if (pageSize > 50) pageSize = 50;   // cap to prevent abuse

            var result = await service.SearchToolsAsync(
                keyword, categoryId, condition, status,
                minPoints, maxPoints, minCash, maxCash,
                universityId, sortBy, page, pageSize, lat, lng, radiusKm);

            return Results.Ok(result);
        })
        .WithSummary("Search tools by keyword and filters")
        .Produces<PagedResult<ToolResponse>>();
    }
}
