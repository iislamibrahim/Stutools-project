namespace StudentsTools.API.DTOs.Verification;

public record UploadVerificationRequest(
    string? IdImageFront,
    string? IdImageBack,
    string? UniIdImage
);

public record VerificationResponse(
    int VerificationId,
    int UserId,
    string UserType,
    string Status,
    string? RejectionReason,
    DateTime SubmittedAt
);
