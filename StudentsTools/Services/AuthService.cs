using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using StudentsTools.API.Data;
using StudentsTools.API.DTOs.Auth;
using StudentsTools.API.Helpers;
using StudentsTools.API.Models;
using MimeKit;
using MailKit.Net.Smtp;

namespace StudentsTools.API.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly JwtHelper    _jwt;
    private readonly IServiceScopeFactory _scopeFactory;

    public AuthService(AppDbContext db, JwtHelper jwt, IServiceScopeFactory scopeFactory)
    {
        _db  = db;
        _jwt = jwt;
        _scopeFactory = scopeFactory;
    }

    // ── Send OTP ──────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error)> SendRegistrationOtpAsync(string email)
    {
        email = email.ToLower().Trim();

        // Check if user already exists
        if (await _db.Users.AnyAsync(u => u.Email == email))
            return (false, "Email is already registered.");

        // Clear any existing OTPs for this email
        var existing = await _db.EmailVerifications.Where(v => v.Email == email).ToListAsync();
        _db.EmailVerifications.RemoveRange(existing);

        // Generate 6-digit OTP
        string otp = new Random().Next(100000, 999999).ToString();

        _db.EmailVerifications.Add(new EmailVerification
        {
            Email = email,
            Otp = otp,
            ExpiresAt = DateTime.UtcNow.AddMinutes(10)
        });

        await _db.SaveChangesAsync();

        // Send email
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("StuTools", "noreply@stutools.com"));
            message.To.Add(new MailboxAddress("", email));
            message.Subject = "Your Registration Verification Code";
            message.Body = new TextPart("html") {
                Text = $@"
                <div style='font-family:Inter,sans-serif;max-width:400px;margin:auto'>
                    <h2>Verify Your Email</h2>
                    <p>Your 6-digit verification code is:</p>
                    <div style='font-size:36px;font-weight:700;letter-spacing:8px;color:#6C63FF;text-align:center;padding:20px;background:#F0EFFE;border-radius:12px'>
                        {otp}
                    </div>
                    <p style='color:#6B7280;font-size:14px'>This code expires in 10 minutes. Do not share it with anyone.</p>
                </div>"
            };

            using var smtp = new SmtpClient();
            await smtp.ConnectAsync("smtp.gmail.com", 587, false);
            await smtp.AuthenticateAsync("iislamibrahim12@gmail.com", "jdgeoblwxicwpmjo");
            await smtp.SendAsync(message);
            await smtp.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[EMAIL SEND ERROR] {ex.Message}");
            return (false, "Failed to send verification email. Please try again later.");
        }

        return (true, null);
    }

    // ── Register ──────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, RegisterResponse? Data)>
        RegisterAsync(RegisterRequest req)
    {
        // 1. Validate OTP
        if (string.IsNullOrWhiteSpace(req.Otp))
            return (false, "OTP is required.", null);

        var verification = await _db.EmailVerifications
            .FirstOrDefaultAsync(v => v.Email == req.Email.ToLower().Trim() && v.Otp == req.Otp);

        if (verification == null)
            return (false, "Invalid OTP.", null);

        if (verification.ExpiresAt < DateTime.UtcNow)
            return (false, "OTP has expired.", null);

        // 2. Email already taken?
        if (await _db.Users.AnyAsync(u => u.Email == req.Email.ToLower().Trim()))
            return (false, "Email is already registered.", null);

        // Clean up OTP
        _db.EmailVerifications.Remove(verification);

        // 2. Validate UserType constraints
        string userType = req.UserType?.ToLower() ?? "student";

        if (string.IsNullOrWhiteSpace(req.NationalId))
            return (false, "National ID is required.", null);

        if (await _db.Users.AnyAsync(u => u.NationalId == req.NationalId))
            return (false, "National ID is already registered.", null);

        if (userType == "student")
        {
            if (req.UniversityId == null)
                return (false, "University is required for students.", null);
                
            var uni = await _db.Universities.FirstOrDefaultAsync(u => u.UniversityId == req.UniversityId);
            if (uni == null)
            {
                uni = new University { UniversityName = "Default University", City = "Unknown" };
                _db.Universities.Add(uni);
                await _db.SaveChangesAsync();
                req = req with { UniversityId = uni.UniversityId };
            }
        }
        else if (userType != "graduate" && userType != "freelancer")
        {
            return (false, "Invalid user type.", null);
        }

        bool hasVerificationDoc = false;
        if (userType == "student" && !string.IsNullOrWhiteSpace(req.IdVerificationImageUrl)) hasVerificationDoc = true;
        if (userType != "student" && !string.IsNullOrWhiteSpace(req.IdImageFront) && !string.IsNullOrWhiteSpace(req.IdImageBack)) hasVerificationDoc = true;

        // 4. Create user
        var user = new User
        {
            UserType      = userType,
            FirstName     = req.FirstName.Trim(),
            LastName      = req.LastName.Trim(),
            Email         = req.Email.ToLower().Trim(),
            PasswordHash  = PasswordHelper.Hash(req.Password),
            NationalId    = req.NationalId?.Trim() ?? string.Empty,
            PhoneNumber   = req.PhoneNumber?.Trim(),
            Role          = "student", // Platform role is always student base
            AccountType   = "free",
            PointsBalance = 100, // Welcome Gift!
            IsVerified    = false,
            VerificationStatus = hasVerificationDoc ? "pending" : "unverified",
            VerificationBadge = "Unverified",
            IsActive      = true,
            
            // Student fields
            UniversityId  = req.UniversityId,
            FacultyName   = req.FacultyName,
            AcademicYear  = req.AcademicYear,
            IdVerificationImageUrl = req.IdVerificationImageUrl,
            
            // Graduate fields
            FieldOfWork   = req.FieldOfWork,
            JobTitle      = req.JobTitle
        };

        _db.Users.Add(user);
        
        // Add verification request if docs provided
        if (hasVerificationDoc)
        {
            _db.Verifications.Add(new Verification
            {
                User = user,
                UserType = userType,
                IdImageFront = req.IdImageFront,
                IdImageBack = req.IdImageBack,
                UniIdImage = req.IdVerificationImageUrl,
                Status = "pending"
            });
        }
        
        // Welcome Gift Transaction
        _db.PointTransactions.Add(new PointTransaction
        {
            User = user,
            TransactionType = "earn",
            PointsAmount = 100,
            TransactionNote = "Welcome Gift"
        });

        // Handle Referral
        if (req.ReferralUserId.HasValue)
        {
            var referrer = await _db.Users.FindAsync(req.ReferralUserId.Value);
            if (referrer != null && referrer.IsActive)
            {
                referrer.PointsBalance += 100;
                _db.PointTransactions.Add(new PointTransaction
                {
                    UserId = referrer.UserId,
                    TransactionType = "earn",
                    PointsAmount = 100,
                    TransactionNote = $"Referral Bonus: Invited {user.FirstName} {user.LastName}"
                });
            }
        }

        await _db.SaveChangesAsync();

        // 5. Issue token
        var (token, _) = _jwt.GenerateToken(user);
        
        // --- Trigger Smart Swap Matching Pre-calc in background ---
        _ = Task.Run(async () => {
            try {
                using var scope = _scopeFactory.CreateScope();
                var notifService = scope.ServiceProvider.GetRequiredService<NotificationService>();
                await notifService.CreateNotificationAsync(user.UserId, "Welcome to StuTools!", "You received a welcome gift of 100 points.", "points", "/wallet");

                var matchingService = scope.ServiceProvider.GetRequiredService<MatchingService>();
                await matchingService.PreCalculateMatchesAsync(user.UserId);
            } catch (Exception ex) {
                Console.WriteLine($"[Matching PreCalc Error] {ex.Message}");
            }
        });
        // ----------------------------------------------------------

        return (true, null, new RegisterResponse(
            user.UserId,
            $"{user.FirstName} {user.LastName}",
            user.Email,
            user.Role,
            user.AccountType,
            token
        ));
    }

    // ── Login ─────────────────────────────────────────────────────────────────
    public async Task<(bool Success, string? Error, LoginResponse? Data)>
        LoginAsync(LoginRequest req)
    {
        // 1. Find user by email
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == req.Email.ToLower() && u.IsActive);

        if (user is null)
            return (false, "Invalid email or password.", null);

        // Lockout Check for administrators
        if (user.Role == "administrator" && user.LockoutEnd.HasValue && user.LockoutEnd > DateTime.UtcNow)
        {
            var remaining = Math.Ceiling((user.LockoutEnd.Value - DateTime.UtcNow).TotalMinutes);
            return (false, $"Account is temporarily locked. Please try again in {remaining} minutes.", null);
        }

        // 2. Check password
        if (!PasswordHelper.Verify(req.Password, user.PasswordHash))
        {
            if (user.Role == "administrator")
            {
                user.FailedLoginAttempts++;
                if (user.FailedLoginAttempts >= 5)
                {
                    user.LockoutEnd = DateTime.UtcNow.AddMinutes(15);
                    user.FailedLoginAttempts = 0; // Reset after locking
                    await _db.SaveChangesAsync();
                    return (false, "Too many failed attempts. Account is locked for 15 minutes.", null);
                }
                await _db.SaveChangesAsync();
            }
            return (false, "Invalid email or password.", null);
        }

        // Reset lockout if successful
        if (user.Role == "administrator" && user.FailedLoginAttempts > 0)
        {
            user.FailedLoginAttempts = 0;
            user.LockoutEnd = null;
            await _db.SaveChangesAsync();
        }

        // 3. Issue token
        // 3. Issue token
        var (token, expiresAt) = _jwt.GenerateToken(user);
        
        // --- Trigger Smart Swap Matching Pre-calc in background ---
        _ = Task.Run(async () => {
            try {
                using var scope = _scopeFactory.CreateScope();
                var matchingService = scope.ServiceProvider.GetRequiredService<MatchingService>();
                await matchingService.PreCalculateMatchesAsync(user.UserId);
            } catch (Exception ex) {
                Console.WriteLine($"[Matching PreCalc Error] {ex.Message}");
            }
        });
        // ----------------------------------------------------------

        return (true, null, new LoginResponse(
            user.UserId,
            $"{user.FirstName} {user.LastName}",
            user.Email,
            user.Role,
            user.AccountType,
            user.PointsBalance,
            user.CashBalance,
            token,
            expiresAt
        ));
    }

    public async Task<string> ForgotPasswordAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null)
            return null; // Don't throw error to prevent email enumeration

        var token = new Random().Next(100000, 999999).ToString();
        var expiry = DateTime.UtcNow.AddMinutes(10);
        
        user.ResetPasswordToken = token;
        user.ResetPasswordTokenExpiry = expiry;
        
        await _db.SaveChangesAsync();
        
        // Log it for development
        Console.WriteLine($"\n[PASSWORD RESET GENERATED] Email: {email} | Token: {token}\n");
        
        // Send email
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("StuTools", "noreply@stutools.com"));
            message.To.Add(new MailboxAddress(user.FirstName, user.Email));
            message.Subject = "Your Password Reset Code";
            message.Body = new TextPart("html") {
                Text = $@"
                <div style='font-family:Inter,sans-serif;max-width:400px;margin:auto'>
                    <h2>Reset Your Password</h2>
                    <p>Your 6-digit reset code is:</p>
                    <div style='font-size:36px;font-weight:700;letter-spacing:8px;color:#6C63FF;text-align:center;padding:20px;background:#F0EFFE;border-radius:12px'>
                        {token}
                    </div>
                    <p style='color:#6B7280;font-size:14px'>This code expires in 10 minutes. Do not share it with anyone.</p>
                </div>"
            };

            using var smtp = new SmtpClient();
            await smtp.ConnectAsync("smtp.gmail.com", 587, false);
            await smtp.AuthenticateAsync("iislamibrahim12@gmail.com", "jdgeoblwxicwpmjo");
            await smtp.SendAsync(message);
            await smtp.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[EMAIL ERROR] Failed to send email to {email}: {ex.Message}");
        }

        return token;
    }

    public async Task<bool> VerifyResetTokenAsync(string token)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.ResetPasswordToken == token);
        if (user == null || user.ResetPasswordTokenExpiry < DateTime.UtcNow)
            return false;
            
        return true;
    }

    public async Task ResetPasswordAsync(string token, string newPassword)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.ResetPasswordToken == token);
        if (user == null)
            throw new Exception("Invalid or expired token.");
            
        if (user.ResetPasswordTokenExpiry < DateTime.UtcNow)
            throw new Exception("Token has expired. Please request a new password reset.");

        user.PasswordHash = PasswordHelper.Hash(newPassword);
        user.ResetPasswordToken = null;
        user.ResetPasswordTokenExpiry = null;
        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;

        await _db.SaveChangesAsync();
    }
}
