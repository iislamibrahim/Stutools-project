using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;

namespace StudentsTools.API.Services;

public class AdminLogService
{
    private readonly AppDbContext _db;

    public AdminLogService(AppDbContext db)
    {
        _db = db;
    }

    public async Task LogActionAsync(int adminUserId, string actionType, string? targetId = null, string? targetDetails = null)
    {
        var log = new AdminActivityLog
        {
            AdminUserId = adminUserId,
            ActionType = actionType,
            TargetId = targetId,
            TargetDetails = targetDetails
        };
        _db.AdminActivityLogs.Add(log);
        await _db.SaveChangesAsync();
    }

    public async Task<List<AdminActivityLog>> GetLogsAsync()
    {
        return await _db.AdminActivityLogs
            .Include(l => l.AdminUser)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();
    }
}
