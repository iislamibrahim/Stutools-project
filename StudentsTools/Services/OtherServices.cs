using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;
using Microsoft.AspNetCore.SignalR;
using StudentsTools.API.Hubs;

namespace StudentsTools.API.Services;

// ══════════════════════════════════════════════════════════════════════════════
// RESERVATION SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class ReservationService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;
    public ReservationService(AppDbContext db, NotificationService notificationService) { _db = db; _notificationService = notificationService; }

    public async Task<(bool Success, string? Error)> CreateReservationAsync(int callerUserId, int toolId, DateTime startDate, DateTime endDate, string? notes)
    {
        var tool = await _db.Tools.FindAsync(toolId);
        if (tool == null) return (false, "Tool not found.");
        if (tool.AvailabilityStatus != "available") return (false, "Tool is not available.");
        if (tool.OwnerUserId == callerUserId) return (false, "Cannot reserve your own tool.");
        
        var caller = await _db.Users.FindAsync(callerUserId);
        if (caller == null || caller.AccountType != "premium") return (false, "Only premium users can reserve tools.");

        if (startDate < DateTime.UtcNow.Date) return (false, "Start date cannot be in the past.");
        if (endDate <= startDate) return (false, "End date must be after start date.");
        if ((endDate - startDate).TotalDays > 7) return (false, "Cannot reserve for more than 7 days.");

        int pointsToHold = 100;
        if (caller.PointsBalance < pointsToHold) return (false, "Insufficient points to hold reservation.");

        caller.PointsBalance -= pointsToHold;
        
        var reservation = new Reservation
        {
            ToolId = toolId,
            ReserverId = callerUserId,
            OwnerId = tool.OwnerUserId,
            StartDate = startDate,
            EndDate = endDate,
            Status = "pending",
            PointsHeld = pointsToHold,
            Notes = notes
        };
        _db.Reservations.Add(reservation);

        await _notificationService.CreateNotificationAsync(
            tool.OwnerUserId,
            "New Reservation",
            $"Someone wants to reserve '{tool.Title}' from {startDate:MMM dd} to {endDate:MMM dd}.",
            "reservation"
        );

        await _notificationService.CreateNotificationAsync(
            callerUserId,
            "Reservation Submitted",
            $"Your reservation request for '{tool.Title}' has been successfully submitted.",
            "reservation"
        );

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> AcceptReservationAsync(int ownerUserId, int reservationId)
    {
        var res = await _db.Reservations.Include(r => r.Tool).FirstOrDefaultAsync(r => r.ReservationId == reservationId);
        if (res == null) return (false, "Reservation not found.");
        if (res.OwnerId != ownerUserId) return (false, "Forbidden.");
        if (res.Status != "pending") return (false, "Only pending reservations can be accepted.");
        if (res.Tool!.AvailabilityStatus != "available") return (false, "Tool is no longer available.");

        res.Status = "active";
        res.Tool.AvailabilityStatus = "reserved";

        await _notificationService.CreateNotificationAsync(
            res.ReserverId,
            "Reservation Accepted",
            $"Your reservation for '{res.Tool.Title}' is now active.",
            "reservation"
        );

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> DeclineReservationAsync(int ownerUserId, int reservationId)
    {
        var res = await _db.Reservations.Include(r => r.Reserver).FirstOrDefaultAsync(r => r.ReservationId == reservationId);
        if (res == null) return (false, "Reservation not found.");
        if (res.OwnerId != ownerUserId) return (false, "Forbidden.");
        if (res.Status != "pending") return (false, "Only pending reservations can be declined.");

        res.Status = "declined";
        res.Reserver!.PointsBalance += res.PointsHeld;

        await _notificationService.CreateNotificationAsync(
            res.ReserverId,
            "Reservation Declined",
            "The owner declined your reservation.",
            "reservation"
        );

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> CancelReservationAsync(int callerUserId, int reservationId)
    {
        var res = await _db.Reservations.Include(r => r.Reserver).Include(r => r.Tool).FirstOrDefaultAsync(r => r.ReservationId == reservationId);
        if (res == null) return (false, "Reservation not found.");
        if (res.Status != "pending" && res.Status != "active") return (false, "Reservation is not active or pending.");
        if (callerUserId != res.ReserverId && callerUserId != res.OwnerId) return (false, "Forbidden.");

        res.Status = "cancelled";
        if (res.Tool != null && res.Tool.AvailabilityStatus == "reserved") res.Tool.AvailabilityStatus = "available";

        if (callerUserId == res.ReserverId)
        {
            if (res.StartDate > DateTime.UtcNow.AddHours(24))
            {
                res.Reserver!.PointsBalance += res.PointsHeld;
            }
            else
            {
                int penalty = (int)(res.PointsHeld * 0.1);
                res.CancellationFee = penalty;
                res.Reserver!.PointsBalance += (res.PointsHeld - penalty);
            }
            
            await _notificationService.CreateNotificationAsync(
                res.OwnerId,
                "Reservation Cancelled",
                $"The reserver cancelled the reservation for '{res.Tool?.Title}'.",
                "reservation"
            );
        }
        else
        {
            res.Reserver!.PointsBalance += res.PointsHeld;
            res.Reserver.PointsBalance += 50; 

            _db.PointTransactions.Add(new PointTransaction
            {
                UserId = res.ReserverId,
                PointsAmount = 50,
                TransactionType = "bonus"
            });

            await _notificationService.CreateNotificationAsync(
                res.ReserverId,
                "Reservation Cancelled",
                $"The owner cancelled the reservation for '{res.Tool?.Title}'. You received 50 bonus points.",
                "reservation"
            );
        }

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<object> GetMyReservationsAsync(int userId)
    {
        var incoming = await _db.Reservations.Include(r => r.Tool).Include(r => r.Reserver)
            .Where(r => r.OwnerId == userId)
            .Select(r => new { r.ReservationId, r.ToolId, ToolName = r.Tool.Title, ReserverName = r.Reserver.FirstName + " " + r.Reserver.LastName, r.StartDate, r.EndDate, r.Status, r.PointsHeld, r.CancellationFee, r.Notes, r.CreatedAt })
            .ToListAsync();
            
        var outgoing = await _db.Reservations.Include(r => r.Tool).Include(r => r.Owner)
            .Where(r => r.ReserverId == userId)
            .Select(r => new { r.ReservationId, r.ToolId, ToolName = r.Tool.Title, OwnerName = r.Owner.FirstName + " " + r.Owner.LastName, r.StartDate, r.EndDate, r.Status, r.PointsHeld, r.CancellationFee, r.Notes, r.CreatedAt })
            .ToListAsync();

        return new { incoming, outgoing };
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// MESSAGE SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class MessageService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;
    public MessageService(AppDbContext db, NotificationService notificationService) { _db = db; _notificationService = notificationService; }

    private static MessageResponse ToResponse(Message m) => new(
        m.MessageId, m.RequestId,
        m.SenderUserId,   $"{m.Sender!.FirstName} {m.Sender.LastName}",
        m.ReceiverUserId, $"{m.Receiver!.FirstName} {m.Receiver.LastName}",
        m.MessageBody, m.ImageUrl, m.IsRead, m.SentAt
    );

    public async Task<List<MessageResponse>> GetByRequestAsync(int requestId, int callerUserId)
    {
        // Caller must be part of the swap
        var swap = await _db.SwapRequests
            .Include(s => s.Tool)
            .FirstOrDefaultAsync(s => s.RequestId == requestId);

        if (swap is null) return new();
        if (swap.RequesterUserId != callerUserId && swap.Tool!.OwnerUserId != callerUserId)
            return new();

        return await _db.Messages
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .Where(m => m.RequestId == requestId)
            .OrderBy(m => m.SentAt)
            .Select(m => ToResponse(m))
            .ToListAsync();
    }

    public async Task<(bool Success, string? Error, MessageResponse? Data)>
        SendAsync(int senderUserId, SendMessageRequest req)
    {
        if (senderUserId == req.ReceiverUserId)
            return (false, "Cannot send a message to yourself.", null);

        var swap = await _db.SwapRequests
            .Include(s => s.Tool)
            .FirstOrDefaultAsync(s => s.RequestId == req.RequestId);

        if (swap is null) return (false, "Swap request not found.", null);
        if (swap.RequesterUserId != senderUserId && swap.Tool!.OwnerUserId != senderUserId)
            return (false, "Forbidden.", null);

        var message = new Message
        {
            RequestId      = req.RequestId,
            SenderUserId   = senderUserId,
            ReceiverUserId = req.ReceiverUserId,
            MessageBody    = req.MessageBody.Trim(),
            ImageUrl       = req.ImageUrl
        };

        _db.Messages.Add(message);
        await _db.SaveChangesAsync();

        var sender = await _db.Users.FindAsync(senderUserId);
        if (sender != null)
        {
            await _notificationService.CreateNotificationAsync(
                req.ReceiverUserId,
                "New Message",
                $"{sender.FirstName} sent you a message",
                "new_message",
                $"/chat/{req.RequestId}"
            );
        }

        var created = await _db.Messages
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .FirstAsync(m => m.MessageId == message.MessageId);

        return (true, null, ToResponse(created));
    }

    public async Task MarkReadAsync(int requestId, int receiverUserId)
    {
        var unread = await _db.Messages
            .Where(m => m.RequestId == requestId &&
                        m.ReceiverUserId == receiverUserId &&
                        !m.IsRead)
            .ToListAsync();

        unread.ForEach(m => m.IsRead = true);
        await _db.SaveChangesAsync();
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// REVIEW SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class ReviewService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;
    public ReviewService(AppDbContext db, NotificationService notificationService) { _db = db; _notificationService = notificationService; }

    private static ReviewResponse ToResponse(Review r) => new(
        r.ReviewId, r.RequestId,
        r.ReviewerUserId,  $"{r.Reviewer!.FirstName} {r.Reviewer.LastName}",
        r.ReviewedUserId,  $"{r.ReviewedUser!.FirstName} {r.ReviewedUser.LastName}",
        r.RatingValue, r.ReviewComment, r.CreatedAt
    );

    public async Task<List<ReviewResponse>> GetForUserAsync(int userId)
        => await _db.Reviews
            .Include(r => r.Reviewer)
            .Include(r => r.ReviewedUser)
            .Where(r => r.ReviewedUserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => ToResponse(r))
            .ToListAsync();

    public async Task<(bool Success, string? Error, ReviewResponse? Data)>
        CreateAsync(int reviewerUserId, CreateReviewRequest req)
    {
        if (req.RatingValue < 1 || req.RatingValue > 5)
            return (false, "Rating must be between 1 and 5.", null);

        if (req.ReviewedUserId == reviewerUserId)
            return (false, "You cannot review yourself.", null);

        if (req.RequestId.HasValue)
        {
            var swap = await _db.SwapRequests
                .Include(s => s.Tool)
                .FirstOrDefaultAsync(s => s.RequestId == req.RequestId.Value);

            if (swap is null) return (false, "Swap request not found.", null);
            if (swap.RequestStatus != "completed") return (false, "Can only review completed swaps.", null);

            // Must be part of the swap
            if (swap.RequesterUserId != reviewerUserId && swap.Tool!.OwnerUserId != reviewerUserId)
                return (false, "Forbidden.", null);

            // One review per reviewer per request
            if (await _db.Reviews.AnyAsync(r => r.RequestId == req.RequestId.Value && r.ReviewerUserId == reviewerUserId))
                return (false, "You have already reviewed this swap.", null);
        }
        else
        {
            // Direct profile review: limit to 1 per user pair
            if (await _db.Reviews.AnyAsync(r => r.RequestId == null && r.ReviewerUserId == reviewerUserId && r.ReviewedUserId == req.ReviewedUserId))
                return (false, "You have already left a direct review for this user.", null);
        }

        var review = new Review
        {
            RequestId      = req.RequestId,
            ReviewerUserId = reviewerUserId,
            ReviewedUserId = req.ReviewedUserId,
            RatingValue    = req.RatingValue,
            ReviewComment  = req.ReviewComment?.Trim()
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();

        var reviewer = await _db.Users.FindAsync(reviewerUserId);
        if (reviewer != null)
        {
            await _notificationService.CreateNotificationAsync(
                req.ReviewedUserId,
                "New Rating",
                $"{reviewer.FirstName} gave you {req.RatingValue} stars",
                "new_rating",
                $"/profile/{req.ReviewedUserId}"
            );
        }

        // Recalculate rating average for the reviewed user
        var avgRating = await _db.Reviews
            .Where(r => r.ReviewedUserId == req.ReviewedUserId)
            .AverageAsync(r => (double)r.RatingValue);

        var reviewedUser = await _db.Users.FindAsync(req.ReviewedUserId);
        if (reviewedUser is not null)
        {
            reviewedUser.RatingAverage = (decimal)Math.Round(avgRating, 2);
            reviewedUser.UpdatedAt     = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();

        var created = await _db.Reviews
            .Include(r => r.Reviewer)
            .Include(r => r.ReviewedUser)
            .FirstAsync(r => r.ReviewId == review.ReviewId);

        return (true, null, ToResponse(created));
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// NOTIFICATION SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class NotificationService
{
    private readonly AppDbContext _db;
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(AppDbContext db, IHubContext<NotificationHub> hubContext)
    {
        _db = db;
        _hubContext = hubContext;
    }

    public async Task CreateNotificationAsync(int userId, string title, string message, string type, string? link = null)
    {
        var notification = new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            Link = link,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };
        _db.Notifications.Add(notification);
        await _db.SaveChangesAsync();

        await _hubContext.Clients.Group($"User_{userId}").SendAsync("ReceiveNotification", new {
            id = notification.Id,
            title = notification.Title,
            message = notification.Message,
            type = notification.Type,
            link = notification.Link,
            isRead = notification.IsRead,
            createdAt = notification.CreatedAt
        });
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// POINT TRANSACTION SERVICE
// ══════════════════════════════════════════════════════════════════════════════
public class PointTransactionService
{
    private readonly AppDbContext _db;
    public PointTransactionService(AppDbContext db) => _db = db;

    private static PointTransactionResponse ToResponse(PointTransaction p) => new(
        p.TransactionId, p.RequestId,
        p.TransactionType, p.PointsAmount,
        p.TransactionNote, p.CreatedAt
    );

    public async Task<List<PointTransactionResponse>> GetForUserAsync(int userId)
        => await _db.PointTransactions
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => ToResponse(p))
            .ToListAsync();

    public async Task<decimal> GetBalanceAsync(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        return user?.PointsBalance ?? 0;
    }
}
