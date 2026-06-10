namespace StudentsTools.API.DTOs.Payment;

public record CreatePaymentIntentRequest(
    int SwapRequestId
);

public record CreatePaymentIntentResponse(
    string ClientSecret,
    int PaymentId
);

public record ConfirmPaymentRequest(
    int PaymentId
);

public record CreateSubscriptionRequest();

public record CreateSubscriptionResponse(
    string ClientSecret,
    string SubscriptionId
);

public record PaymentHistoryResponse(
    int PaymentId,
    string Type,
    decimal Amount,
    string Currency,
    string Status,
    DateTime CreatedAt
);
