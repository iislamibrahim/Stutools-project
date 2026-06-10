using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class ToolRequestBoardService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;
    public ToolRequestBoardService(AppDbContext db, NotificationService notificationService) { _db = db; _notificationService = notificationService; }

    private static ToolRequestBoardPostResponse ToResponse(ToolRequestBoardPost p) => new(
        p.PostId,
        p.UserId,
        $"{p.User!.FirstName} {p.User.LastName}",
        p.ItemName,
        p.CategoryId,
        p.Category!.CategoryName,
        p.MaxPoints,
        p.Urgency,
        p.Status,
        p.IsPinned,
        p.CreatedAt
    );

    private IQueryable<ToolRequestBoardPost> WithIncludes()
        => _db.ToolRequestBoardPosts.Include(p => p.User).Include(p => p.Category);

    public async Task<List<ToolRequestBoardPostResponse>> GetAllActiveAsync()
    {
        // Auto-expire posts older than 30 days
        var cutoff = DateTime.UtcNow.AddDays(-30);
        var expiredPosts = await _db.ToolRequestBoardPosts
            .Where(p => p.Status == "active" && p.CreatedAt < cutoff)
            .ToListAsync();
            
        if (expiredPosts.Any())
        {
            expiredPosts.ForEach(p => p.Status = "expired");
            await _db.SaveChangesAsync();
        }

        return await WithIncludes()
            .Where(p => p.Status == "active")
            .OrderByDescending(p => p.IsPinned) // pinned first
            .ThenByDescending(p => p.CreatedAt)
            .Select(p => ToResponse(p))
            .ToListAsync();
    }

    public async Task<(bool Success, string? Error, ToolRequestBoardPostResponse? Data)> CreateAsync(int userId, CreateToolRequestBoardPost req)
    {
        var category = await _db.Categories.FindAsync(req.CategoryId);
        if (category is null) return (false, "Category not found.", null);

        var validUrgencies = new[] { "low", "medium", "urgent" };
        if (!validUrgencies.Contains(req.Urgency)) return (false, "Invalid urgency.", null);

        var user = await _db.Users.FindAsync(userId);
        if (user is null) return (false, "User not found.", null);

        var post = new ToolRequestBoardPost
        {
            UserId = userId,
            ItemName = req.ItemName.Trim(),
            CategoryId = req.CategoryId,
            MaxPoints = req.MaxPoints,
            Urgency = req.Urgency,
            Status = "active",
            IsPinned = user.AccountType == "premium" // Automatically pin if premium user
        };

        _db.ToolRequestBoardPosts.Add(post);
        await _db.SaveChangesAsync();

        // Notification matching logic
        var sameUniversityUsers = await _db.Users
            .Where(u => u.UniversityId == user.UniversityId && u.UserId != userId)
            .ToListAsync();

        foreach (var peer in sameUniversityUsers)
        {
            // Simple match logic: if peer has a tool in the same category
            var hasMatchingTool = await _db.Tools.AnyAsync(t => t.OwnerUserId == peer.UserId && t.CategoryId == req.CategoryId && t.AvailabilityStatus == "available");
            if (hasMatchingTool)
            {
                await _notificationService.CreateNotificationAsync(
                    peer.UserId,
                    "Item Requested",
                    $"Someone in your university is looking for an item in {category.CategoryName}: '{post.ItemName}'.",
                    "system",
                    "/requests"
                );
            }
        }
        await _db.SaveChangesAsync();

        var created = await WithIncludes().FirstAsync(p => p.PostId == post.PostId);
        return (true, null, ToResponse(created));
    }

    public async Task<(bool Success, string? Error)> UpdateStatusAsync(int postId, int userId, string status, bool isAdmin)
    {
        var post = await _db.ToolRequestBoardPosts.FindAsync(postId);
        if (post is null) return (false, "Post not found.");
        if (post.UserId != userId && !isAdmin) return (false, "Forbidden.");

        var validStatuses = new[] { "active", "fulfilled", "expired" };
        if (!validStatuses.Contains(status)) return (false, "Invalid status.");

        post.Status = status;
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> DeleteAsync(int postId, int userId, bool isAdmin)
    {
        var post = await _db.ToolRequestBoardPosts.FindAsync(postId);
        if (post is null) return (false, "Post not found.");
        if (post.UserId != userId && !isAdmin) return (false, "Forbidden.");

        _db.ToolRequestBoardPosts.Remove(post);
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> FulfillAsync(int postId, int fulfillerUserId, int toolId)
    {
        var post = await _db.ToolRequestBoardPosts.Include(p => p.User).FirstOrDefaultAsync(p => p.PostId == postId);
        if (post is null) return (false, "Post not found.");
        if (post.Status != "active") return (false, "Post is not active.");

        var tool = await _db.Tools.FindAsync(toolId);
        if (tool is null) return (false, "Tool not found.");
        if (tool.OwnerUserId != fulfillerUserId) return (false, "You don't own this tool.");

        // We will create a SwapRequest from the fulfiller to the post owner, offering the tool, and requesting the max points?
        // Actually, let's just mark it as fulfilled and notify the owner.
        // Wait, a formal SwapRequest is better, but maybe just a notification is sufficient for now since they can coordinate via messages.
        post.Status = "fulfilled";
        
        await _notificationService.CreateNotificationAsync(
            post.UserId,
            "Request Fulfilled",
            $"Someone has offered '{tool.Title}' to fulfill your request for '{post.ItemName}'! Please check your messages or incoming swaps.",
            "swap_request",
            "/messages"
        );

        // Optionally create a Swap Request pointing to the fulfiller's tool, where Requester is the fulfiller, 
        // Owner is the post owner (but post owner has no tool... this breaks SwapRequest paradigm which requires Owner to own the tool).
        // Since the Fulfiller owns the tool, the Fulfiller is the Owner.
        // So let's just send a message or notification.
        await _db.SaveChangesAsync();
        return (true, null);
    }
}
