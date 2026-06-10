using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using StudentsTools.API.Helpers;

namespace StudentsTools.API.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userIdStr = Context.User?.FindFirst("UserId")?.Value;
        if (!string.IsNullOrEmpty(userIdStr))
        {
            // Map the connection to a group based on their UserId
            await Groups.AddToGroupAsync(Context.ConnectionId, $"User_{userIdStr}");
        }
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userIdStr = Context.User?.FindFirst("UserId")?.Value;
        if (!string.IsNullOrEmpty(userIdStr))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"User_{userIdStr}");
        }
        await base.OnDisconnectedAsync(exception);
    }
}
