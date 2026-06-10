# Students Tools API — Final Setup Checklist

## 1. Prerequisites
- [x] .NET 8 SDK installed → `dotnet --version`
- [x] SQL Server running (local or remote)
- [x] Visual Studio 2022 or VS Code with C# extension

---

## 2. Configure appsettings.json

Open `appsettings.json` and update these two sections:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=Students_Tools;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "YOUR_SUPER_SECRET_KEY_MIN_32_CHARS_LONG!!",
    "Issuer": "StudentsToolsAPI",
    "Audience": "StudentsToolsClient",
    "ExpiresInMinutes": 1440
  }
}
```

> ⚠️ JWT Key must be at least 32 characters. Use a random string generator.

---

## 3. Restore NuGet Packages

```bash
dotnet restore
```

Packages installed:
- `Microsoft.EntityFrameworkCore.SqlServer`
- `Microsoft.EntityFrameworkCore.Tools`
- `Microsoft.AspNetCore.Authentication.JwtBearer`
- `BCrypt.Net-Next`
- `Swashbuckle.AspNetCore`

---

## 4. Create & Apply Migration

```bash
# Create the initial migration
dotnet ef migrations add InitialCreate

# Apply migration to database (creates all tables)
dotnet ef database update
```

> ✅ On startup, the app also calls `MigrateAsync()` automatically,
> so the DB will always be up to date when you run the app.

---

## 5. Run the Application

```bash
dotnet run
```

The app will:
1. Apply any pending migrations
2. Seed universities (10 Egyptian universities)
3. Seed categories (10 tool categories)
4. Start the API

---

## 6. Open Swagger UI

Navigate to: **`http://localhost:{PORT}/`**  
(Swagger is served at root in development)

Or: `http://localhost:{PORT}/swagger`

---

## 7. First API Calls — Quick Test Flow

### Step 1 — Register
```
POST /api/auth/register
{
  "universityId": 1,
  "firstName": "Ahmed",
  "lastName": "Khaled",
  "email": "ahmed@test.com",
  "password": "secret123",
  "nationalId": "30101011234999",
  "phoneNumber": "01012345678"
}
```

### Step 2 — Copy the token from response
```json
{ "token": "eyJhbGci..." }
```

### Step 3 — Authorize in Swagger
Click 🔒 **Authorize** → paste the token → click Authorize

### Step 4 — Create a Tool
```
POST /api/tools
{
  "categoryId": 1,
  "title": "Digital Multimeter",
  "description": "Great condition, barely used",
  "itemCondition": "good",
  "pointValue": 80,
  "cashPrice": 800,
  "availabilityStatus": "available",
  "locationText": "Nasr City"
}
```

### Step 5 — Search
```
GET /api/search/tools?keyword=multimeter&sortBy=newest
```

---

## 8. Full Endpoint Reference

| Tag                  | Routes |
|----------------------|--------|
| Auth                 | POST /api/auth/register, /login |
| Users                | GET/PUT /api/users/me, GET /api/users/{id} |
| Tools                | GET/POST/PUT/DELETE /api/tools |
| Search               | GET /api/search/tools |
| Swap Requests        | /api/swap-requests (incoming/outgoing/respond/cancel/complete) |
| Reservations         | /api/reservations |
| Messages             | /api/messages |
| Reviews              | /api/reviews |
| Notifications        | /api/notifications |
| Points               | /api/points/balance, /history |
| Featured Listings    | /api/featured |
| Premium Subscriptions| /api/subscriptions |
| Health               | GET /health |

---

## 9. Project Folder Structure

```
StudentsTools.API/
├── Data/
│   ├── AppDbContext.cs
│   └── DatabaseSeeder.cs
├── DTOs/
│   ├── Auth/AuthDtos.cs
│   ├── Dtos.cs
│   └── FeaturedAndSubscriptionDtos.cs
├── Endpoints/
│   ├── AuthEndpoints.cs
│   ├── ToolEndpoints.cs
│   ├── UserEndpoints.cs
│   ├── OtherEndpoints.cs
│   ├── FeaturedAndSubscriptionEndpoints.cs
│   └── SearchEndpoints.cs
├── Helpers/
│   ├── JwtHelper.cs
│   ├── PasswordHelper.cs
│   ├── ClaimsHelper.cs
│   └── ValidationHelper.cs
├── Middleware/
│   └── GlobalExceptionMiddleware.cs
├── Models/
│   ├── University.cs, User.cs, Category.cs, Tool.cs
│   ├── SwapRequest.cs, Reservation.cs, Message.cs
│   ├── Review.cs, Notification.cs, PointTransaction.cs
│   ├── PremiumSubscription.cs, FeaturedListing.cs
├── Services/
│   ├── AuthService.cs
│   ├── UserService.cs
│   ├── ToolService.cs
│   ├── SwapRequestService.cs
│   ├── OtherServices.cs
│   ├── FeaturedAndSubscriptionServices.cs
│   └── SearchService.cs
├── Program.cs
├── appsettings.json
└── StudentsTools.API.csproj
```

---

## 10. Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| `JWT Key not configured` | Check `appsettings.json` Jwt:Key is set |
| `Cannot connect to SQL Server` | Check connection string + SQL Server is running |
| `dotnet ef not found` | Run `dotnet tool install --global dotnet-ef` |
| `Migration already exists` | Delete the `Migrations/` folder and re-run |
| `401 Unauthorized` | Token expired or missing — re-login |
| `403 Forbidden` | Logged-in user doesn't own the resource |
