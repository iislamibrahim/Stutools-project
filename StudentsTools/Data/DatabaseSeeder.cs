using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;
using StudentsTools.API.Helpers;

namespace StudentsTools.API.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // Seeding is now handled by EF Core HasData in AppDbContext.cs
        await Task.CompletedTask;
    }
}
