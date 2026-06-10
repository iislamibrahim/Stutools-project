namespace StudentsTools.API.DTOs;

// ══════════════════════════════════════════════════════════════════════════════
// TOOLS
// ══════════════════════════════════════════════════════════════════════════════
public record CreateToolRequest(
    int     CategoryId,
    string  Title,
    string? Description,
    string  ItemCondition,
    decimal PointValue,
    decimal? CashPrice,
    string  AvailabilityStatus,
    string? ImageUrl,
    string? LocationText,
    bool    AcceptsPoints = true,
    bool    AcceptsCash = false,
    bool    AcceptsItemSwap = false,
    bool    AcceptsCard = false,
    string? SwapFor = null,
    int     Quantity = 1,
    DateTime? AvailableUntil = null,
    int?    UniversityId = null,
    string? FacultyName = null,
    string? ConditionNotes = null,
    double? LocationLat = null,
    double? LocationLng = null,
    string? LocationAddress = null,
    List<string>? AdditionalImages = null
);

public record UpdateToolRequest(
    string? Title,
    string? Description,
    string? ItemCondition,
    decimal? PointValue,
    decimal? CashPrice,
    string? AvailabilityStatus,
    string? ImageUrl,
    string? LocationText,
    bool?   AcceptsPoints,
    bool?   AcceptsCash,
    bool?   AcceptsItemSwap,
    bool?   AcceptsCard,
    string? SwapFor,
    int?    Quantity,
    DateTime? AvailableUntil,
    int?    UniversityId,
    string? FacultyName,
    string? ConditionNotes,
    double? LocationLat,
    double? LocationLng,
    string? LocationAddress,
    List<string>? AdditionalImages
);

public record ToolResponse(
    int     ToolId,
    int     OwnerUserId,
    string  OwnerFullName,
    string? OwnerEmail,
    string? OwnerPhoneNumber,
    string  OwnerAccountType,
    string? OwnerVerificationBadge,
    string? OwnerVerificationStatus,
    int     CategoryId,
    string  CategoryName,
    string  Title,
    string? Description,
    string  ItemCondition,
    decimal PointValue,
    decimal? CashPrice,
    string  AvailabilityStatus,
    string? ImageUrl,
    string? LocationText,
    bool    AcceptsPoints,
    bool    AcceptsCash,
    bool    AcceptsItemSwap,
    bool    AcceptsCard,
    string? SwapFor,
    int     Quantity,
    DateTime? AvailableUntil,
    int?    UniversityId,
    string? UniversityName,
    string? FacultyName,
    string? ConditionNotes,
    double? LocationLat,
    double? LocationLng,
    string? LocationAddress,
    DateTime CreatedAt,
    double? Distance = null,
    List<string>? AdditionalImages = null,
    bool IsFeatured = false
);

public record AiDescriptionRequest(
    string Title,
    string Condition
);

public record AiPriceRequest(
    int CategoryId,
    string Condition
);

// ══════════════════════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════════════════════
public record UserProfileResponse(
    int     UserId,
    string  FullName,
    string  Email,
    string? PhoneNumber,
    string  Role,
    string  AccountType,
    decimal PointsBalance,
    decimal CashBalance,
    decimal RatingAverage,
    bool    IsVerified,
    string  VerificationStatus,
    string? IdVerificationImageUrl,
    string? UniversityName,
    int?    UniversityId,
    string? FacultyName,
    string? LocationText,
    DateTime CreatedAt,
    string? StripeConnectAccountId
);

public record UpdateProfileRequest(
    string? FirstName,
    string? LastName,
    string? PhoneNumber,
    int? UniversityId,
    string? FacultyName,
    string? LocationText
);

public record UpdateLocationRequest(
    double? Lat,
    double? Lng
);

public record ChangePasswordRequest(
    string CurrentPassword,
    string NewPassword
);

public record VerifyUserRequest(
    string Action // "approve" or "reject"
);

public record ConvertPointsRequest(
    decimal Points
);

