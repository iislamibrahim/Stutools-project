using System.Globalization;
using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class SwapRequestService
{
    private readonly AppDbContext _db;
    private readonly PaymentService _paymentService;
    private readonly NotificationService _notificationService;
    public SwapRequestService(AppDbContext db, PaymentService paymentService, NotificationService notificationService)
    {
        _db = db;
        _paymentService = paymentService;
        _notificationService = notificationService;
    }

    private static SwapRequestResponse ToResponse(SwapRequest s) => new(
        s.RequestId,
        s.RequesterUserId,
        $"{s.Requester!.FirstName} {s.Requester.LastName}",
        s.ToolId,
        s.Tool!.Title,
        s.Tool.OwnerUserId,
        $"{s.Tool.Owner!.FirstName} {s.Tool.Owner.LastName}",
        s.OfferedPoints,
        s.OfferedCash,
        s.RequestStatus,
        s.RequestMessage,
        s.OfferedItemImageUrl,
        s.OwnerConfirmed,
        s.RequesterConfirmed,
        s.RequestedAt,
        s.RespondedAt,
        s.Payments?.Any(p => p.Status == "escrow_held" || p.Status == "succeeded" || p.Status == "escrow_released") ?? false,
        s.Payments?.OrderByDescending(p => p.CreatedAt).FirstOrDefault()?.Type
    );

    private IQueryable<SwapRequest> WithIncludes()
        => _db.SwapRequests.Include(s => s.Requester).Include(s => s.Tool).ThenInclude(t => t.Owner).Include(s => s.Payments);

    // ── Get requests for a tool owner ─────────────────────────────────────────
    public async Task<List<SwapRequestResponse>> GetForOwnerAsync(int ownerUserId)
        => await WithIncludes()
            .Where(s => s.Tool!.OwnerUserId == ownerUserId)
            .OrderByDescending(s => s.RequestedAt)
            .Select(s => ToResponse(s))
            .ToListAsync();

    // ── Get requests made by a user ───────────────────────────────────────────
    public async Task<List<SwapRequestResponse>> GetByRequesterAsync(int requesterUserId)
        => await WithIncludes()
            .Where(s => s.RequesterUserId == requesterUserId)
            .OrderByDescending(s => s.RequestedAt)
            .Select(s => ToResponse(s))
            .ToListAsync();

    // ── Get by id ─────────────────────────────────────────────────────────────
    public async Task<SwapRequestResponse?> GetByIdAsync(int requestId)
    {
        var s = await WithIncludes().FirstOrDefaultAsync(x => x.RequestId == requestId);
        return s is null ? null : ToResponse(s);
    }

    // ── Create ────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, SwapRequestResponse? Data)>
        CreateAsync(int requesterUserId, CreateSwapRequest req)
    {
        var tool = await _db.Tools.FindAsync(req.ToolId);
        if (tool is null) return (false, "Tool not found.", null);
        if (tool.OwnerUserId == requesterUserId) return (false, "You cannot request your own tool.", null);
        if (tool.AvailabilityStatus != "available" && tool.AvailabilityStatus != "free_item")
            return (false, "Tool is not available for swap.", null);

        // Prevent duplicate pending requests
        var existing = await _db.SwapRequests.AnyAsync(s =>
            s.RequesterUserId == requesterUserId &&
            s.ToolId == req.ToolId &&
            s.RequestStatus == "pending");

        if (existing) return (false, "You already have a pending request for this tool.", null);

        var requester = await _db.Users.FindAsync(requesterUserId);
        if (requester == null) return (false, "Requester not found.", null);

        if (requester.VerificationStatus != "verified") 
            return (false, "You must verify your University ID before you can send swap requests.", null);

        // ESCROW LOGIC: Verify and deduct points upfront
        if (req.OfferedPoints > 0)
        {
            if (requester.PointsBalance < req.OfferedPoints)
                return (false, "You do not have enough points for this request.", null);
            
            requester.PointsBalance -= req.OfferedPoints;
        }

        var swap = new SwapRequest
        {
            RequesterUserId = requesterUserId,
            ToolId          = req.ToolId,
            OfferedPoints   = req.OfferedPoints,
            OfferedCash     = req.OfferedCash,
            RequestMessage  = req.RequestMessage?.Trim(),
            OfferedItemImageUrl = req.OfferedItemImageUrl,
            RequestStatus   = "pending"
        };

        _db.SwapRequests.Add(swap);

        if (req.OfferedPoints > 0)
        {
            _db.PointTransactions.Add(new PointTransaction
            {
                UserId = requesterUserId,
                SwapRequest = swap,
                TransactionType = "withdrawal",
                PointsAmount = -req.OfferedPoints,
                TransactionNote = $"Points held in escrow for tool request: {tool.Title}"
            });
        }
        
        // Add Notification
        await _notificationService.CreateNotificationAsync(
            tool.OwnerUserId,
            "New Swap Request",
            $"{requester.FirstName} wants to swap your {tool.Title}",
            "swap_request",
            $"/swaps/{swap.RequestId}"
        );

        await _notificationService.CreateNotificationAsync(
            requesterUserId,
            "Swap Request Submitted",
            $"Your swap request for '{tool.Title}' has been successfully submitted.",
            "swap_request",
            $"/swaps/{swap.RequestId}"
        );

        await _db.SaveChangesAsync();

        var created = await WithIncludes().FirstAsync(s => s.RequestId == swap.RequestId);
        return (true, null, ToResponse(created));
    }

    // ── Respond (owner accepts or declines) ───────────────────────────────────
    public async Task<(bool Success, string? Error, SwapRequestResponse? Data)>
        RespondAsync(int requestId, int ownerUserId, RespondSwapRequest req)
    {
        var actionLower = req.Action?.ToLower();
        if (actionLower == "accept") actionLower = "accepted";
        if (actionLower == "decline") actionLower = "declined";

        var validActions = new[] { "accepted", "declined" };
        if (string.IsNullOrEmpty(actionLower) || !validActions.Contains(actionLower))
            return (false, "Action must be 'accepted' or 'declined'.", null);

        var swap = await WithIncludes().FirstOrDefaultAsync(s => s.RequestId == requestId);
        if (swap is null) return (false, "Request not found.", null);
        if (swap.Tool!.OwnerUserId != ownerUserId) return (false, "Forbidden.", null);
        if (swap.RequestStatus != "pending") return (false, "Request is no longer pending.", null);

        if (actionLower == "accepted")
        {
            if (swap.Tool.AvailabilityStatus != "available" && swap.Tool.AvailabilityStatus != "free_item")
                return (false, "This tool has already been reserved or swapped.", null);
        }

        swap.RequestStatus = actionLower;
        swap.RespondedAt   = DateTime.UtcNow;

        // ROLLBACK LOGIC: Refund points if declined
        if (actionLower == "declined" && swap.OfferedPoints > 0)
        {
            var requester = await _db.Users.FindAsync(swap.RequesterUserId);
            if (requester != null)
            {
                requester.PointsBalance += swap.OfferedPoints;
                _db.PointTransactions.Add(new PointTransaction
                {
                    UserId = swap.RequesterUserId,
                    RequestId = swap.RequestId,
                    TransactionType = "adjustment",
                    PointsAmount = swap.OfferedPoints,
                    TransactionNote = $"Escrow rollback - request declined for tool: {swap.Tool.Title}"
                });
            }
        }

        // Mark tool as reserved when accepted, and decline other pending requests
        if (actionLower == "accepted")
        {
            var tool = await _db.Tools.FindAsync(swap.ToolId);
            if (tool is not null) tool.AvailabilityStatus = "reserved";

            var otherPendingRequests = await _db.SwapRequests
                .Where(s => s.ToolId == swap.ToolId && s.RequestId != swap.RequestId && s.RequestStatus == "pending")
                .ToListAsync();

            foreach (var otherRequest in otherPendingRequests)
            {
                otherRequest.RequestStatus = "declined";
                otherRequest.RespondedAt = DateTime.UtcNow;

                if (otherRequest.OfferedPoints > 0)
                {
                    var otherRequester = await _db.Users.FindAsync(otherRequest.RequesterUserId);
                    if (otherRequester != null)
                    {
                        otherRequester.PointsBalance += otherRequest.OfferedPoints;
                        _db.PointTransactions.Add(new PointTransaction
                        {
                            UserId = otherRequest.RequesterUserId,
                            RequestId = otherRequest.RequestId,
                            TransactionType = "adjustment",
                            PointsAmount = otherRequest.OfferedPoints,
                            TransactionNote = $"Escrow rollback - request auto-declined for tool: {swap.Tool!.Title}"
                        });
                    }
                }

                await _notificationService.CreateNotificationAsync(
                    otherRequest.RequesterUserId,
                    "Swap Request Declined",
                    $"The owner has accepted another request for '{swap.Tool!.Title}'.",
                    "swap_declined"
                );
            }
        }

        // Add Notification
        if (actionLower == "accepted")
        {
            await _notificationService.CreateNotificationAsync(
                swap.RequesterUserId,
                "Swap Request Accepted",
                $"The owner accepted your swap request for {swap.Tool!.Title}",
                "swap_accepted",
                $"/swaps/{swap.RequestId}"
            );
        }
        else if (actionLower == "declined")
        {
            await _notificationService.CreateNotificationAsync(
                swap.RequesterUserId,
                "Swap Request Declined",
                $"The owner declined your swap request for {swap.Tool!.Title}",
                "swap_declined",
                $"/swaps/{swap.RequestId}"
            );
        }

        await _db.SaveChangesAsync();
        return (true, null, ToResponse(swap));
    }

    // ── Cancel (requester cancels their own pending request) ──────────────────
    public async Task<(bool Success, string? Error)>
        CancelAsync(int requestId, int requesterUserId)
    {
        var swap = await WithIncludes().FirstOrDefaultAsync(s => s.RequestId == requestId);
        if (swap is null) return (false, "Request not found.");
        if (swap.RequesterUserId != requesterUserId) return (false, "Forbidden.");
        if (swap.RequestStatus != "pending") return (false, "Only pending requests can be cancelled.");

        swap.RequestStatus = "cancelled";
        swap.RespondedAt   = DateTime.UtcNow;

        // ROLLBACK LOGIC: Refund points if cancelled
        if (swap.OfferedPoints > 0)
        {
            var requester = await _db.Users.FindAsync(swap.RequesterUserId);
            if (requester != null)
            {
                requester.PointsBalance += swap.OfferedPoints;
                _db.PointTransactions.Add(new PointTransaction
                {
                    UserId = swap.RequesterUserId,
                    RequestId = swap.RequestId,
                    TransactionType = "adjustment",
                    PointsAmount = swap.OfferedPoints,
                    TransactionNote = $"Escrow rollback - request cancelled for tool: {swap.Tool!.Title}"
                });
            }
        }

        await _db.SaveChangesAsync();
        return (true, null);
    }

    // ── Confirm Receipt (two-step confirmation) ───────────────────────────────────
    public async Task<(bool Success, string? Error)>
        ConfirmReceiptAsync(int requestId, int userId)
    {
        var swap = await WithIncludes().FirstOrDefaultAsync(s => s.RequestId == requestId);
        if (swap is null) return (false, "Request not found.");
        if (swap.RequestStatus != "accepted") return (false, "Only accepted requests can be confirmed.");
        
        bool isOwner = swap.Tool!.OwnerUserId == userId;
        bool isRequester = swap.RequesterUserId == userId;

        if (!isOwner && !isRequester) return (false, "Forbidden.");

        if (swap.OfferedCash > 0)
        {
            var hasCompletedPayment = await _db.Payments.AnyAsync(p => 
                p.SwapRequestId == swap.RequestId && 
                (p.Status == "escrow_held" || p.Status == "succeeded" || p.Status == "escrow_released"));

            if (!hasCompletedPayment)
            {
                return (false, "Secure payment has not been completed by the requester.");
            }
        }

        if (isOwner) swap.OwnerConfirmed = true;
        if (isRequester) swap.RequesterConfirmed = true;

        if (!swap.OwnerConfirmed || !swap.RequesterConfirmed)
        {
            await _db.SaveChangesAsync();
            return (true, null); // Wait for the other party
        }

        // --- Both Confirmed, process completion ---
        swap.RequestStatus = "completed";
        swap.RespondedAt = DateTime.UtcNow;

        var tool = await _db.Tools.FindAsync(swap.ToolId);
        if (tool is not null) tool.AvailabilityStatus = "swapped";

        if (swap.OfferedCash > 0)
        {
            var payment = await _db.Payments
                .Where(p => p.SwapRequestId == swap.RequestId && (p.Status == "escrow_held" || p.Status == "succeeded" || p.Status == "escrow_released"))
                .OrderByDescending(p => p.CreatedAt)
                .FirstOrDefaultAsync();

            if (payment != null && payment.Status != "escrow_released")
            {
                var releaseResult = await _paymentService.ReleaseEscrowAsync(payment.PaymentId);
                if (!releaseResult.Success)
                {
                    return (false, $"Failed to release escrow payment: {releaseResult.Error}");
                }
            }
        }

        if (swap.OfferedPoints > 0)
        {
            var owner = await _db.Users.FindAsync(swap.Tool!.OwnerUserId);
            
            if (owner != null)
            {
                var pointsEarned = swap.OfferedPoints;
                if (owner.AccountType == "premium")
                {
                    pointsEarned *= 2;
                }

                decimal commissionRate = 0m;
                int completedSwapsCount = await _db.SwapRequests
                    .CountAsync(s => s.Tool!.OwnerUserId == owner.UserId && s.RequestStatus == "completed");

                if (completedSwapsCount >= 3)
                {
                    commissionRate = owner.AccountType == "premium" ? 0.01m : 0.025m;
                }

                decimal platformFee = pointsEarned * commissionRate;
                decimal pointsToCredit = pointsEarned - platformFee;

                owner.PointsBalance += pointsToCredit;

                _db.PointTransactions.Add(new PointTransaction
                {
                    UserId = owner.UserId,
                    RequestId = swap.RequestId,
                    TransactionType = "earn",
                    PointsAmount = pointsToCredit,
                    TransactionNote = $"Earned from swapping tool: {tool?.Title}" + (owner.AccountType == "premium" ? " (2x Premium Bonus)" : "") + (platformFee > 0 ? $" (-{platformFee} pts Platform Fee)" : "")
                });

                if (platformFee > 0)
                {
                    _db.PointTransactions.Add(new PointTransaction
                    {
                        UserId = owner.UserId,
                        RequestId = swap.RequestId,
                        TransactionType = "adjustment",
                        PointsAmount = -platformFee,
                        TransactionNote = $"Platform Commission ({commissionRate * 100}%) deducted for swapping tool: {tool?.Title}"
                    });
                }
            }
        }

        var realOwner = await _db.Users.FindAsync(swap.Tool!.OwnerUserId);
        var realRequester = await _db.Users.FindAsync(swap.RequesterUserId);
        
        if (realOwner != null)
        {
            int prior = await _db.SwapRequests.CountAsync(s => (s.Tool!.OwnerUserId == realOwner.UserId || s.RequesterUserId == realOwner.UserId) && s.RequestStatus == "completed");
            int total = prior + 1;
            
            int reward = 0;
            string note = "";
            if (total == 1) { reward = 50; note = "Reward: First Swap Completed!"; }
            else if (total > 0 && total % 10 == 0) { reward = 100; note = $"Reward: Completed {total} Swaps!"; }
            
            if (reward > 0)
            {
                realOwner.PointsBalance += reward;
                _db.PointTransactions.Add(new PointTransaction { UserId = realOwner.UserId, RequestId = swap.RequestId, TransactionType = "earn", PointsAmount = reward, TransactionNote = note });
            }

            if (!realOwner.IsTrustedSeller && realOwner.ComplaintsAgainstCount == 0 && total >= 10)
            {
                realOwner.IsTrustedSeller = true;
                await _notificationService.CreateNotificationAsync(realOwner.UserId, "Trusted Seller", "Congratulations! You have completed 10 successful swaps and are now a Trusted Seller. Your new listings will be auto-approved.", "system");
            }
        }
        
        if (realRequester != null)
        {
            int prior = await _db.SwapRequests.CountAsync(s => (s.Tool!.OwnerUserId == realRequester.UserId || s.RequesterUserId == realRequester.UserId) && s.RequestStatus == "completed");
            int total = prior + 1;
            
            int reward = 0;
            string note = "";
            if (total == 1) { reward = 50; note = "Reward: First Swap Completed!"; }
            else if (total > 0 && total % 10 == 0) { reward = 100; note = $"Reward: Completed {total} Swaps!"; }
            
            if (reward > 0)
            {
                realRequester.PointsBalance += reward;
                _db.PointTransactions.Add(new PointTransaction { UserId = realRequester.UserId, RequestId = swap.RequestId, TransactionType = "earn", PointsAmount = reward, TransactionNote = note });
            }

            if (!realRequester.IsTrustedSeller && realRequester.ComplaintsAgainstCount == 0 && total >= 10)
            {
                realRequester.IsTrustedSeller = true;
                await _notificationService.CreateNotificationAsync(realRequester.UserId, "Trusted Seller", "Congratulations! You have completed 10 successful swaps and are now a Trusted Seller. Your new listings will be auto-approved.", "system");
            }
        }

        await _notificationService.CreateNotificationAsync(
            swap.RequesterUserId,
            "Swap Completed",
            $"Your swap for {swap.Tool!.Title} is complete!",
            "swap_completed",
            $"/swaps/{swap.RequestId}"
        );
        await _notificationService.CreateNotificationAsync(
            swap.Tool!.OwnerUserId,
            "Swap Completed",
            $"Your swap for {swap.Tool!.Title} is complete!",
            "swap_completed",
            $"/swaps/{swap.RequestId}"
        );

        await _db.SaveChangesAsync();
        return (true, null);
    }
}
