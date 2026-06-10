using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;

namespace StudentsTools.API.Endpoints;

public static class UniversityEndpoints
{
    public static void MapUniversityEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/universities")
                       .WithTags("Universities")
                       .WithOpenApi();

        group.MapGet("/", async (AppDbContext db) =>
        {
            var universities = await db.Universities
                .Select(u => new { u.UniversityId, u.UniversityName, u.City })
                .ToListAsync();
            return Results.Ok(universities);
        })
        .WithSummary("Get all universities");
    }
}
