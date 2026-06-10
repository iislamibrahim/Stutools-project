using Microsoft.EntityFrameworkCore;
using StudentsTools.API.Data;
using StudentsTools.API.Models;
using StudentsTools.API.DTOs;

namespace StudentsTools.API.Services;

public class DisputeService
{
    private readonly AppDbContext _db;
    public DisputeService(AppDbContext db) => _db = db;

    public async Task<(bool Success, string? Error)> ReportIssueAsync(int requestId, int reportedByUserId, string reason, string? evidenceImageUrl)
    {
        var swap = await _db.SwapRequests.FindAsync(requestId);
        if (swap is null) return (false, "Swap request not found.");
        
        if (swap.RequesterUserId != reportedByUserId && (swap.Tool != null && swap.Tool.OwnerUserId != reportedByUserId))
        {
            // Note: need to load Tool to check owner.
            var ownerId = await _db.Tools.Where(t => t.ToolId == swap.ToolId).Select(t => t.OwnerUserId).FirstOrDefaultAsync();
            if (swap.RequesterUserId != reportedByUserId && ownerId != reportedByUserId)
                return (false, "Only the requester or owner can report an issue.");
        }

        var existingDispute = await _db.Disputes.AnyAsync(d => d.RequestId == requestId && d.Status == "pending");
        if (existingDispute) return (false, "There is already a pending dispute for this request.");

        var dispute = new Dispute
        {
            RequestId = requestId,
            ReportedByUserId = reportedByUserId,
            Reason = reason,
            EvidenceImageUrl = evidenceImageUrl,
            Status = "pending"
        };
        _db.Disputes.Add(dispute);
        
        // Freeze swap request - handled by dispute record presence instead of request status
        // swap.RequestStatus = "disputed"; // Not allowed by DB constraint

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<List<Dispute>> GetAllPendingAsync()
    {
        return await _db.Disputes
            .Include(d => d.SwapRequest)
            .Include(d => d.ReportedBy)
            .Where(d => d.Status == "pending")
            .OrderBy(d => d.CreatedAt)
            .ToListAsync();
    }

    public async Task<(bool Success, string? Error)> ResolveDisputeAsync(int disputeId, ResolveComplaintRequest req)
    {
        var validResolutions = new[] { "resolved_requester", "resolved_owner" };
        if (!validResolutions.Contains(req.Action)) return (false, "Invalid resolution action.");

        var dispute = await _db.Disputes.Include(d => d.SwapRequest).FirstOrDefaultAsync(d => d.DisputeId == disputeId);
        if (dispute is null) return (false, "Dispute not found.");
        if (dispute.Status != "pending") return (false, "Dispute is already resolved.");

        dispute.Status = req.Action;
        dispute.ResolvedAt = DateTime.UtcNow;
        dispute.ResolutionNotes = req.ResolutionNotes;
        dispute.CompensationAmount = req.CompensationAmount;

        var swap = dispute.SwapRequest;
        if (swap != null)
        {
            var ownerId = await _db.Tools.Where(t => t.ToolId == swap.ToolId).Select(t => t.OwnerUserId).FirstOrDefaultAsync();

            if (req.Action == "resolved_requester")
            {
                // Give strike to owner
                var owner = await _db.Users.FindAsync(ownerId);
                if (owner != null)
                {
                    owner.ComplaintsAgainstCount++;
                    if (owner.ComplaintsAgainstCount >= 3) owner.IsActive = false; // Suspend
                    
                    if (req.CompensationAmount > 0)
                    {
                        owner.PointsBalance -= req.CompensationAmount;
                        _db.PointTransactions.Add(new PointTransaction
                        {
                            UserId = owner.UserId,
                            RequestId = swap.RequestId,
                            TransactionType = "penalty",
                            PointsAmount = -req.CompensationAmount,
                            TransactionNote = "Penalty from dispute resolution."
                        });
                    }
                }

                var requester = await _db.Users.FindAsync(swap.RequesterUserId);
                if (requester != null && req.CompensationAmount > 0)
                {
                    requester.PointsBalance += req.CompensationAmount;
                    _db.PointTransactions.Add(new PointTransaction
                    {
                        UserId = requester.UserId,
                        RequestId = swap.RequestId,
                        TransactionType = "compensation",
                        PointsAmount = req.CompensationAmount,
                        TransactionNote = "Compensation from dispute resolution."
                    });
                }
            }
            else if (req.Action == "resolved_owner")
            {
                // Give strike to requester
                var requester = await _db.Users.FindAsync(swap.RequesterUserId);
                if (requester != null)
                {
                    requester.ComplaintsAgainstCount++;
                    if (requester.ComplaintsAgainstCount >= 3) requester.IsActive = false; // Suspend

                    if (req.CompensationAmount > 0)
                    {
                        requester.PointsBalance -= req.CompensationAmount;
                        _db.PointTransactions.Add(new PointTransaction
                        {
                            UserId = requester.UserId,
                            RequestId = swap.RequestId,
                            TransactionType = "penalty",
                            PointsAmount = -req.CompensationAmount,
                            TransactionNote = "Penalty from dispute resolution."
                        });
                    }
                }

                var owner = await _db.Users.FindAsync(ownerId);
                if (owner != null && req.CompensationAmount > 0)
                {
                    owner.PointsBalance += req.CompensationAmount;
                    _db.PointTransactions.Add(new PointTransaction
                    {
                        UserId = owner.UserId,
                        RequestId = swap.RequestId,
                        TransactionType = "compensation",
                        PointsAmount = req.CompensationAmount,
                        TransactionNote = "Compensation from dispute resolution."
                    });
                }
            }
        }

        await _db.SaveChangesAsync();
        return (true, null);
    }
}
