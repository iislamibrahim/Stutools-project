using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;
using System.Security.Claims;

namespace StudentsTools.API.Endpoints;

// PAYMENT SYSTEM NOTE:
// This implementation uses a mock payment system for demonstration purposes.
// In production, this would be replaced with a real payment gateway such as:
// - Stripe (international cards)
// - Paymob (Egyptian market — supports Fawry, Vodafone Cash, card payments)
// The mock system simulates the complete payment flow including:
// escrow holding, dual confirmation release, and refunds.
// All transaction IDs are prefixed with MOCK_ to distinguish from real transactions.

public class MockCreatePaymentDto { public int SwapRequestId { get; set; } }
public class MockConfirmPaymentDto { public int PaymentId { get; set; } }

public static class PaymentEndpoints
{
    public static void MapPaymentEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/payments").RequireAuthorization().WithTags("Payments");

        // Mock create payment
        group.MapPost("/create-intent", async (MockCreatePaymentDto dto, ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var swap = await db.SwapRequests.Include(s => s.Tool).FirstOrDefaultAsync(s => s.RequestId == dto.SwapRequestId);
            if (swap == null) return Results.NotFound("Swap not found.");

            var amount = swap.OfferedCash > 0 ? swap.OfferedCash : swap.Tool!.CashPrice ?? 0;
            if (amount <= 0) return Results.BadRequest(new { error = "This swap does not involve cash." });

            var fee = amount * 0.025m;
            var totalAmount = amount + fee;

            var mockTransactionId = $"MOCK_{DateTime.UtcNow.Ticks}";

            var payment = new Payment {
                SwapRequestId = dto.SwapRequestId,
                UserId = userId,
                Amount = totalAmount,
                Currency = "EGP",
                Type = "swap",
                Status = "requires_action",
                StripePaymentIntentId = mockTransactionId,
                CreatedAt = DateTime.UtcNow
            };
            db.Payments.Add(payment);
            await db.SaveChangesAsync();

            return Results.Ok(new {
                clientSecret = "mock_secret",
                paymentId = payment.PaymentId,
                transactionId = mockTransactionId,
                amount = totalAmount,
                status = "requires_action"
            });
        });

        // POST /api/payments/cash-in-person
        group.MapPost("/cash-in-person", async (MockCreatePaymentDto dto, ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var swap = await db.SwapRequests.FindAsync(dto.SwapRequestId);
            
            if (swap == null || swap.RequesterUserId != userId)
                return Results.BadRequest(new { error = "Invalid swap request." });

            if (swap.RequestStatus != "accepted")
                return Results.BadRequest(new { error = "Swap request is not accepted." });

            var payment = new Payment
            {
                UserId = userId,
                SwapRequestId = dto.SwapRequestId,
                Type = "cash_in_person",
                Amount = swap.OfferedCash,
                Currency = "EGP",
                Status = "escrow_released", // This prevents the system from trying to release it to the digital wallet later
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            db.Payments.Add(payment);
            await db.SaveChangesAsync();

            return Results.Ok(new { success = true });
        })
        .WithSummary("Mark a swap payment as cash in person")
        .WithDescription("Bypasses escrow and allows users to confirm receipt in person.");

        // Mock confirm payment
        group.MapPost("/confirm", async (MockConfirmPaymentDto dto, AppDbContext db) =>
        {
            var payment = await db.Payments.Include(p => p.SwapRequest).FirstOrDefaultAsync(p => p.PaymentId == dto.PaymentId);
            if (payment == null) return Results.NotFound();

            payment.Status = "escrow_held";
            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Payment confirmed" });
        });

        // Mock Premium Subscription
        group.MapPost("/subscriptions/create", async (ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var u = await db.Users.FindAsync(userId);
            if (u == null) return Results.NotFound();

            var mockTransactionId = $"MOCK_SUB_{DateTime.UtcNow.Ticks}";

            var payment = new Payment {
                UserId = userId,
                Type = "premium",
                Amount = 50.0m,
                Currency = "EGP",
                Status = "succeeded",
                StripePaymentIntentId = mockTransactionId,
                CreatedAt = DateTime.UtcNow
            };
            db.Payments.Add(payment);

            u.AccountType = "premium";
            u.PremiumExpiryDate = DateTime.UtcNow.AddMonths(1);
            
            db.Notifications.Add(new Notification {
                UserId = userId,
                Title = "Premium Activated",
                Message = "Welcome to Elite Premium! All features are now unlocked.",
                Type = "premium_activated",
                Link = "/premium",
                CreatedAt = DateTime.UtcNow
            });

            await db.SaveChangesAsync();

            return Results.Ok(new {
                clientSecret = "mock_secret",
                paymentId = payment.PaymentId,
                transactionId = mockTransactionId,
                message = "Premium activated successfully",
                expiryDate = u.PremiumExpiryDate
            });
        });

        // Pay for premium with points
        group.MapPost("/subscriptions/points", async (ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var u = await db.Users.FindAsync(userId);
            if (u == null) return Results.NotFound();

            if (u.AccountType == "premium") return Results.BadRequest(new { error = "Already a premium member." });
            if (u.PointsBalance < 500) return Results.BadRequest(new { error = "Insufficient points." });

            u.PointsBalance -= 500;
            u.AccountType = "premium";
            u.PremiumExpiryDate = DateTime.UtcNow.AddMonths(1);

            db.PointTransactions.Add(new Models.PointTransaction
            {
                UserId = userId,
                TransactionType = "redeem",
                PointsAmount = -500,
                TransactionNote = "Purchased 1 Month Premium Subscription"
            });

            await db.SaveChangesAsync();
            return Results.Ok(new { message = "Successfully upgraded to Premium using points!" });
        });

        group.MapDelete("/subscriptions/cancel", async (ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var u = await db.Users.FindAsync(userId);
            if (u == null) return Results.NotFound();

            u.AccountType = "free";
            u.PremiumExpiryDate = null;
            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Subscription cancelled." });
        });

        // Payment History
        group.MapGet("/history", async (ClaimsPrincipal user, AppDbContext db) =>
        {
            var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var payments = await db.Payments
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new {
                    p.PaymentId,
                    p.Type,
                    p.Amount,
                    p.Currency,
                    p.Status,
                    p.CreatedAt
                })
                .ToListAsync();

            return Results.Ok(payments);
        });
    }
}
