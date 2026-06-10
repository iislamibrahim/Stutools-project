using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StudentsTools.API.Data;
using StudentsTools.API.Endpoints;
using StudentsTools.API.Helpers;
using StudentsTools.API.Middleware;
using StudentsTools.API.Services;

var builder = WebApplication.CreateBuilder(args);

// ── JSON Options ──────────────────────────────────────────────────────────────
builder.Services.Configure<Microsoft.AspNetCore.Http.Json.JsonOptions>(options =>
{
    options.SerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// ── Database ──────────────────────────────────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── JWT Authentication ────────────────────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("JWT Key is not configured.");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer           = true,
            ValidateAudience         = true,
            ValidateLifetime         = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer              = builder.Configuration["Jwt:Issuer"],
            ValidAudience            = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// ── Swagger ───────────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title       = "Students Tools API",
        Version     = "v1",
        Description = "Tool-swapping platform for university students"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Enter your JWT token."
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// ── CORS ──────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

// ── Services (DI) ─────────────────────────────────────────────────────────────
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<JwtHelper>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<ToolService>();
builder.Services.AddScoped<SwapRequestService>();
builder.Services.AddScoped<ReservationService>();
builder.Services.AddScoped<MessageService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<DisputeService>();
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<PointTransactionService>();
builder.Services.AddScoped<FeaturedListingService>();
builder.Services.AddScoped<PremiumSubscriptionService>();
builder.Services.AddScoped<SearchService>();
builder.Services.AddScoped<ToolRequestBoardService>();
builder.Services.AddScoped<VerificationService>();
builder.Services.AddScoped<PaymentService>();
builder.Services.AddScoped<SupportService>();
builder.Services.AddScoped<AnalyticsService>();
builder.Services.AddScoped<AdminLogService>();
builder.Services.AddScoped<MatchingService>();
builder.Services.AddScoped<NotificationService>();
builder.Services.AddHostedService<ReservationExpirationService>();
builder.Services.AddSignalR();
// ── Build ─────────────────────────────────────────────────────────────────────
var app = builder.Build();

// ── Seed database on startup ──────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await DatabaseSeeder.SeedAsync(db);
}

// ── Middleware Pipeline ───────────────────────────────────────────────────────
app.UseGlobalExceptionHandler();
app.UseMiddleware<StudentsTools.Middleware.SqlInjectionProtectionMiddleware>();
app.UseMiddleware<StudentsTools.Middleware.XssProtectionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Students Tools API v1");
        c.RoutePrefix = string.Empty;
    });
}

app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();
// app.UseHttpsRedirection();
app.UseStaticFiles();

// Ensure wwwroot/uploads exists
var uploadsDir = Path.Combine(builder.Environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
if (!Directory.Exists(uploadsDir))
{
    Directory.CreateDirectory(uploadsDir);
}

// ── Endpoints ─────────────────────────────────────────────────────────────────
app.MapAuthEndpoints();
app.MapUniversityEndpoints();
app.MapUserEndpoints();
app.MapToolEndpoints();
app.MapSwapRequestEndpoints();
app.MapAnalyticsEndpoints();
app.MapAdminEndpoints();
app.MapSupportEndpoints();
app.MapHelpEndpoints();
app.MapAdminSupportEndpoints();
app.MapFeaturedListingEndpoints();
app.MapPremiumSubscriptionEndpoints();
app.MapSearchEndpoints();
app.MapUploadEndpoints();
app.MapToolRequestBoardEndpoints();
app.MapReservationEndpoints();
app.MapMessageEndpoints();
app.MapReviewEndpoints();
app.MapDisputeEndpoints();
app.MapNotificationEndpoints();
app.MapPointTransactionEndpoints();
app.MapWalletEndpoints();
app.MapPaymentEndpoints();
app.MapVerificationEndpoints();
app.MapMatchEndpoints();
app.MapHub<StudentsTools.API.Hubs.NotificationHub>("/hubs/notifications");
// ── Health check ──────────────────────────────────────────────────────────────
app.MapGet("/health", () => Results.Ok(new { status = "ok", timestamp = DateTime.UtcNow }))
   .WithTags("Health")
   .WithSummary("Health check");

app.Run();
