using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs;
using StudentsTools.API.Models;
using MimeKit;
using MailKit.Net.Smtp;

namespace StudentsTools.API.Services;

public class SupportService
{
    private readonly AppDbContext _db;
    private readonly NotificationService _notificationService;

    public SupportService(AppDbContext db, NotificationService notificationService)
    {
        _db = db;
        _notificationService = notificationService;
    }

    public async Task<(bool Success, string? Error, SupportTicketResponse? Data)> CreateTicketAsync(int? userId, CreateSupportTicketRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Subject)) return (false, "Subject is required.", null);
        if (string.IsNullOrWhiteSpace(req.Message)) return (false, "Message is required.", null);

        var email = req.Email;
        if (userId.HasValue)
        {
            var user = await _db.Users.FindAsync(userId.Value);
            if (user != null && string.IsNullOrWhiteSpace(email))
                email = user.Email;
        }

        if (string.IsNullOrWhiteSpace(email)) return (false, "Email is required.", null);

        var ticket = new SupportTicket
        {
            UserId = userId,
            Email = email,
            Subject = req.Subject,
            Message = req.Message,
            Status = "open",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.SupportTickets.Add(ticket);
        await _db.SaveChangesAsync();

        // --- Send Email Notification to Admin ---
        try
        {
            var mailMsg = new MimeMessage();
            mailMsg.From.Add(new MailboxAddress("StuTools System", "noreply@stutools.com"));
            mailMsg.To.Add(new MailboxAddress("Admin", "iislamibrahim12@gmail.com"));
            mailMsg.Subject = $"New Support Ticket: {req.Subject}";
            mailMsg.Body = new TextPart("html") {
                Text = $@"
                <div style='font-family:Inter,sans-serif;max-width:600px;margin:auto'>
                    <h2 style='color:#6C63FF'>New Support Ticket Received</h2>
                    <p><strong>From:</strong> {email}</p>
                    <p><strong>Subject:</strong> {req.Subject}</p>
                    <p><strong>Message:</strong></p>
                    <div style='background:#F9FAFB;padding:15px;border-radius:8px;border:1px solid #E5E7EB;white-space:pre-wrap;'>
                        {req.Message}
                    </div>
                </div>"
            };

            using var smtp = new SmtpClient();
            await smtp.ConnectAsync("smtp.gmail.com", 587, false);
            await smtp.AuthenticateAsync("iislamibrahim12@gmail.com", "jdgeoblwxicwpmjo");
            await smtp.SendAsync(mailMsg);
            await smtp.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[EMAIL ERROR] Failed to send support ticket email: {ex.Message}");
        }
        // ----------------------------------------

        return (true, null, ToResponse(ticket));
    }

    public async Task<List<SupportTicketResponse>> GetAllTicketsAsync()
    {
        var tickets = await _db.SupportTickets
            .Include(t => t.User)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();

        return tickets.Select(ToResponse).ToList();
    }

    public async Task<(bool Success, string? Error)> ReplyToTicketAsync(int ticketId, string replyMessage)
    {
        if (string.IsNullOrWhiteSpace(replyMessage)) return (false, "Reply message is required.");

        var ticket = await _db.SupportTickets.Include(t => t.User).FirstOrDefaultAsync(t => t.TicketId == ticketId);
        if (ticket == null) return (false, "Ticket not found.");

        ticket.AdminReply = replyMessage;
        ticket.Status = "resolved"; // Auto resolve upon replying usually, or leave it up to admin
        ticket.UpdatedAt = DateTime.UtcNow;

        if (ticket.UserId.HasValue)
        {
            await _notificationService.CreateNotificationAsync(
                ticket.UserId.Value,
                "Support Reply",
                $"Our team has replied to your ticket regarding '{ticket.Subject}'.",
                "system",
                "/support"
            );
        }

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> UpdateStatusAsync(int ticketId, string status)
    {
        var validStatuses = new[] { "open", "in_progress", "resolved" };
        if (!validStatuses.Contains(status.ToLower())) return (false, "Invalid status.");

        var ticket = await _db.SupportTickets.FindAsync(ticketId);
        if (ticket == null) return (false, "Ticket not found.");

        ticket.Status = status.ToLower();
        ticket.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return (true, null);
    }

    private SupportTicketResponse ToResponse(SupportTicket t) => new(
        t.TicketId,
        t.UserId,
        t.Email,
        t.Subject,
        t.Message,
        t.Status,
        t.AdminReply,
        t.CreatedAt,
        t.UpdatedAt,
        t.User != null ? $"{t.User.FirstName} {t.User.LastName}" : null
    );
}