// ══════════════════════════════════════════════════════════════════════════════
// SWAP REQUESTS
// ══════════════════════════════════════════════════════════════════════════════
public record CreateSwapRequest(
    int     ToolId,
    decimal OfferedPoints,
    decimal OfferedCash,
    string? RequestMessage,
    string? OfferedItemImageUrl
);

public class RespondSwapRequest
{
    public string Action { get; set; } = string.Empty;
}

public record SwapRequestResponse(
    int     RequestId,
    int     RequesterUserId,
    string  RequesterFullName,
    int     ToolId,
    string  ToolTitle,
    int     OwnerUserId,
    string  OwnerFullName,
    decimal OfferedPoints,
    decimal OfferedCash,
    string  RequestStatus,
    string? RequestMessage,
    string? OfferedItemImageUrl,
    bool    OwnerConfirmed,
    bool    RequesterConfirmed,
    DateTime RequestedAt,
    DateTime? RespondedAt,
    bool    IsPaid = false,
    string? PaymentMethod = null
);

// ══════════════════════════════════════════════════════════════════════════════
// RESERVATIONS
// ══════════════════════════════════════════════════════════════════════════════
public record ReservationRequestDto(
    int ToolId,
    DateTime StartDate,
    DateTime EndDate,
    string? Notes
);

// ══════════════════════════════════════════════════════════════════════════════
// MESSAGES
// ══════════════════════════════════════════════════════════════════════════════
public record SendMessageRequest(
    int    RequestId,
    int    ReceiverUserId,
    string MessageBody,
    string? ImageUrl = null
);

public record MessageResponse(
    int    MessageId,
    int    RequestId,
    int    SenderUserId,
    string SenderFullName,
    int    ReceiverUserId,
    string ReceiverFullName,
    string MessageBody,
    string? ImageUrl,
    bool   IsRead,
    DateTime SentAt
);

// ══════════════════════════════════════════════════════════════════════════════
// REVIEWS
// ══════════════════════════════════════════════════════════════════════════════
public record CreateReviewRequest(
    int?   RequestId,
    int    ReviewedUserId,
    int    RatingValue,
    string? ReviewComment
);

public record ReviewResponse(
    int    ReviewId,
    int?    RequestId,
    int    ReviewerUserId,
    string ReviewerFullName,
    int    ReviewedUserId,
    string ReviewedFullName,
    int    RatingValue,
    string? ReviewComment,
    DateTime CreatedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════════
public record NotificationResponse(
    int    NotificationId,
    string? Type,
    string Message,
    bool   IsRead,
    DateTime CreatedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// POINT TRANSACTIONS
// ══════════════════════════════════════════════════════════════════════════════
public record PointTransactionResponse(
    int     TransactionId,
    int?    RequestId,
    string? TransactionType,
    decimal PointsAmount,
    string? TransactionNote,
    DateTime CreatedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// DISPUTES / COMPLAINTS
// ══════════════════════════════════════════════════════════════════════════════
public record FileComplaintRequest(
    int RequestId,
    string Reason,
    string? EvidenceImageUrl
);

public record ResolveComplaintRequest(
    string Action,
    decimal CompensationAmount,
    string? ResolutionNotes
);

public record DisputeResponse(
    int DisputeId,
    int RequestId,
    int ReportedByUserId,
    string ReportedByFullName,
    string Reason,
    string Status,
    string? EvidenceImageUrl,
    string? ResolutionNotes,
    decimal CompensationAmount,
    DateTime CreatedAt,
    DateTime? ResolvedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// TOOL REQUEST BOARD
// ══════════════════════════════════════════════════════════════════════════════
public record CreateToolRequestBoardPost(
    string ItemName,
    int CategoryId,
    decimal MaxPoints,
    string Urgency
);

public record FulfillToolRequest(
    int ToolId
);

public record ToolRequestBoardPostResponse(
    int PostId,
    int UserId,
    string UserFullName,
    string ItemName,
    int CategoryId,
    string CategoryName,
    decimal MaxPoints,
    string Urgency,
    string Status,
    bool IsPinned,
    DateTime CreatedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// SHARED
// ══════════════════════════════════════════════════════════════════════════════
public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize
);
