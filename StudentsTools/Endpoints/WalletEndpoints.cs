using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;
using System.Security.Claims;

namespace StudentsTools.API.Endpoints;

public static class WalletEndpoints
{
    public static void MapWalletEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/wallet").RequireAuthorization();

        // Get Wallet Dashboard
        group.MapGet("/", async (AppDbContext db, ClaimsPrincipal user) =>
        {
            var userIdStr = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var u = await db.Users.FindAsync(userId);
            if (u == null) return Results.NotFound();

            var totalEarned = await db.CashTransactions
                .Where(t => t.UserId == userId && t.Type == "earned")
                .SumAsync(t => t.Amount);

            var totalWithdrawn = await db.WithdrawalRequests
                .Where(w => w.UserId == userId && (w.Status == "processed" || w.Status == "pending"))
                .SumAsync(w => w.Amount);

            var history = await db.CashTransactions
                .Where(t => t.UserId == userId)
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => new { t.TransactionId, t.Amount, t.Type, t.CreatedAt })
                .ToListAsync();

            return Results.Ok(new
            {
                CashBalance = u.CashBalance,
                PointsBalance = u.PointsBalance,
                TotalEarned = totalEarned,
                TotalWithdrawn = totalWithdrawn,
                History = history
            });
        });

        // Request Withdrawal
        group.MapPost("/withdraw", async (AppDbContext db, ClaimsPrincipal user, [FromBody] WithdrawalDto dto) =>
        {
            var userIdStr = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var u = await db.Users.FindAsync(userId);
            if (u == null) return Results.NotFound();

            if (dto.Amount < 50) return Results.BadRequest(new { error = "Minimum withdrawal is 50 EGP." });
            if (dto.Amount > 5000) return Results.BadRequest(new { error = "Maximum withdrawal is 5000 EGP per day." });
            if (u.CashBalance < dto.Amount) return Results.BadRequest(new { error = "Insufficient cash balance." });

            var activeDisputes = await db.Disputes
                .Include(d => d.SwapRequest)
                .Where(d => d.Status == "open" && (d.SwapRequest.RequesterUserId == userId || d.SwapRequest.Tool.OwnerUserId == userId))
                .AnyAsync();

            if (activeDisputes) return Results.BadRequest(new { error = "Cannot withdraw funds while you have active disputes." });

            // Dummy password check
            if (string.IsNullOrEmpty(dto.Password)) return Results.BadRequest(new { error = "Password required for withdrawal." });

            // Deduct cash immediately
            u.CashBalance -= dto.Amount;

            var req = new WithdrawalRequest
            {
                UserId = userId,
                Amount = dto.Amount,
                Method = dto.Method,
                AccountDetails = dto.AccountDetails,
                Status = "pending"
            };

            db.WithdrawalRequests.Add(req);
            await db.SaveChangesAsync();

            // Log Transaction
            db.CashTransactions.Add(new CashTransaction
            {
                UserId = userId,
                Amount = -dto.Amount,
                Type = "withdrawn",
                ReferenceId = req.WithdrawalId
            });

            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Withdrawal request submitted successfully." });
        });

        var adminGroup = app.MapGroup("/api/admin/withdrawals").RequireAuthorization(policy => policy.RequireRole("administrator", "owner"));

        adminGroup.MapGet("/", async (AppDbContext db) =>
        {
            var reqs = await db.WithdrawalRequests
                .Include(w => w.User)
                .OrderBy(w => w.CreatedAt)
                .Select(w => new {
                    w.WithdrawalId,
                    User = new { w.User.FirstName, w.User.LastName, w.User.Email, w.User.AccountType },
                    w.Amount,
                    w.Method,
                    w.AccountDetails,
                    w.Status,
                    w.CreatedAt,
                    w.AdminNotes
                })
                .ToListAsync();

            return Results.Ok(reqs);
        });

        adminGroup.MapPut("/{id}/process", async (AppDbContext db, int id) =>
        {
            var req = await db.WithdrawalRequests.FindAsync(id);
            if (req == null) return Results.NotFound();
            if (req.Status != "pending") return Results.BadRequest("Already processed or rejected.");

            req.Status = "processed";
            req.ProcessedAt = DateTime.UtcNow;

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Processed successfully." });
        });

        adminGroup.MapPut("/{id}/reject", async (AppDbContext db, int id, [FromBody] RejectWithdrawalDto dto) =>
        {
            var req = await db.WithdrawalRequests.FindAsync(id);
            if (req == null) return Results.NotFound();
            if (req.Status != "pending") return Results.BadRequest("Already processed or rejected.");

            req.Status = "rejected";
            req.AdminNotes = dto.Reason;
            req.ProcessedAt = DateTime.UtcNow;

            // Refund cash
            var u = await db.Users.FindAsync(req.UserId);
            if (u != null)
            {
                u.CashBalance += req.Amount;
                db.CashTransactions.Add(new CashTransaction
                {
                    UserId = u.UserId,
                    Amount = req.Amount,
                    Type = "refunded",
                    ReferenceId = req.WithdrawalId
                });
            }

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Rejected and refunded." });
        });
    }
}

public class WithdrawalDto
{
    public decimal Amount { get; set; }
    public string Method { get; set; } = string.Empty;
    public string AccountDetails { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RejectWithdrawalDto
{
    public string Reason { get; set; } = string.Empty;
}
