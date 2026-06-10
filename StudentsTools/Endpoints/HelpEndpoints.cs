using Microsoft.AspNetCore.Mvc;

namespace StudentsTools.API.Endpoints;

public record HelpArticle(int Id, string Category, string Title, string Content);

public static class HelpEndpoints
{
    private static readonly List<HelpArticle> Articles = new()
    {
        new(1, "Getting Started", "Account Registration", "To register, click the Sign Up button at the top right and enter your details including university and national ID."),
        new(2, "Getting Started", "Account Verification", "You must upload a valid university ID and National ID to get verified. Verification usually takes 24 hours."),
        new(3, "How Swaps Work", "Sending Requests", "Navigate to a tool you like and click 'Swap Tool'. Choose what you are offering (points, cash, or an item) and submit."),
        new(4, "How Swaps Work", "Dual Confirmation", "Both parties must confirm the swap physically. When you meet, one scans the other's QR code or both click confirm simultaneously."),
        new(5, "Points & Rewards", "Earning Points", "You earn points by lending your tools to others. Some actions like daily login might also reward points."),
        new(6, "Points & Rewards", "Converting to Cash", "Points can be converted to cash through the Wallet page at a specific conversion rate set by the platform."),
        new(7, "Points & Rewards", "Withdrawal", "Go to your Wallet and click Withdraw. You can withdraw to Bank, Vodafone Cash, Fawry, or InstaPay. Minimum withdrawal is 50 EGP."),
        new(8, "Payments", "Visa & Cash", "You can pay using Visa online or choose Cash on Delivery. Cash payments happen between you and the tool owner."),
        new(9, "Payments", "Escrow System", "When you pay online, the money is held in Escrow until both parties confirm the swap. This ensures your money is safe."),
        new(10, "Payments", "Refunds", "If a swap is cancelled before confirmation, escrowed funds are automatically refunded to your wallet or card."),
        new(11, "Premium Features", "What's Included", "Premium users get highlighted listings, lower platform fees, and more tool uploads."),
        new(12, "Premium Features", "How to Upgrade", "Go to the Premium page and subscribe using your credit card or wallet balance."),
        new(13, "Premium Features", "Cancel Subscription", "You can cancel your subscription anytime from the Premium page. You will retain premium status until the end of your billing cycle."),
        new(14, "Reservations", "How to Reserve", "If an item is available, you can pay a reservation fee to hold it for a specific date."),
        new(15, "Reservations", "Cancel Reservation", "You can cancel a reservation, but a cancellation fee may apply depending on how close it is to the reservation date."),
        new(16, "Account & Profile", "Editing Info", "Go to your Profile and click Edit Profile to change your name, faculty, or phone number."),
        new(17, "Account & Profile", "Changing Password", "You can change your password from the Profile settings under 'Security'."),
        new(18, "Account & Profile", "Deleting Account", "To delete your account, please contact support or go to the bottom of your Profile settings."),
        new(19, "Report a Pro", "How to Report", "If you encounter an issue with another user, go to their profile or the swap page and click 'Report'. Provide details of the incident.")
    };

    public static void MapHelpEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/help")
                       .WithTags("Help")
                       .WithOpenApi();

        group.MapGet("/articles", () =>
        {
            var categorized = Articles
                .GroupBy(a => a.Category)
                .Select(g => new {
                    Category = g.Key,
                    Articles = g.Select(a => new { a.Id, a.Title, a.Content }).ToList()
                })
                .ToList();

            return Results.Ok(categorized);
        });

        group.MapGet("/articles/search", (string q) =>
        {
            if (string.IsNullOrWhiteSpace(q)) return Results.Ok(new List<HelpArticle>());

            var lowerQ = q.ToLower();
            var results = Articles.Where(a => 
                a.Title.ToLower().Contains(lowerQ) || 
                a.Content.ToLower().Contains(lowerQ) ||
                a.Category.ToLower().Contains(lowerQ)
            ).ToList();

            return Results.Ok(results);
        });
    }
}
