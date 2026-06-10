using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class PaymentService
{
    private readonly AppDbContext _db;

    public PaymentService(AppDbContext db)
    {
        _db = db;
    }

    // Release Escrow (called when swap is completed by both parties)
    public async Task<(bool Success, string? Error)> ReleaseEscrowAsync(int paymentId)
    {
        var payment = await _db.Payments
            .Include(p => p.SwapRequest)
            .ThenInclude(s => s!.Tool)
            .FirstOrDefaultAsync(p => p.PaymentId == paymentId);

        if (payment == null) return (false, "Payment not found.");
        if (payment.Status == "escrow_released") return (false, "Payment already released.");
        if (payment.Status != "escrow_held" && payment.Status != "succeeded") return (false, "Payment is not in escrow.");

        var sellerId = payment.SwapRequest!.Tool!.OwnerUserId;
        var seller = await _db.Users.FindAsync(sellerId);
        
        if (seller != null)
        {
            var baseAmount = payment.Amount / (1 + (seller.AccountType == "premium" ? 0.01m : 0.025m));
            var transferAmount = Math.Round(baseAmount, 2);
            
            // Mock Transfer - Just add to CashBalance
            seller.CashBalance += transferAmount;
            _db.CashTransactions.Add(new CashTransaction
            {
                UserId = sellerId,
                Amount = transferAmount,
                Type = "earned",
                ReferenceId = payment.PaymentId
            });
        }

        payment.Status = "escrow_released";
        await _db.SaveChangesAsync();
        return (true, null);
    }
}
