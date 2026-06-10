namespace StudentsTools.API.DTOs;

public record CreateSupportTicketRequest(
    string Subject,
    string Message,
    string? Email // Optional if logged in, but we'll take it from request if provided
);

public record SupportTicketResponse(
    int TicketId,
    int? UserId,
    string Email,
    string Subject,
    string Message,
    string Status,
    string? AdminReply,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    string? UserName
);

public record ReplySupportTicketRequest(
    string ReplyMessage
);

public record UpdateTicketStatusRequest(
    string Status
);
