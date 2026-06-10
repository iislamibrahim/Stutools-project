using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Models;

namespace StudentsTools.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // ── DbSets ────────────────────────────────────────────────────────────
    public DbSet<University>          Universities          { get; set; }
    public DbSet<User>                Users                 { get; set; }
    public DbSet<Category>            Categories            { get; set; }
    public DbSet<Tool>                Tools                 { get; set; }
    public DbSet<SwapRequest>         SwapRequests          { get; set; }
    public DbSet<Reservation>         Reservations          { get; set; }
    public DbSet<Message>             Messages              { get; set; }
    public DbSet<Review>              Reviews               { get; set; }
    public DbSet<Notification>        Notifications         { get; set; }
    public DbSet<PointTransaction>    PointTransactions     { get; set; }
    public DbSet<PremiumSubscription> PremiumSubscriptions  { get; set; }
    public DbSet<FeaturedListing>     FeaturedListings      { get; set; }
    public DbSet<Dispute>             Disputes              { get; set; }
    public DbSet<ToolRequestBoardPost> ToolRequestBoardPosts { get; set; }
    public DbSet<PlatformSetting>     PlatformSettings      { get; set; }
    public DbSet<AdminActivityLog>    AdminActivityLogs     { get; set; }
    public DbSet<PaymentEscrow>       PaymentEscrows        { get; set; }
    public DbSet<CashTransaction>     CashTransactions      { get; set; }
    public DbSet<WithdrawalRequest>   WithdrawalRequests    { get; set; }
    public DbSet<Verification>        Verifications         { get; set; }
    public DbSet<Payment>             Payments              { get; set; }
    public DbSet<SupportTicket>       SupportTickets        { get; set; }
    public DbSet<MatchScoreCache>     MatchScoreCaches      { get; set; }
    public DbSet<EmailVerification>   EmailVerifications    { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── University ────────────────────────────────────────────────────
        modelBuilder.Entity<University>(e =>
        {
            e.HasIndex(u => u.UniversityName).IsUnique();
        });

        // ── User ──────────────────────────────────────────────────────────
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.NationalId).IsUnique();

            e.Property(u => u.Role)
             .HasDefaultValue("student");

            e.Property(u => u.AccountType)
             .HasDefaultValue("free");

            e.HasCheckConstraint("CK_users_email",    "email LIKE '%@%.%'");
            e.HasCheckConstraint("CK_users_role",     "role IN ('student','administrator','owner')");
            e.HasCheckConstraint("CK_users_account",  "account_type IN ('free','premium')");
            e.HasCheckConstraint("CK_users_points",   "points_balance >= 0");
            e.HasCheckConstraint("CK_users_rating",   "rating_average BETWEEN 0 AND 5");

            // One university → many users
            e.HasOne(u => u.University)
             .WithMany(uni => uni.Users)
             .HasForeignKey(u => u.UniversityId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── Tool ──────────────────────────────────────────────────────────
        modelBuilder.Entity<Tool>(e =>
        {
            e.HasCheckConstraint("CK_tools_condition",
                "item_condition IN ('new','like_new','good','fair','used')");
            e.HasCheckConstraint("CK_tools_status",
                "availability_status IN ('available','reserved','swapped','inactive','free_item')");
            e.HasCheckConstraint("CK_tools_point_value",  "point_value >= 0");
            e.HasCheckConstraint("CK_tools_cash_price",   "cash_price IS NULL OR cash_price >= 0");

            e.HasOne(t => t.Owner)
             .WithMany(u => u.OwnedTools)
             .HasForeignKey(t => t.OwnerUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(t => t.Category)
             .WithMany(c => c.Tools)
             .HasForeignKey(t => t.CategoryId)
             .OnDelete(DeleteBehavior.Restrict);

            // Index matching SQL schema
            e.HasIndex(t => t.OwnerUserId).HasDatabaseName("idx_tools_owner");
        });

        // ── SwapRequest ───────────────────────────────────────────────────
        modelBuilder.Entity<SwapRequest>(e =>
        {
            e.HasCheckConstraint("CK_swap_status",
                "request_status IN ('pending','accepted','declined','cancelled','completed')");
            e.HasCheckConstraint("CK_swap_points",  "offered_points >= 0");
            e.HasCheckConstraint("CK_swap_cash",    "offered_cash >= 0");

            e.HasOne(s => s.Requester)
             .WithMany(u => u.SwapRequests)
             .HasForeignKey(s => s.RequesterUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(s => s.Tool)
             .WithMany(t => t.SwapRequests)
             .HasForeignKey(s => s.ToolId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasIndex(s => s.ToolId).HasDatabaseName("idx_swap_tool");
        });

        // ── Reservation ───────────────────────────────────────────────────
        modelBuilder.Entity<Reservation>(e =>
        {
            e.HasCheckConstraint("CK_reservation_status",
                "status IN ('pending','active','expired','cancelled','declined')");
            e.HasCheckConstraint("CK_reservation_dates", "end_date > start_date");
            e.HasCheckConstraint("CK_reservation_points", "points_held >= 0");
            e.HasCheckConstraint("CK_reservation_fee", "cancellation_fee >= 0");

            e.HasOne(r => r.Tool)
             .WithMany()
             .HasForeignKey(r => r.ToolId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Reserver)
             .WithMany()
             .HasForeignKey(r => r.ReserverId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Owner)
             .WithMany()
             .HasForeignKey(r => r.OwnerId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── Message ───────────────────────────────────────────────────────
        modelBuilder.Entity<Message>(e =>
        {
            e.HasCheckConstraint("CK_message_self", "sender_user_id <> receiver_user_id");

            e.HasOne(m => m.SwapRequest)
             .WithMany(s => s.Messages)
             .HasForeignKey(m => m.RequestId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(m => m.Sender)
             .WithMany(u => u.SentMessages)
             .HasForeignKey(m => m.SenderUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(m => m.Receiver)
             .WithMany(u => u.ReceivedMessages)
             .HasForeignKey(m => m.ReceiverUserId)
             .OnDelete(DeleteBehavior.NoAction);

            e.HasIndex(m => m.RequestId).HasDatabaseName("idx_messages_request");
        });

        // ── Review ────────────────────────────────────────────────────────
        modelBuilder.Entity<Review>(e =>
        {
            e.HasCheckConstraint("CK_review_rating", "rating_value BETWEEN 1 AND 5");

            // Unique: one review per reviewer per request
            e.HasIndex(r => new { r.RequestId, r.ReviewerUserId }).IsUnique();

            e.HasOne(r => r.SwapRequest)
             .WithMany(s => s.Reviews)
             .HasForeignKey(r => r.RequestId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Reviewer)
             .WithMany(u => u.ReviewsGiven)
             .HasForeignKey(r => r.ReviewerUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.ReviewedUser)
             .WithMany(u => u.ReviewsReceived)
             .HasForeignKey(r => r.ReviewedUserId)
             .OnDelete(DeleteBehavior.NoAction);
        });

        // ── Notification ──────────────────────────────────────────────────
        modelBuilder.Entity<Notification>(e =>
        {
            e.HasOne(n => n.User)
             .WithMany(u => u.Notifications)
             .HasForeignKey(n => n.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── PointTransaction ──────────────────────────────────────────────
        modelBuilder.Entity<PointTransaction>(e =>
        {
            e.HasCheckConstraint("CK_point_type",
                "transaction_type IN ('earn','redeem','bonus','withdrawal','adjustment')");
            e.HasCheckConstraint("CK_point_amount", "points_amount <> 0");

            e.HasOne(p => p.User)
             .WithMany(u => u.PointTransactions)
             .HasForeignKey(p => p.UserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(p => p.SwapRequest)
             .WithMany(s => s.PointTransactions)
             .HasForeignKey(p => p.RequestId)
             .IsRequired(false)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── PremiumSubscription ───────────────────────────────────────────
        modelBuilder.Entity<PremiumSubscription>(e =>
        {
            e.HasCheckConstraint("CK_sub_status",
                "subscription_status IN ('active','expired','cancelled')");
            e.HasCheckConstraint("CK_sub_payment",  "payment_amount >= 0");
            e.HasCheckConstraint("CK_sub_dates",    "end_date >= start_date");

            e.HasOne(p => p.User)
             .WithMany(u => u.PremiumSubscriptions)
             .HasForeignKey(p => p.UserId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── FeaturedListing ───────────────────────────────────────────────
        modelBuilder.Entity<FeaturedListing>(e =>
        {
            e.HasCheckConstraint("CK_featured_fee",   "boost_fee >= 0");
            e.HasCheckConstraint("CK_featured_dates", "end_date >= start_date");

            e.HasOne(f => f.Tool)
             .WithMany(t => t.FeaturedListings)
             .HasForeignKey(f => f.ToolId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(f => f.User)
             .WithMany(u => u.FeaturedListings)
             .HasForeignKey(f => f.UserId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── ToolRequestBoardPost ──────────────────────────────────────────
        modelBuilder.Entity<ToolRequestBoardPost>(e =>
        {
            e.HasCheckConstraint("CK_trb_urgency", "urgency IN ('low','medium','urgent')");
            e.HasCheckConstraint("CK_trb_status", "status IN ('active','fulfilled','expired')");

            e.HasOne(p => p.User)
             .WithMany()
             .HasForeignKey(p => p.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(p => p.Category)
             .WithMany()
             .HasForeignKey(p => p.CategoryId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── AdminActivityLog ──────────────────────────────────────────────
        modelBuilder.Entity<AdminActivityLog>(e =>
        {
            e.HasOne(a => a.AdminUser)
             .WithMany()
             .HasForeignKey(a => a.AdminUserId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── PaymentEscrow ─────────────────────────────────────────────────
        modelBuilder.Entity<PaymentEscrow>(e =>
        {
            e.HasCheckConstraint("CK_escrow_amount", "amount >= 0");
            e.HasCheckConstraint("CK_escrow_fee", "platform_fee >= 0");
            e.HasCheckConstraint("CK_escrow_status", "status IN ('pending','released','refunded','disputed')");
            e.HasCheckConstraint("CK_escrow_method", "payment_method IN ('visa','fawry','vodafone','instapay')");

            e.HasOne(p => p.BuyerUser)
             .WithMany(u => u.EscrowsAsBuyer)
             .HasForeignKey(p => p.BuyerUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(p => p.SellerUser)
             .WithMany(u => u.EscrowsAsSeller)
             .HasForeignKey(p => p.SellerUserId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(p => p.SwapRequest)
             .WithMany()
             .HasForeignKey(p => p.SwapRequestId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ── CashTransaction ───────────────────────────────────────────────
        modelBuilder.Entity<CashTransaction>(e =>
        {
            e.HasCheckConstraint("CK_cash_type", "transaction_type IN ('earned','withdrawn','refunded','converted_from_points','fee')");

            e.HasOne(c => c.User)
             .WithMany(u => u.CashTransactions)
             .HasForeignKey(c => c.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── WithdrawalRequest ─────────────────────────────────────────────
        modelBuilder.Entity<WithdrawalRequest>(e =>
        {
            e.HasCheckConstraint("CK_withdrawal_amount", "amount >= 50");
            e.HasCheckConstraint("CK_withdrawal_status", "status IN ('pending','processed','rejected')");
            e.HasCheckConstraint("CK_withdrawal_method", "method IN ('bank','vodafone','instapay','fawry')");

            e.HasOne(w => w.User)
             .WithMany(u => u.WithdrawalRequests)
             .HasForeignKey(w => w.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── SupportTicket ─────────────────────────────────────────────────
        modelBuilder.Entity<SupportTicket>(e =>
        {
            e.HasCheckConstraint("CK_support_ticket_status", "status IN ('open','in_progress','resolved')");

            e.HasOne(t => t.User)
             .WithMany()
             .HasForeignKey(t => t.UserId)
             .OnDelete(DeleteBehavior.SetNull);
        });

        // ── MatchScoreCache ───────────────────────────────────────────────
        modelBuilder.Entity<MatchScoreCache>(e =>
        {
            e.HasIndex(m => new { m.UserId, m.ToolId }).IsUnique();
            
            e.HasOne(m => m.User)
             .WithMany()
             .HasForeignKey(m => m.UserId)
             .OnDelete(DeleteBehavior.Cascade);
             
            e.HasOne(m => m.Tool)
             .WithMany()
             .HasForeignKey(m => m.ToolId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // Seed comprehensive data
        modelBuilder.SeedCompleteData();
    }
}
