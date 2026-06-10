namespace StudentsTools.API.DTOs;

// ══════════════════════════════════════════════════════════════════════════════
// FEATURED LISTINGS
// ══════════════════════════════════════════════════════════════════════════════
public record CreateFeaturedListingRequest(
    int     ToolId,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal BoostFee
);

public record FeaturedListingResponse(
    int      FeaturedId,
    int      ToolId,
    string   ToolTitle,
    int      UserId,
    string   UserFullName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal  BoostFee,
    DateTime CreatedAt
);

// ══════════════════════════════════════════════════════════════════════════════
// PREMIUM SUBSCRIPTIONS
// ══════════════════════════════════════════════════════════════════════════════
public record CreateSubscriptionRequest(
    string   PlanName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal  PaymentAmount
);

public record SubscriptionResponse(
    int      SubscriptionId,
    int      UserId,
    string   UserFullName,
    string?  PlanName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal? PaymentAmount,
    string?  SubscriptionStatus,
    DateTime CreatedAt
);
