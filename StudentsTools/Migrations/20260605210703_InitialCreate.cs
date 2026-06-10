using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace StudentsTools.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "categories",
                columns: table => new
                {
                    category_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    category_name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    description = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_categories", x => x.category_id);
                });

            migrationBuilder.CreateTable(
                name: "email_verifications",
                columns: table => new
                {
                    id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    email = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    otp = table.Column<string>(type: "nvarchar(6)", maxLength: 6, nullable: false),
                    expires_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_email_verifications", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "platform_settings",
                columns: table => new
                {
                    setting_key = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    setting_value = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_platform_settings", x => x.setting_key);
                });

            migrationBuilder.CreateTable(
                name: "universities",
                columns: table => new
                {
                    university_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    university_name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    city = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_universities", x => x.university_id);
                });

            migrationBuilder.CreateTable(
                name: "users",
                columns: table => new
                {
                    user_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    university_id = table.Column<int>(type: "int", nullable: true),
                    first_name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    last_name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    email = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    password_hash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    national_id = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    phone_number = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    role = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false, defaultValue: "student"),
                    account_type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false, defaultValue: "free"),
                    points_balance = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    cash_balance = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    is_wallet_frozen = table.Column<bool>(type: "bit", nullable: false),
                    rating_average = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    is_verified = table.Column<bool>(type: "bit", nullable: false),
                    verification_status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    id_verification_image_url = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    complaints_against_count = table.Column<int>(type: "int", nullable: false),
                    is_active = table.Column<bool>(type: "bit", nullable: false),
                    is_trusted_seller = table.Column<bool>(type: "bit", nullable: false),
                    failed_login_attempts = table.Column<int>(type: "int", nullable: false),
                    reset_password_token = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    reset_password_token_expiry = table.Column<DateTime>(type: "datetime2", nullable: true),
                    lockout_end = table.Column<DateTime>(type: "datetime2", nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    user_type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    faculty_name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    academic_year = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    field_of_work = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    job_title = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    verification_badge = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    stripe_customer_id = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    stripe_subscription_id = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    stripe_connect_account_id = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    premium_expiry_date = table.Column<DateTime>(type: "datetime2", nullable: true),
                    location_lat = table.Column<double>(type: "float", nullable: true),
                    location_lng = table.Column<double>(type: "float", nullable: true),
                    location_updated_at = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_users", x => x.user_id);
                    table.CheckConstraint("CK_users_account", "account_type IN ('free','premium')");
                    table.CheckConstraint("CK_users_email", "email LIKE '%@%.%'");
                    table.CheckConstraint("CK_users_points", "points_balance >= 0");
                    table.CheckConstraint("CK_users_rating", "rating_average BETWEEN 0 AND 5");
                    table.CheckConstraint("CK_users_role", "role IN ('student','administrator','owner')");
                    table.ForeignKey(
                        name: "FK_users_universities_university_id",
                        column: x => x.university_id,
                        principalTable: "universities",
                        principalColumn: "university_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "admin_activity_logs",
                columns: table => new
                {
                    log_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    admin_user_id = table.Column<int>(type: "int", nullable: false),
                    action_type = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    target_id = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    target_details = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_admin_activity_logs", x => x.log_id);
                    table.ForeignKey(
                        name: "FK_admin_activity_logs_users_admin_user_id",
                        column: x => x.admin_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "cash_transactions",
                columns: table => new
                {
                    transaction_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    transaction_type = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    reference_id = table.Column<int>(type: "int", nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_cash_transactions", x => x.transaction_id);
                    table.CheckConstraint("CK_cash_type", "transaction_type IN ('earned','withdrawn','refunded','converted_from_points','fee')");
                    table.ForeignKey(
                        name: "FK_cash_transactions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "notifications",
                columns: table => new
                {
                    notification_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    link = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    is_read = table.Column<bool>(type: "bit", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_notifications", x => x.notification_id);
                    table.ForeignKey(
                        name: "FK_notifications_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "premium_subscriptions",
                columns: table => new
                {
                    subscription_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    plan_name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    payment_amount = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    subscription_status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_premium_subscriptions", x => x.subscription_id);
                    table.CheckConstraint("CK_sub_dates", "end_date >= start_date");
                    table.CheckConstraint("CK_sub_payment", "payment_amount >= 0");
                    table.CheckConstraint("CK_sub_status", "subscription_status IN ('active','expired','cancelled')");
                    table.ForeignKey(
                        name: "FK_premium_subscriptions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "support_tickets",
                columns: table => new
                {
                    ticket_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: true),
                    email = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    subject = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    admin_reply = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_support_tickets", x => x.ticket_id);
                    table.CheckConstraint("CK_support_ticket_status", "status IN ('open','in_progress','resolved')");
                    table.ForeignKey(
                        name: "FK_support_tickets_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "tool_request_board",
                columns: table => new
                {
                    post_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    item_name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    category_id = table.Column<int>(type: "int", nullable: false),
                    max_points = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    urgency = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    is_pinned = table.Column<bool>(type: "bit", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tool_request_board", x => x.post_id);
                    table.CheckConstraint("CK_trb_status", "status IN ('active','fulfilled','expired')");
                    table.CheckConstraint("CK_trb_urgency", "urgency IN ('low','medium','urgent')");
                    table.ForeignKey(
                        name: "FK_tool_request_board_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "category_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_tool_request_board_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "tools",
                columns: table => new
                {
                    tool_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    owner_user_id = table.Column<int>(type: "int", nullable: false),
                    category_id = table.Column<int>(type: "int", nullable: false),
                    title = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    item_condition = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    point_value = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    cash_price = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    availability_status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    image_url = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    location_text = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    approval_status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    rejection_reason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    reviewed_by = table.Column<int>(type: "int", nullable: true),
                    reviewed_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    accepts_points = table.Column<bool>(type: "bit", nullable: false),
                    accepts_cash = table.Column<bool>(type: "bit", nullable: false),
                    accepts_item_swap = table.Column<bool>(type: "bit", nullable: false),
                    accepts_card = table.Column<bool>(type: "bit", nullable: false),
                    swap_for = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    quantity = table.Column<int>(type: "int", nullable: false),
                    available_until = table.Column<DateTime>(type: "datetime2", nullable: true),
                    university_id = table.Column<int>(type: "int", nullable: true),
                    faculty_name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    condition_notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    location_lat = table.Column<double>(type: "float", nullable: true),
                    location_lng = table.Column<double>(type: "float", nullable: true),
                    location_address = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    additional_images = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tools", x => x.tool_id);
                    table.CheckConstraint("CK_tools_cash_price", "cash_price IS NULL OR cash_price >= 0");
                    table.CheckConstraint("CK_tools_condition", "item_condition IN ('new','like_new','good','fair','used')");
                    table.CheckConstraint("CK_tools_point_value", "point_value >= 0");
                    table.CheckConstraint("CK_tools_status", "availability_status IN ('available','reserved','swapped','inactive','free_item')");
                    table.ForeignKey(
                        name: "FK_tools_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "category_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_tools_universities_university_id",
                        column: x => x.university_id,
                        principalTable: "universities",
                        principalColumn: "university_id");
                    table.ForeignKey(
                        name: "FK_tools_users_owner_user_id",
                        column: x => x.owner_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "verifications",
                columns: table => new
                {
                    verification_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    user_type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    id_image_front = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    id_image_back = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    uni_id_image = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    rejection_reason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    reviewed_by = table.Column<int>(type: "int", nullable: true),
                    reviewed_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    submitted_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_verifications", x => x.verification_id);
                    table.ForeignKey(
                        name: "FK_verifications_users_reviewed_by",
                        column: x => x.reviewed_by,
                        principalTable: "users",
                        principalColumn: "user_id");
                    table.ForeignKey(
                        name: "FK_verifications_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "withdrawal_requests",
                columns: table => new
                {
                    withdrawal_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    method = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    account_details = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    admin_notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    processed_at = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_withdrawal_requests", x => x.withdrawal_id);
                    table.CheckConstraint("CK_withdrawal_amount", "amount >= 50");
                    table.CheckConstraint("CK_withdrawal_method", "method IN ('bank','vodafone','instapay','fawry')");
                    table.CheckConstraint("CK_withdrawal_status", "status IN ('pending','processed','rejected')");
                    table.ForeignKey(
                        name: "FK_withdrawal_requests_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "featured_listings",
                columns: table => new
                {
                    featured_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    tool_id = table.Column<int>(type: "int", nullable: false),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    click_count = table.Column<int>(type: "int", nullable: false),
                    boost_fee = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_featured_listings", x => x.featured_id);
                    table.CheckConstraint("CK_featured_dates", "end_date >= start_date");
                    table.CheckConstraint("CK_featured_fee", "boost_fee >= 0");
                    table.ForeignKey(
                        name: "FK_featured_listings_tools_tool_id",
                        column: x => x.tool_id,
                        principalTable: "tools",
                        principalColumn: "tool_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_featured_listings_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "match_score_cache",
                columns: table => new
                {
                    id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    tool_id = table.Column<int>(type: "int", nullable: false),
                    overall_score = table.Column<int>(type: "int", nullable: false),
                    location_score = table.Column<int>(type: "int", nullable: false),
                    fairness_score = table.Column<int>(type: "int", nullable: false),
                    trust_score = table.Column<int>(type: "int", nullable: false),
                    compatibility_score = table.Column<int>(type: "int", nullable: false),
                    distance_km = table.Column<double>(type: "float", nullable: true),
                    price_difference = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    cached_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_match_score_cache", x => x.id);
                    table.ForeignKey(
                        name: "FK_match_score_cache_tools_tool_id",
                        column: x => x.tool_id,
                        principalTable: "tools",
                        principalColumn: "tool_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_match_score_cache_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "reservations",
                columns: table => new
                {
                    reservation_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    tool_id = table.Column<int>(type: "int", nullable: false),
                    reserver_id = table.Column<int>(type: "int", nullable: false),
                    owner_id = table.Column<int>(type: "int", nullable: false),
                    start_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    end_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    points_held = table.Column<int>(type: "int", nullable: false),
                    cancellation_fee = table.Column<int>(type: "int", nullable: false),
                    notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reservations", x => x.reservation_id);
                    table.CheckConstraint("CK_reservation_dates", "end_date > start_date");
                    table.CheckConstraint("CK_reservation_fee", "cancellation_fee >= 0");
                    table.CheckConstraint("CK_reservation_points", "points_held >= 0");
                    table.CheckConstraint("CK_reservation_status", "status IN ('pending','active','expired','cancelled','declined')");
                    table.ForeignKey(
                        name: "FK_reservations_tools_tool_id",
                        column: x => x.tool_id,
                        principalTable: "tools",
                        principalColumn: "tool_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_reservations_users_owner_id",
                        column: x => x.owner_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_reservations_users_reserver_id",
                        column: x => x.reserver_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "swap_requests",
                columns: table => new
                {
                    request_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    requester_user_id = table.Column<int>(type: "int", nullable: false),
                    tool_id = table.Column<int>(type: "int", nullable: false),
                    offered_points = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    offered_cash = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    offered_item_image_url = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    request_status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    request_message = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    requested_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    responded_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    owner_confirmed = table.Column<bool>(type: "bit", nullable: false),
                    requester_confirmed = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_swap_requests", x => x.request_id);
                    table.CheckConstraint("CK_swap_cash", "offered_cash >= 0");
                    table.CheckConstraint("CK_swap_points", "offered_points >= 0");
                    table.CheckConstraint("CK_swap_status", "request_status IN ('pending','accepted','declined','cancelled','completed')");
                    table.ForeignKey(
                        name: "FK_swap_requests_tools_tool_id",
                        column: x => x.tool_id,
                        principalTable: "tools",
                        principalColumn: "tool_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_swap_requests_users_requester_user_id",
                        column: x => x.requester_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "disputes",
                columns: table => new
                {
                    dispute_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<int>(type: "int", nullable: false),
                    reported_by_user_id = table.Column<int>(type: "int", nullable: false),
                    reason = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    evidence_image_url = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    resolution_notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    compensation_amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    resolved_at = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_disputes", x => x.dispute_id);
                    table.ForeignKey(
                        name: "FK_disputes_swap_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_disputes_users_reported_by_user_id",
                        column: x => x.reported_by_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "messages",
                columns: table => new
                {
                    message_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<int>(type: "int", nullable: false),
                    sender_user_id = table.Column<int>(type: "int", nullable: false),
                    receiver_user_id = table.Column<int>(type: "int", nullable: false),
                    message_body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    sent_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    is_read = table.Column<bool>(type: "bit", nullable: false),
                    image_url = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_messages", x => x.message_id);
                    table.CheckConstraint("CK_message_self", "sender_user_id <> receiver_user_id");
                    table.ForeignKey(
                        name: "FK_messages_swap_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_messages_users_receiver_user_id",
                        column: x => x.receiver_user_id,
                        principalTable: "users",
                        principalColumn: "user_id");
                    table.ForeignKey(
                        name: "FK_messages_users_sender_user_id",
                        column: x => x.sender_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "payment_escrows",
                columns: table => new
                {
                    escrow_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    swap_request_id = table.Column<int>(type: "int", nullable: false),
                    buyer_user_id = table.Column<int>(type: "int", nullable: false),
                    seller_user_id = table.Column<int>(type: "int", nullable: false),
                    amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    platform_fee = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    payment_method = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    reference_id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_payment_escrows", x => x.escrow_id);
                    table.CheckConstraint("CK_escrow_amount", "amount >= 0");
                    table.CheckConstraint("CK_escrow_fee", "platform_fee >= 0");
                    table.CheckConstraint("CK_escrow_method", "payment_method IN ('visa','fawry','vodafone','instapay')");
                    table.CheckConstraint("CK_escrow_status", "status IN ('pending','released','refunded','disputed')");
                    table.ForeignKey(
                        name: "FK_payment_escrows_swap_requests_swap_request_id",
                        column: x => x.swap_request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_payment_escrows_users_buyer_user_id",
                        column: x => x.buyer_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_payment_escrows_users_seller_user_id",
                        column: x => x.seller_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "payments",
                columns: table => new
                {
                    payment_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    swap_request_id = table.Column<int>(type: "int", nullable: true),
                    type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    currency = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    stripe_payment_intent_id = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    stripe_subscription_id = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_payments", x => x.payment_id);
                    table.ForeignKey(
                        name: "FK_payments_swap_requests_swap_request_id",
                        column: x => x.swap_request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id");
                    table.ForeignKey(
                        name: "FK_payments_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "point_transactions",
                columns: table => new
                {
                    transaction_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<int>(type: "int", nullable: false),
                    request_id = table.Column<int>(type: "int", nullable: true),
                    transaction_type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    points_amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    transaction_note = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_point_transactions", x => x.transaction_id);
                    table.CheckConstraint("CK_point_amount", "points_amount <> 0");
                    table.CheckConstraint("CK_point_type", "transaction_type IN ('earn','redeem','bonus','withdrawal','adjustment')");
                    table.ForeignKey(
                        name: "FK_point_transactions_swap_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_point_transactions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "reviews",
                columns: table => new
                {
                    review_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<int>(type: "int", nullable: false),
                    reviewer_user_id = table.Column<int>(type: "int", nullable: false),
                    reviewed_user_id = table.Column<int>(type: "int", nullable: false),
                    rating_value = table.Column<int>(type: "int", nullable: false),
                    review_comment = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reviews", x => x.review_id);
                    table.CheckConstraint("CK_review_rating", "rating_value BETWEEN 1 AND 5");
                    table.ForeignKey(
                        name: "FK_reviews_swap_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "swap_requests",
                        principalColumn: "request_id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_reviews_users_reviewed_user_id",
                        column: x => x.reviewed_user_id,
                        principalTable: "users",
                        principalColumn: "user_id");
                    table.ForeignKey(
                        name: "FK_reviews_users_reviewer_user_id",
                        column: x => x.reviewer_user_id,
                        principalTable: "users",
                        principalColumn: "user_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "categories",
                columns: new[] { "category_id", "category_name", "description" },
                values: new object[,]
                {
                    { 1, "Engineering", "Tools used by engineering students" },
                    { 2, "Applied Arts", "Drawing and design materials" },
                    { 3, "Medicine & Pharmacy", "Medical tools and kits" },
                    { 4, "Architecture", "Architecture tools" },
                    { 5, "Science & Lab", "Science tools" },
                    { 6, "IT & Computing", "IT tools" }
                });

            migrationBuilder.InsertData(
                table: "universities",
                columns: new[] { "university_id", "city", "created_at", "university_name" },
                values: new object[,]
                {
                    { 1, "Cairo", new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(3967), "Ain Shams University" },
                    { 2, "Giza", new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(3971), "Cairo University" },
                    { 3, "Cairo", new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(3972), "Helwan University" }
                });

            migrationBuilder.InsertData(
                table: "users",
                columns: new[] { "user_id", "academic_year", "account_type", "cash_balance", "complaints_against_count", "created_at", "email", "faculty_name", "failed_login_attempts", "field_of_work", "first_name", "id_verification_image_url", "is_active", "is_trusted_seller", "is_verified", "is_wallet_frozen", "job_title", "last_name", "location_lat", "location_lng", "location_updated_at", "lockout_end", "national_id", "password_hash", "phone_number", "points_balance", "premium_expiry_date", "rating_average", "reset_password_token", "reset_password_token_expiry", "role", "stripe_connect_account_id", "stripe_customer_id", "stripe_subscription_id", "university_id", "updated_at", "user_type", "verification_badge", "verification_status" },
                values: new object[,]
                {
                    { 1, null, "free", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "student1@uni.edu.eg", null, 0, null, "Student", "https://i.pravatar.cc/150?u=1", true, false, true, false, null, "1", null, null, null, null, "29001010000001", "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK", null, 500m, null, 0m, null, null, "student", null, null, null, 2, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4059), "student", "VerifiedStudent", "verified" },
                    { 2, null, "free", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "student2@uni.edu.eg", null, 0, null, "Student", "https://i.pravatar.cc/150?u=2", true, false, true, false, null, "2", null, null, null, null, "29001010000002", "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK", null, 500m, null, 0m, null, null, "student", null, null, null, 3, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4125), "student", "VerifiedStudent", "verified" },
                    { 3, null, "free", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "student3@uni.edu.eg", null, 0, null, "Student", "https://i.pravatar.cc/150?u=3", true, false, true, false, null, "3", null, null, null, null, "29001010000003", "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK", null, 500m, null, 0m, null, null, "student", null, null, null, 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4131), "student", "VerifiedStudent", "verified" },
                    { 4, null, "free", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "student4@uni.edu.eg", null, 0, null, "Student", "https://i.pravatar.cc/150?u=4", true, false, true, false, null, "4", null, null, null, null, "29001010000004", "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK", null, 500m, null, 0m, null, null, "student", null, null, null, 2, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4135), "student", "VerifiedStudent", "verified" },
                    { 5, null, "free", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "student5@uni.edu.eg", null, 0, null, "Student", "https://i.pravatar.cc/150?u=5", true, false, true, false, null, "5", null, null, null, null, "29001010000005", "$2a$11$vLvkFzpkPjyV6Vixl9BMw.u/dgYzzOie4dOsvSlIZpCQa94IsvpEK", null, 500m, null, 0m, null, null, "student", null, null, null, 3, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4140), "student", "VerifiedStudent", "verified" },
                    { 100, null, "premium", 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@stutools.com", null, 0, null, "Platform", null, true, false, true, false, null, "Admin", null, null, null, null, "00000000000000", "$2a$11$D.ySvKovXuByW.vM1Gjscu6F8QMqjlaHFKPDnQfmcfug2EXqSI0li", null, 0m, null, 0m, null, null, "administrator", null, null, null, 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(3711), "student", "Unverified", "verified" }
                });

            migrationBuilder.InsertData(
                table: "tools",
                columns: new[] { "tool_id", "accepts_card", "accepts_cash", "accepts_item_swap", "accepts_points", "additional_images", "approval_status", "availability_status", "available_until", "cash_price", "category_id", "condition_notes", "created_at", "description", "faculty_name", "image_url", "item_condition", "location_address", "location_lat", "location_lng", "location_text", "owner_user_id", "point_value", "quantity", "rejection_reason", "reviewed_at", "reviewed_by", "swap_for", "title", "university_id", "updated_at" },
                values: new object[,]
                {
                    { 1, false, true, true, true, "[]", "approved", "available", null, 650m, 1, "Minor surface marks on the back, drawing surface is pristine", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Professional A2 parallel motion drafting board in excellent condition. Perfect for engineering drawings and technical sketches. Used for one semester only.", "Engineering", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80", "like_new", null, 30.0444, 31.235700000000001, "Main Campus Library, Building A", 2, 800m, 1, null, null, null, "Scientific Calculator or Surveying Equipment", "AutoCAD Drafting Board A2", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4172) },
                    { 2, true, true, false, true, "[]", "approved", "available", null, 280m, 1, "Screen is perfect, light scratches on case", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "High-performance scientific calculator with 552 functions, spreadsheet, vector/matrix calculations. Essential for engineering students.", "Engineering", "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&q=80", "good", null, 30.045500000000001, 31.236999999999998, "Engineering Block B", 3, 300m, 1, null, null, null, null, "Casio fx-991EX Scientific Calculator", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4195) },
                    { 3, false, true, false, true, "[]", "approved", "available", null, 200m, 1, "Barely used, battery replaced recently", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Stainless steel digital vernier caliper with 0.01mm resolution. Measures internal/external dimensions and depth. Includes carrying case.", "Engineering", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80", "like_new", null, 30.044, 31.236000000000001, "Mechanical Engineering Lab", 4, 250m, 1, null, null, null, null, "Digital Vernier Caliper 150mm", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4249) },
                    { 4, true, true, true, true, "[]", "approved", "available", null, 2200m, 1, "One probe tip slightly worn, all functions work perfectly", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Rigol DS1102E 100MHz dual channel digital oscilloscope. Perfect for electronics labs. Comes with probes and USB cable.", "Engineering", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80", "good", null, 30.044799999999999, 31.236799999999999, "Electronics Lab, Floor 3", 5, 2500m, 1, null, null, null, "Multimeter or Function Generator", "Oscilloscope 2-Channel 100MHz", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4255) },
                    { 5, false, false, true, true, "[]", "approved", "available", null, null, 1, "Full set, slight wear on ruler markings", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete set including compass, protractor, set squares (30/60 & 45), scale ruler, and carrying case. Staedtler brand.", "Engineering", "https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=600&q=80", "good", null, 30.0444, 31.235700000000001, "University Campus", 1, 150m, 2, null, null, null, "Any engineering textbook", "Engineering Drawing Set Complete", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4259) },
                    { 6, false, true, false, true, "[]", "approved", "available", null, 350m, 1, "Works well, handle has some melted plastic near tip holder", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Temperature-controlled soldering station with interchangeable tips. Essential for electronics projects and circuit board work.", "Engineering", "https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=600&q=80", "fair", null, 30.0442, 31.236499999999999, "Electronics Workshop", 2, 400m, 1, null, null, null, null, "Soldering Station 60W Adjustable", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4264) },
                    { 7, true, true, true, true, "[]", "approved", "available", null, 550m, 1, "Used for one project, all components intact", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete Arduino Mega kit with breadboard, LEDs, resistors, sensors, jumper wires, LCD display, and servo motor. Great for IoT projects.", "Engineering", "https://images.unsplash.com/photo-1603732551658-5fabbcdf2b6f?w=600&q=80", "like_new", null, 30.0444, 31.235700000000001, "University Campus", 3, 600m, 1, null, null, null, "Raspberry Pi or ESP32 modules", "Arduino Mega 2560 Starter Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4267) },
                    { 8, false, true, true, true, "[]", "approved", "available", null, 450m, 2, "Cutting mat has some grooves, blades are replaced and sharp", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Fiskars professional cutting mat A2, rotary cutter, metal ruler, and precision scalpel set. Complete kit for pattern making and model work.", "Applied Arts", "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=600&q=80", "good", null, 30.0444, 31.235700000000001, "University Campus", 4, 500m, 1, null, null, null, "Fabric rolls or Sewing accessories", "Professional Cutting Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4271) },
                    { 9, false, true, false, true, "[]", "approved", "available", null, 350m, 2, "Some threads partially used, scissors are sharp", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Industrial-quality sewing kit with 120 thread colors, professional scissors, seam ripper, tailor chalk, pins, and needles in a hard case.", "Applied Arts", "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80", "good", null, 30.0444, 31.235700000000001, "University Campus", 5, 400m, 1, null, null, null, null, "Sewing Kit Pro", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4275) },
                    { 10, true, true, false, true, "[]", "approved", "available", null, 1100m, 2, "Used lightly, original packaging included, extra nibs available", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Wacom Intuos medium drawing tablet with pressure-sensitive stylus. Perfect for digital illustration and graphic design courses.", "Applied Arts", "https://images.unsplash.com/photo-1561883088-039e53143d73?w=600&q=80", "like_new", null, 30.045000000000002, 31.238, "Design Studio, Arts Building", 1, 1200m, 1, null, null, null, null, "Wacom Intuos Drawing Tablet", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4279) },
                    { 11, false, true, true, true, "[]", "approved", "available", null, 600m, 2, "About 60% paint remaining in each tube, brushes good condition", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Liquitex Basics 72 acrylic paint set with heavy body paints. Includes multiple brushes, palette, and gesso primer. Artist quality.", "Applied Arts", "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=600&q=80", "good", null, 30.045200000000001, 31.237500000000001, "Fine Arts Department", 2, 700m, 1, null, null, null, "Watercolor set or canvas boards", "Professional Acrylic Paint Set 72 Colors", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4283) },
                    { 12, true, true, true, true, "[]", "approved", "available", null, 4500m, 2, "Only 1,200 shutter count, like brand new", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "24.1MP DSLR with 18-55mm kit lens. Perfect for photography and videography courses. Includes 2 batteries, charger, and 32GB SD card.", "Applied Arts", "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=80", "like_new", null, 30.044599999999999, 31.2362, "Media Production Studio", 3, 5000m, 1, null, null, null, "Mirrorless camera or professional lighting equipment", "Canon EOS 250D DSLR Camera", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4287) },
                    { 13, false, true, true, false, "[]", "approved", "available", null, 1800m, 2, "Fabric cover has a few pin holes, adjustable mechanism works smoothly", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Professional adjustable dress form with pin-able torso on rolling stand. Size 36 bust / 28 waist / 38 hip. Ideal for fashion design students.", "Applied Arts", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80", "good", null, 30.045300000000001, 31.2378, "Fashion Design Department", 4, 0m, 1, null, null, null, "Sewing machine or fabric rolls", "Mannequin Dress Form Size M", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4291) },
                    { 14, false, true, true, true, "[]", "approved", "available", null, 1400m, 3, "Used for 2 years, no cracks, tubing soft and pliable", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "3M Littmann Classic III in navy blue. Dual-sided chest piece with tunable diaphragm. Comes with original Littmann ID tag and extra ear tips.", "Medicine", "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80", "like_new", null, 30.045999999999999, 31.239000000000001, "Medical Campus, Building 5", 5, 1500m, 1, null, null, null, "Otoscope or Blood Pressure Monitor", "Littmann Classic III Stethoscope", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4294) },
                    { 15, false, true, true, true, "[]", "approved", "available", null, 750m, 3, "Some highlighting in first 5 chapters, access code unused", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "The gold standard anatomy reference. 42nd edition with full-color illustrations. Includes online access code (unused) for 3D anatomy models.", "Medicine", "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80", "good", null, 30.046199999999999, 31.238499999999998, "Medical Library", 1, 800m, 1, null, null, null, "Any clinical medicine textbook", "Gray's Anatomy 42nd Edition", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4298) },
                    { 16, false, true, false, true, "[]", "approved", "available", null, 550m, 3, "Fully functional, battery compartment shows slight corrosion (cleaned)", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Omron M6 automatic upper arm blood pressure monitor. Clinical grade accuracy. Includes adult cuff, large cuff, and carrying case.", "Medicine", "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80", "good", null, 30.0458, 31.238800000000001, "Clinical Skills Lab", 2, 600m, 1, null, null, null, null, "Digital Blood Pressure Monitor", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4302) },
                    { 17, false, true, true, true, "[]", "approved", "available", null, 1600m, 3, "Case is worn, instruments work perfectly, light bright", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Welch Allyn diagnostic set with ophthalmoscope and otoscope handles. Complete with multiple specula sizes and hard carry case.", "Medicine", "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=600&q=80", "fair", null, 30.045999999999999, 31.239000000000001, "Medical Campus", 3, 1800m, 1, null, null, null, "Stethoscope or reflex hammer", "Ophthalmoscope & Otoscope Set", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4306) },
                    { 18, false, false, false, false, "[]", "approved", "free_item", null, null, 3, "Brand new, never used, tags still on", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "White lab coat (size L) with 2 front pockets, plus safety goggles, nitrile gloves (50 pairs), and lab notebook. New condition.", "Pharmacy", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80", "new", null, 30.0456, 31.238199999999999, "Pharmacy Building Ground Floor", 4, 0m, 3, null, null, null, null, "Pharmacy Lab Coat + Safety Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4311) },
                    { 19, false, true, false, true, "[]", "approved", "available", null, 300m, 3, "All instruments sharp and functional, case slightly worn", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete 17-piece dissection kit in vinyl roll case. Includes scalpels, forceps, scissors, probes, and pins. Stainless steel, autoclavable.", "Medicine", "https://images.unsplash.com/photo-1583912268183-a34d53ee4af7?w=600&q=80", "good", null, 30.046099999999999, 31.239100000000001, "Anatomy Department", 5, 350m, 2, null, null, null, null, "Medical Dissection Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4314) },
                    { 20, false, true, true, true, "[]", "approved", "available", null, 800m, 4, "About half of materials remaining, all tools in excellent condition", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete architectural model kit: balsa wood sheets, foam board, acrylic sheets, architectural scale ruler, cutting mat, and modeling tools.", "Architecture", "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=600&q=80", "good", null, 30.043500000000002, 31.234500000000001, "Architecture Studio, 2nd Floor", 1, 900m, 1, null, null, null, "Tracing paper rolls or drafting equipment", "Professional Model Making Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4318) },
                    { 21, false, false, true, true, "[]", "approved", "available", null, null, 4, "Templates clean and intact, no cracks or warping", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete set of 12 Letraset templates: circle, ellipse, furniture, bathroom fixtures, staircase, and symbol templates in multiple scales.", "Architecture", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80", "good", null, 30.043399999999998, 31.234300000000001, "Architecture Department", 2, 200m, 1, null, null, null, "Rolls of trace paper or drafting film", "Letraset Architectural Templates Set", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4322) },
                    { 22, false, true, false, true, "[]", "approved", "available", null, 950m, 4, "One of the leg clips is broken, stays in place fine when stationary", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A1 parallel motion drafting table with adjustable angle and height. Includes T-squares, set squares, and carry bag. Folds flat for easy transport.", "Architecture", "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=600&q=80", "fair", null, 30.0444, 31.235700000000001, "University Campus", 3, 1100m, 1, null, null, null, null, "Portable Drawing Table + Accessories", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4358) },
                    { 23, false, true, false, true, "[]", "approved", "available", null, 150m, 4, "Sealed packs, never opened", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "200-piece set of 1:100 and 1:200 scale architectural people, trees, cars, and furniture. Painted and unpainted versions included.", "Architecture", "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80", "new", null, 30.043600000000001, 31.2346, "Model Workshop", 4, 180m, 5, null, null, null, null, "Architectural Scale Model Figures Set", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4362) },
                    { 24, true, true, false, true, "[]", "approved", "available", null, 1600m, 4, "Minimal use, colors still vibrant and accurate", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Pantone Formula Guide Set (Coated + Uncoated) with 1867 solid color swatches. Essential for architecture and design presentations.", "Architecture", "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&q=80", "like_new", null, 30.043500000000002, 31.234500000000001, "Architecture Building", 5, 1800m, 1, null, null, null, null, "Pantone Color Guide Set", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4366) },
                    { 25, true, true, false, true, "[]", "approved", "available", null, 3200m, 5, "Optics clean and sharp, body has minor scratches", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "AmScope compound binocular microscope with 40x-1000x magnification. LED illumination, mechanical stage, and oil immersion lens. Includes slides.", "Science", "https://images.unsplash.com/photo-1576319155264-99536e0be1ee?w=600&q=80", "good", null, 30.047000000000001, 31.239999999999998, "Biology Lab, Science Building", 1, 3500m, 1, null, null, null, null, "Binocular Microscope 40x-1000x", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4370) },
                    { 26, false, true, true, true, "[]", "approved", "available", null, 450m, 5, "A few minor chips on beaker lips, all are safe to use", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete borosilicate glass set: Erlenmeyer flasks, beakers, graduated cylinders, burettes, funnels, condensers. All sizes 25ml–2L.", "Science", "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&q=80", "good", null, 30.0472, 31.240200000000002, "Chemistry Department", 2, 500m, 1, null, null, null, "Lab coat or safety equipment", "Chemistry Lab Glassware Set", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4374) },
                    { 27, true, true, false, true, "[]", "approved", "available", null, 1400m, 5, "Calibrated recently, accurate readings, display perfect", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Analytical balance with 0.001g readability and 200g capacity. Windshield, calibration weights included. Perfect for chemistry and pharmacy labs.", "Science", "https://images.unsplash.com/photo-1549109926-58e1d3c54e71?w=600&q=80", "like_new", null, 30.0471, 31.240100000000002, "Chemistry Lab", 3, 1500m, 1, null, null, null, null, "Digital Lab Scale 0.001g Precision", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4377) },
                    { 28, false, true, false, true, "[]", "approved", "available", null, 650m, 5, "Electrode is new replacement, meter fully functional", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Automatic temperature compensation pH meter with range 0-14. Includes pH electrode, calibration buffers (4, 7, 10), and carrying case.", "Science", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80", "good", null, 30.0472, 31.240200000000002, "Chemistry Department", 4, 700m, 1, null, null, null, null, "pH Meter Digital with Electrode", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4381) },
                    { 29, false, false, true, true, "[]", "approved", "available", null, null, 5, "All samples intact and labeled, box has minor damage", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Educational collection of 50 labeled rock and mineral specimens including igneous, sedimentary, metamorphic rocks. Includes hand lens and field guide.", "Science", "https://images.unsplash.com/photo-1618500299034-abce7ed0e8df?w=600&q=80", "good", null, 30.046800000000001, 31.239799999999999, "Geology Department", 5, 400m, 2, null, null, null, "Biology specimens or lab supplies", "Geology Rock & Mineral Sample Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4385) },
                    { 30, true, true, false, true, "[]", "approved", "available", null, 7500m, 5, "Lamp hours at 60%, readings still accurate, needs new lamp within ~200hrs", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Single beam UV-Vis spectrophotometer, 190-1100nm wavelength range. Includes cuvettes, calibration solutions, and software CD. Excellent for analytical chemistry.", "Science", "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=600&q=80", "fair", null, 30.0473, 31.240300000000001, "Analytical Chemistry Lab", 1, 8000m, 1, null, null, null, null, "Spectrophotometer UV-Vis", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4389) },
                    { 31, true, true, true, true, "[]", "approved", "available", null, 1100m, 6, "Used for one semester project, fully functional, all accessories included", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete Raspberry Pi 4 kit: board, official case, heatsinks, micro HDMI cable, 64GB SD card with Raspbian, power supply. Perfect for IoT and CS projects.", "Computer Science", "https://images.unsplash.com/photo-1629654291663-b91ad427698f?w=600&q=80", "like_new", null, 30.043800000000001, 31.234999999999999, "CS Building, Lab 201", 2, 1200m, 1, null, null, null, "Arduino kits or electronic sensors", "Raspberry Pi 4 Model B 4GB Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4392) },
                    { 32, false, true, false, true, "[]", "approved", "available", null, 850m, 6, "All cables tested, switch fully functional, minor scuff on casing", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "TP-Link 8-port managed switch + 15m patch cables (Cat6) + crimping tool + cable tester. Great for networking courses.", "Computer Science", "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80", "good", null, 30.043700000000001, 31.2348, "Networking Lab", 3, 900m, 1, null, null, null, null, "Network Starter Kit (Switches + Cables)", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4396) },
                    { 33, true, true, false, true, "[]", "approved", "available", null, 1300m, 6, "Written to ~50GB total, essentially new performance", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Samsung T7 1TB portable SSD with USB-C and USB-A cables. Speeds up to 1050MB/s. Perfect for large datasets, VMs, and project files.", "Computer Science", "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&q=80", "like_new", null, 30.0444, 31.235700000000001, "University Campus", 4, 1400m, 1, null, null, null, null, "External SSD 1TB Portable", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4400) },
                    { 34, false, true, true, true, "[]", "approved", "available", null, 1000m, 6, "Keycaps show slight shine on WASD, all keys fully functional", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Keychron K2 TKL 84-key mechanical keyboard with Cherry MX Brown switches and RGB backlight. Wired/wireless. Comes with extra keycaps.", "Computer Science", "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&q=80", "good", null, 30.043900000000001, 31.235199999999999, "CS Lounge", 5, 1100m, 1, null, null, null, "Gaming mouse or monitor", "Mechanical Keyboard for Programming", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4405) },
                    { 35, false, true, false, false, "[]", "approved", "available", null, 650m, 6, "One arm has a slight tilt when overextended, works perfectly at normal positions", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Heavy-duty dual monitor arm supporting screens 17\\", "Computer Science", "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80", "good", null, 30.0444, 31.235700000000001, "University Campus", 1, 0m, 1, null, null, null, null, "Dual Monitor Stand Adjustable", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4409) },
                    { 36, true, true, true, true, "[]", "approved", "available", null, 3200m, 6, "All equipment tested and working, configs wiped to factory defaults", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Complete CCNA practice lab: 2x Cisco 2960 switches + 1x Cisco 1941 router + console cables + lab guide workbook covering all CCNA topics.", "Computer Science", "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80", "good", null, 30.043700000000001, 31.2348, "Networking Lab, Floor 2", 2, 3500m, 1, null, null, null, "Linux server or networking books", "Cisco CCNA Lab Kit", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4413) },
                    { 37, false, true, false, true, "[]", "approved", "available", null, 450m, 6, "Used twice for debugging projects, cables in original bag", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Saleae-compatible 8-channel USB logic analyzer with 24MHz sample rate. Works with Logic2 software. Includes jumper cables and clip adapters.", "Computer Science", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80", "like_new", null, 30.044, 31.235499999999998, "Embedded Systems Lab", 3, 500m, 1, null, null, null, null, "Logic Analyzer 8-Channel USB", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4416) },
                    { 38, false, true, true, true, "[]", "approved", "available", null, 1100m, 2, "One leg clip slightly stiff, all sections hold firm", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Manfrotto 290 Extra aluminium tripod with BeFree ballhead. Supports 8kg, extends to 165cm. Includes quick release plate and carry bag.", "Applied Arts", "https://images.unsplash.com/photo-1606986628253-9b65e2dcfc92?w=600&q=80", "good", null, 30.045000000000002, 31.238, "Photography Studio", 4, 1200m, 1, null, null, null, "Camera lenses or lighting equipment", "Tripod Heavy Duty + Ball Head", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4420) },
                    { 39, false, true, false, true, "[]", "approved", "available", null, 750m, 1, "Test leads slightly worn at tips, meter fully accurate", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Fluke 117 true-RMS multimeter for AC/DC voltage, current, resistance, continuity, diode, and frequency. Includes test leads and case.", "Engineering", "https://images.unsplash.com/photo-1553183316-5c2cf9ba5ba0?w=600&q=80", "good", null, 30.044799999999999, 31.236799999999999, "Electronics Lab", 5, 800m, 1, null, null, null, null, "Multimeter Digital Auto-Ranging", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4424) },
                    { 40, true, true, true, true, "[]", "approved", "available", null, 1700m, 3, "Minimal use, all readings accurate, app subscription not included", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "KardiaMobile 6-lead personal ECG monitor. Records medical-grade EKGs in 30 seconds. Compatible with iOS and Android. Great for cardiology students.", "Medicine", "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=600&q=80", "like_new", null, 30.045999999999999, 31.239000000000001, "Medical Campus", 1, 1800m, 1, null, null, null, "Medical textbooks or diagnostic instruments", "Portable ECG Monitor", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4451) },
                    { 41, true, true, false, true, "[]", "approved", "available", null, 3000m, 1, "Used for 2 projects, all functions working, original case included", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "FLIR ONE Pro iOS thermal imaging camera with 160x120 resolution. Perfect for electrical fault finding, building diagnostics, and energy audits.", "Engineering", "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600&q=80", "like_new", null, 30.0444, 31.235700000000001, "University Campus", 2, 3200m, 1, null, null, null, null, "Thermal Camera Flir One Pro", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4456) },
                    { 42, false, true, true, true, "[]", "approved", "available", null, 180m, 1, "Sealed, stored in dry box, includes desiccant packs", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "10 spools of 1.75mm PLA filament in various colors (1kg each). Compatible with most FDM printers. Includes PETG and flexible TPU rolls.", "Engineering", "https://images.unsplash.com/photo-1612831455544-01cd49e48394?w=600&q=80", "new", null, 30.0443, 31.236000000000001, "Fab Lab, Ground Floor", 3, 200m, 10, null, null, null, "3D printer parts or electronics components", "3D Printer Filament Bundle", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4460) },
                    { 43, true, true, false, true, "[]", "approved", "available", null, 3300m, 6, "Slight reduction in brightness, still clear. All ports functional", new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Anker Nebula 1080p portable projector, 200 ANSI lumens, built-in Android, 10hr battery. Great for presentations and group study sessions.", "Computer Science", "https://images.unsplash.com/photo-1536240478700-b869ad10e2c6?w=600&q=80", "good", null, 30.043900000000001, 31.235199999999999, "Study Lounge", 4, 3500m, 1, null, null, null, null, "Portable Projector 1080p", 1, new DateTime(2026, 6, 5, 21, 7, 2, 809, DateTimeKind.Utc).AddTicks(4464) }
                });

            migrationBuilder.InsertData(
                table: "featured_listings",
                columns: new[] { "featured_id", "boost_fee", "click_count", "created_at", "end_date", "start_date", "tool_id", "user_id" },
                values: new object[,]
                {
                    { 1, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 1, 2 },
                    { 2, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 2, 3 },
                    { 3, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 3, 4 },
                    { 4, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 8, 4 },
                    { 5, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 9, 5 },
                    { 6, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 10, 1 },
                    { 7, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 14, 5 },
                    { 8, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 15, 1 },
                    { 9, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 16, 2 },
                    { 10, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 20, 1 },
                    { 11, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 21, 2 },
                    { 12, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 22, 3 },
                    { 13, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 25, 1 },
                    { 14, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 26, 2 },
                    { 15, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 27, 3 },
                    { 16, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 31, 2 },
                    { 17, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 32, 3 },
                    { 18, 0m, 0, new DateTime(2023, 5, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateOnly(2026, 9, 1), new DateOnly(2023, 5, 1), 33, 4 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_admin_activity_logs_admin_user_id",
                table: "admin_activity_logs",
                column: "admin_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_cash_transactions_user_id",
                table: "cash_transactions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_disputes_reported_by_user_id",
                table: "disputes",
                column: "reported_by_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_disputes_request_id",
                table: "disputes",
                column: "request_id");

            migrationBuilder.CreateIndex(
                name: "IX_featured_listings_tool_id",
                table: "featured_listings",
                column: "tool_id");

            migrationBuilder.CreateIndex(
                name: "IX_featured_listings_user_id",
                table: "featured_listings",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_match_score_cache_tool_id",
                table: "match_score_cache",
                column: "tool_id");

            migrationBuilder.CreateIndex(
                name: "IX_match_score_cache_user_id_tool_id",
                table: "match_score_cache",
                columns: new[] { "user_id", "tool_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_messages_request",
                table: "messages",
                column: "request_id");

            migrationBuilder.CreateIndex(
                name: "IX_messages_receiver_user_id",
                table: "messages",
                column: "receiver_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_messages_sender_user_id",
                table: "messages",
                column: "sender_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_notifications_user_id",
                table: "notifications",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_payment_escrows_buyer_user_id",
                table: "payment_escrows",
                column: "buyer_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_payment_escrows_seller_user_id",
                table: "payment_escrows",
                column: "seller_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_payment_escrows_swap_request_id",
                table: "payment_escrows",
                column: "swap_request_id");

            migrationBuilder.CreateIndex(
                name: "IX_payments_swap_request_id",
                table: "payments",
                column: "swap_request_id");

            migrationBuilder.CreateIndex(
                name: "IX_payments_user_id",
                table: "payments",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_point_transactions_request_id",
                table: "point_transactions",
                column: "request_id");

            migrationBuilder.CreateIndex(
                name: "IX_point_transactions_user_id",
                table: "point_transactions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_premium_subscriptions_user_id",
                table: "premium_subscriptions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_reservations_owner_id",
                table: "reservations",
                column: "owner_id");

            migrationBuilder.CreateIndex(
                name: "IX_reservations_reserver_id",
                table: "reservations",
                column: "reserver_id");

            migrationBuilder.CreateIndex(
                name: "IX_reservations_tool_id",
                table: "reservations",
                column: "tool_id");

            migrationBuilder.CreateIndex(
                name: "IX_reviews_request_id_reviewer_user_id",
                table: "reviews",
                columns: new[] { "request_id", "reviewer_user_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_reviews_reviewed_user_id",
                table: "reviews",
                column: "reviewed_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_reviews_reviewer_user_id",
                table: "reviews",
                column: "reviewer_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_support_tickets_user_id",
                table: "support_tickets",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "idx_swap_tool",
                table: "swap_requests",
                column: "tool_id");

            migrationBuilder.CreateIndex(
                name: "IX_swap_requests_requester_user_id",
                table: "swap_requests",
                column: "requester_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_tool_request_board_category_id",
                table: "tool_request_board",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "IX_tool_request_board_user_id",
                table: "tool_request_board",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "idx_tools_owner",
                table: "tools",
                column: "owner_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_tools_category_id",
                table: "tools",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "IX_tools_university_id",
                table: "tools",
                column: "university_id");

            migrationBuilder.CreateIndex(
                name: "IX_universities_university_name",
                table: "universities",
                column: "university_name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_users_email",
                table: "users",
                column: "email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_users_national_id",
                table: "users",
                column: "national_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_users_university_id",
                table: "users",
                column: "university_id");

            migrationBuilder.CreateIndex(
                name: "IX_verifications_reviewed_by",
                table: "verifications",
                column: "reviewed_by");

            migrationBuilder.CreateIndex(
                name: "IX_verifications_user_id",
                table: "verifications",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_withdrawal_requests_user_id",
                table: "withdrawal_requests",
                column: "user_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "admin_activity_logs");

            migrationBuilder.DropTable(
                name: "cash_transactions");

            migrationBuilder.DropTable(
                name: "disputes");

            migrationBuilder.DropTable(
                name: "email_verifications");

            migrationBuilder.DropTable(
                name: "featured_listings");

            migrationBuilder.DropTable(
                name: "match_score_cache");

            migrationBuilder.DropTable(
                name: "messages");

            migrationBuilder.DropTable(
                name: "notifications");

            migrationBuilder.DropTable(
                name: "payment_escrows");

            migrationBuilder.DropTable(
                name: "payments");

            migrationBuilder.DropTable(
                name: "platform_settings");

            migrationBuilder.DropTable(
                name: "point_transactions");

            migrationBuilder.DropTable(
                name: "premium_subscriptions");

            migrationBuilder.DropTable(
                name: "reservations");

            migrationBuilder.DropTable(
                name: "reviews");

            migrationBuilder.DropTable(
                name: "support_tickets");

            migrationBuilder.DropTable(
                name: "tool_request_board");

            migrationBuilder.DropTable(
                name: "verifications");

            migrationBuilder.DropTable(
                name: "withdrawal_requests");

            migrationBuilder.DropTable(
                name: "swap_requests");

            migrationBuilder.DropTable(
                name: "tools");

            migrationBuilder.DropTable(
                name: "categories");

            migrationBuilder.DropTable(
                name: "users");

            migrationBuilder.DropTable(
                name: "universities");
        }
    }
}
