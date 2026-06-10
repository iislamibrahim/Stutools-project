using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Helpers;
using StudentsTools.API.Services;

namespace StudentsTools.API.Endpoints;

public static class AdminPaymentManagementEndpoints
{
    public static void MapAdminPaymentManagementEndpoints(this RouteGroupBuilder group)
    {
        // GET /api/admin/payments/transactions
        group.MapGet("/payments/transactions", async (AppDbContext db) =>
        {
            var txs = await db.CashTransactions
                .Include(c => c.User)
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new {
                    c.TransactionId,
                    c.UserId,
                    UserName = $"{c.User.FirstName} {c.User.LastName}",
                    c.Amount,
                    c.Type,
                    c.ReferenceId,
                    c.CreatedAt
                })
                .ToListAsync();
            return Results.Ok(txs);
        });

        // PUT /api/admin/payments/{id}/refund
        group.MapPut("/payments/{id:int}/refund", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminRefundReq>();
            if (req == null || string.IsNullOrWhiteSpace(req.Reason)) return Results.BadRequest();

            var tx = await db.CashTransactions.Include(c => c.User).FirstOrDefaultAsync(c => c.TransactionId == id);
            if (tx == null) return Results.NotFound();

            if (tx.Type == "refunded") return Results.BadRequest(new { error = "Already refunded." });

            // To refund, we negate the transaction amount and add a new transaction
            var refundAmount = tx.Amount > 0 ? -tx.Amount : Math.Abs(tx.Amount);

            tx.User.CashBalance += refundAmount;
            
            db.CashTransactions.Add(new Models.CashTransaction
            {
                UserId = tx.UserId,
                Amount = refundAmount,
                Type = "refunded",
                ReferenceId = tx.TransactionId,
                CreatedAt = DateTime.UtcNow
            });

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "refund_payment", id.ToString(), $"Refunded tx #{id}. Reason: {req.Reason}");

            return Results.Ok(new { message = "Transaction refunded." });
        });

        // PUT /api/admin/users/{id}/freeze-wallet
        group.MapPut("/users/{id:int}/freeze-wallet", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminFreezeReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            user.IsWalletFrozen = req.IsFrozen;
            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "freeze_wallet", id.ToString(), $"Wallet freeze status set to {req.IsFrozen}");

            return Results.Ok(new { message = $"Wallet freeze status updated to {req.IsFrozen}." });
        });

        // PUT /api/admin/users/{id}/wallet-balance
        group.MapPut("/users/{id:int}/wallet-balance", async (int id, HttpContext ctx, AppDbContext db, AdminLogService logService) =>
        {
            var req = await ctx.Request.ReadFromJsonAsync<AdminWalletBalanceReq>();
            if (req == null) return Results.BadRequest();

            var user = await db.Users.FindAsync(id);
            if (user == null) return Results.NotFound();

            var diff = req.NewBalance - user.CashBalance;
            user.CashBalance = req.NewBalance;

            if (diff != 0)
            {
                db.CashTransactions.Add(new Models.CashTransaction
                {
                    UserId = id,
                    Amount = diff,
                    Type = diff > 0 ? "admin_credit" : "admin_debit",
                    CreatedAt = DateTime.UtcNow
                });
            }

            await db.SaveChangesAsync();

            var adminId = ClaimsHelper.GetUserId(ctx.User);
            await logService.LogActionAsync(adminId, "update_wallet_balance", id.ToString(), $"Wallet balance set to {req.NewBalance}");

            return Results.Ok(new { message = "Wallet balance updated." });
        });
    }
}

class AdminRefundReq { public string Reason { get; set; } = string.Empty; }
class AdminFreezeReq { public bool IsFrozen { get; set; } }
class AdminWalletBalanceReq { public decimal NewBalance { get; set; } }
