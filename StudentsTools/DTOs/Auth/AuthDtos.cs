namespace StudentsTools.API.DTOs.Auth;

// ── Register ──────────────────────────────────────────────────────────────────
public record RegisterRequest(
    string UserType, // "student" or "graduate" or "freelancer"
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string? NationalId,
    string? PhoneNumber,
    int? ReferralUserId,
    
    // Student specific fields
    int? UniversityId,
    string? FacultyName,
    string? AcademicYear,
    string? IdVerificationImageUrl,
    
    // Graduate/Freelancer specific fields
    string? FieldOfWork,
    string? JobTitle,
    string? IdImageFront,
    string? IdImageBack,
    string? Otp // Optional, default empty but required by logic
);

public record SendRegistrationOtpRequest(
    string Email
);

public record RegisterResponse(
    int    UserId,
    string FullName,
    string Email,
    string Role,
    string AccountType,
    string Token
);

// ── Login ─────────────────────────────────────────────────────────────────────
public record LoginRequest(
    string Email,
    string Password
);

public record LoginResponse(
    int    UserId,
    string FullName,
    string Email,
    string Role,
    string AccountType,
    decimal PointsBalance,
    decimal CashBalance,
    string Token,
    DateTime ExpiresAt
);
