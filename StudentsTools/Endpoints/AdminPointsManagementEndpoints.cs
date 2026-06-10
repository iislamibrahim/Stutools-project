using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminPointsManagementEndpoints
{
    public static void MapAdminPointsManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/points/transactions
        group.MapGet("/points/transactions", async (AppDbContext db) =>
        {
            var txs = await db.PointTransactions
                .Include(p => p.User)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new {
                    p.TransactionId,
                    p.UserId,
                    UserName = $"{p.User.FirstName} {p.User.LastName}",
                    p.PointsAmount,
                    p.TransactionType,
                    p.TransactionNote,
                    p.CreatedAt
                })
                .ToListAsync();

            return Results.Ok(txs);
        });
    }
}
