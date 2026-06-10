using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class ReservationExpirationService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<ReservationExpirationService> _logger;

    public ReservationExpirationService(IServiceProvider serviceProvider, ILogger<ReservationExpirationService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                var expiredReservations = await db.Reservations
                    .Include(r => r.Tool)
                    .Where(r => r.Status == "active" && r.EndDate < DateTime.UtcNow)
                    .ToListAsync(stoppingToken);

                if (expiredReservations.Any())
                {
                    foreach (var res in expiredReservations)
                    {
                        res.Status = "expired";
                        if (res.Tool != null && res.Tool.AvailabilityStatus == "reserved")
                        {
                            res.Tool.AvailabilityStatus = "available";
                        }

                        db.Notifications.Add(new Notification
                        {
                            UserId = res.OwnerId,
                            Type = "reservation",
                            Message = $"Reservation Expired: The reservation for '{res.Tool?.Title}' has ended and the tool is available again."
                        });
                        
                        db.Notifications.Add(new Notification
                        {
                            UserId = res.ReserverId,
                            Type = "reservation",
                            Message = $"Reservation Expired: Your reservation for '{res.Tool?.Title}' has ended."
                        });
                    }

                    await db.SaveChangesAsync(stoppingToken);
                    _logger.LogInformation($"Expired {expiredReservations.Count} reservations.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred executing ReservationExpirationService.");
            }

            await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
        }
    }
}
