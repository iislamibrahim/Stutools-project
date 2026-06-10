const fs = require('fs');

let code = fs.readFileSync('C:\\\\Users\\\\Islam\\\\Downloads\\\\tools_data.js', 'utf8');
code = code.replace(/export const/g, 'const').replace(/export function/g, 'function');
code += '\r\nmodule.exports = { ALL_TOOLS, CATEGORIES };';
fs.writeFileSync('C:\\\\Users\\\\Islam\\\\Desktop\\\\StudentsTools_API\\\\scratch\\\\temp_tools_data.cjs', code);
const { ALL_TOOLS, CATEGORIES } = require('./temp_tools_data.cjs');

let cs = `using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Models;

namespace StudentsTools.API.Data;

public static class AppDbContextSeedExtensions
{
    public static void SeedCompleteData(this ModelBuilder modelBuilder)
    {
        var adminHash = "$2a$11$D.ySvKovXuByW.vM1Gjscu6F8QMqjlaHFKPDnQfmcfug2EXqSI0li"; 
        var userHash = "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK";  
        var dt = new DateTime(2023, 5, 1, 0, 0, 0, DateTimeKind.Utc);

        modelBuilder.Entity<User>().HasData(
            new User {
                UserId = 100, FirstName = "Platform", LastName = "Admin", Email = "admin@stutools.com",
                PasswordHash = adminHash, NationalId = "00000000000000", UniversityId = 1, Role = "administrator",
                AccountType = "premium", PointsBalance = 0, IsActive = true, IsVerified = true, VerificationStatus = "verified",
                CreatedAt = dt
            }
        );

        modelBuilder.Entity<University>().HasData(
            new University { UniversityId = 1, UniversityName = "Ain Shams University", City = "Cairo" },
            new University { UniversityId = 2, UniversityName = "Cairo University", City = "Giza" },
            new University { UniversityId = 3, UniversityName = "Helwan University", City = "Cairo" }
        );

        modelBuilder.Entity<Category>().HasData(
            new Category { CategoryId = 1, CategoryName = "Engineering", Description = "Tools used by engineering students" },
            new Category { CategoryId = 2, CategoryName = "Applied Arts", Description = "Drawing and design materials" },
            new Category { CategoryId = 3, CategoryName = "Medicine & Pharmacy", Description = "Medical tools and kits" },
            new Category { CategoryId = 4, CategoryName = "Architecture", Description = "Architecture tools" },
            new Category { CategoryId = 5, CategoryName = "Science & Lab", Description = "Science tools" },
            new Category { CategoryId = 6, CategoryName = "IT & Computing", Description = "IT tools" }
        );

        var users = new List<User>();
        for (int i = 1; i <= 5; i++)
        {
            users.Add(new User {
                UserId = i, FirstName = "Student", LastName = i.ToString(), Email = $"student{i}@uni.edu.eg",
                UniversityId = (i % 3) + 1, Role = "student", UserType = "student", PointsBalance = 500, AccountType = "free",
                IsVerified = true, VerificationStatus = "verified", VerificationBadge = "VerifiedStudent",
                IdVerificationImageUrl = $"https://i.pravatar.cc/150?u={i}", PasswordHash = userHash, NationalId = $"2900101000{i:D4}",
                IsActive = true, CreatedAt = dt
            });
        }
        modelBuilder.Entity<User>().HasData(users);

        var tools = new List<Tool>();
`;

function escapeStr(s) {
    if (!s) return 'null';
    return '@"' + s.replace(/"/g, '""') + '"';
}

ALL_TOOLS.forEach(t => {
    cs += `
        tools.Add(new Tool {
            ToolId = ${t.id},
            OwnerUserId = ${(t.id % 5) + 1},
            CategoryId = ${t.CategoryId},
            Title = ${escapeStr(t.Title)},
            Description = ${escapeStr(t.Description)},
            Quantity = ${t.Quantity || 1},
            ItemCondition = ${escapeStr(t.ItemCondition)},
            ConditionNotes = ${escapeStr(t.ConditionNotes)},
            UniversityId = ${t.UniversityId || 1},
            FacultyName = ${escapeStr(t.FacultyName)},
            LocationText = ${escapeStr(t.LocationText)},
            LocationLat = ${t.LocationLat || 'null'},
            LocationLng = ${t.LocationLng || 'null'},
            AcceptsPoints = ${(t.AcceptsPoints ? 'true' : 'false')},
            PointValue = ${t.PointValue || 0},
            AcceptsCash = ${(t.AcceptsCash ? 'true' : 'false')},
            CashPrice = ${t.CashPrice || 'null'},
            AcceptsItemSwap = ${(t.AcceptsItemSwap ? 'true' : 'false')},
            SwapFor = ${escapeStr(t.SwapFor)},
            AcceptsCard = ${(t.AcceptsCard ? 'true' : 'false')},
            AvailabilityStatus = ${t.IsFree ? '"free_item"' : '"available"'},
            ApprovalStatus = "approved",
            ImageUrl = ${escapeStr(t.ImageUrl)},
            CreatedAt = dt
        });`;
});

cs += `
        modelBuilder.Entity<Tool>().HasData(tools);

        var featured = new List<FeaturedListing>();
        int fId = 1;
`;

const featuredIds = [1, 2, 3, 8, 9, 10, 14, 15, 16, 20, 21, 22, 25, 26, 27, 31, 32, 33];
featuredIds.forEach(id => {
    cs += `
        featured.Add(new FeaturedListing {
            FeaturedId = fId++,
            ToolId = ${id},
            UserId = ${(id % 5) + 1},
            StartDate = DateOnly.FromDateTime(dt),
            EndDate = DateOnly.FromDateTime(dt.AddMonths(40)),
            ClickCount = 0,
            CreatedAt = dt
        });`;
});

cs += `
        modelBuilder.Entity<FeaturedListing>().HasData(featured);
    }
}
`;

fs.writeFileSync('C:\\\\Users\\\\Islam\\\\Desktop\\\\StudentsTools_API\\\\StudentsTools\\\\Data\\\\AppDbContextSeedExtensions.cs', cs);
console.log("Successfully generated C# seed script.");
