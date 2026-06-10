import { useState, useEffect } from 'react';
import { api } from '../api/api';
import styles from './Modal.module.css';

export default function AdminDashboard({ onClose }) {
  const [activeTab, setActiveTab] = useState('tools');
  const [tools, setTools] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTools = async () => {
    try {
      const r = await api.adminGetTools('pending');
      if (r.ok) {
        const d = await r.json();
        setTools(d.data || d.items || d.tools || d.Data || d);
      }
    } catch (e) { console.error(e); }
  };

  const fetchDisputes = async () => {
    try {
      const r = await api.getAdminDisputes();
      if (r.ok) setDisputes(await r.json());
    } catch (e) { console.error(e); }
  };

  const fetchVerifications = async () => {
    try {
      const r = await api.getPendingVerifications();
      if (r.ok) setVerifications(await r.json());
    } catch (e) { console.error(e); }
  };

  const fetchAnalytics = async () => {
    try {
      const r = await api.getAnalyticsDashboard();
      if (r.ok) setAnalytics(await r.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    setLoading(true);
    if (activeTab === 'tools') fetchTools();
    else if (activeTab === 'disputes') fetchDisputes();
    else if (activeTab === 'verifications') fetchVerifications();
    else if (activeTab === 'analytics') fetchAnalytics();
    setLoading(false);
  }, [activeTab]);

  const handleApproveTool = async (id) => {
    if (!window.confirm('Approve this tool?')) return;
    try {
      const r = await api.adminApproveTool(id);
      if (r.ok) {
        alert('Tool approved!');
        fetchTools();
      } else alert('Failed to approve.');
    } catch { alert('Error approving tool.'); }
  };

  const handleResolveDispute = async (id, resolution) => {
    if (!window.confirm(`Resolve this dispute in favor of ${resolution === 'resolved_owner' ? 'Owner' : 'Requester'}?`)) return;
    try {
      const r = await api.resolveDispute(id, resolution);
      if (r.ok) {
        alert('Dispute resolved!');
        fetchDisputes();
      } else alert('Failed to resolve.');
    } catch { alert('Error resolving dispute.'); }
  };

  const handleVerify = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this ID?`)) return;
    try {
      const r = await api.verifyUserStatus(id, action);
      if (r.ok) {
        alert(`User ${action} successfully!`);
        fetchVerifications();
      } else alert('Failed to update status.');
    } catch { alert('Error updating status.'); }
  };

  const exportAnalyticsCsv = () => {
    if (!analytics) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Metric,Value\n"
      + `Total Swaps Completed,${analytics.totalSwapsCompleted}\n`
      + `Swaps This Month,${analytics.swapsThisMonth}\n`
      + `Total Commission Points,${analytics.totalCommissionPoints}\n`
      + `Total Commission EGP,${analytics.totalCommissionEgp}\n`
      + `Total Users,${analytics.totalUsers}\n`
      + `New Users This Month,${analytics.newUsersThisMonth}\n`
      + `Complaint Resolution Rate %,${analytics.complaintResolutionRate}\n`
      + `Sponsored Clicks,${analytics.sponsoredClicks}\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 1000, background: 'rgba(15, 23, 42, 0.4)', }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', padding: '30px', background: '#f8fafc', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: '#1e293b' }}>🛡️ Admin Dashboard</h2>
          <button className={styles.close} onClick={onClose} style={{ position: 'static' }}>&times;</button>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            style={{ flex: 1, padding: '12px', background: activeTab === 'tools' ? '#6c63ff' : '#fff', color: activeTab === 'tools' ? '#fff' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={() => setActiveTab('tools')}
          >
            Pending Tools
          </button>
          <button 
            style={{ flex: 1, padding: '12px', background: activeTab === 'disputes' ? '#ef4444' : '#fff', color: activeTab === 'disputes' ? '#fff' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={() => setActiveTab('disputes')}
          >
            Pending Disputes
          </button>
          <button 
            style={{ flex: 1, padding: '12px', background: activeTab === 'verifications' ? '#10b981' : '#fff', color: activeTab === 'verifications' ? '#fff' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={() => setActiveTab('verifications')}
          >
            ID Verifications
          </button>
          <button 
            style={{ flex: 1, padding: '12px', background: activeTab === 'analytics' ? '#f59e0b' : '#fff', color: activeTab === 'analytics' ? '#fff' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
        </div>

        {loading ? <p>Loading...</p> : activeTab === 'tools' ? (
          <div>
            {tools.length === 0 ? <p style={{ color: '#64748b' }}>No pending tools.</p> : tools.map(t => (
              <div key={t.toolId || t.Id} style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#1e293b' }}>{t.title || t.Title}</h4>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>By: {t.ownerFullName || t.OwnerFullName}</p>
                  <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '14px' }}>{t.description || t.Description}</p>
                </div>
                <button 
                  onClick={() => handleApproveTool(t.toolId || t.Id)}
                  style={{ padding: '12px 20px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' }}
                >
                  ✓ Approve
                </button>
              </div>
            ))}
          </div>
        ) : activeTab === 'disputes' ? (
          <div>
            {disputes.length === 0 ? <p style={{ color: '#64748b' }}>No pending disputes.</p> : disputes.map(d => (
              <div key={d.disputeId || d.DisputeId} style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '16px', color: '#ef4444' }}>🚩 Dispute on Request #{d.requestId || d.RequestId}</h4>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>{new Date(d.createdAt || d.CreatedAt).toLocaleString()}</span>
                </div>
                <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', color: '#334155' }}>
                  <strong>Reason:</strong> {d.reason || d.Reason}
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => handleResolveDispute(d.disputeId || d.DisputeId, 'resolved_requester')}
                    style={{ flex: 1, padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Resolve for Requester (Refund)
                  </button>
                  <button 
                    onClick={() => handleResolveDispute(d.disputeId || d.DisputeId, 'resolved_owner')}
                    style={{ flex: 1, padding: '12px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Resolve for Owner (Give Points)
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : activeTab === 'verifications' ? (
          <div>
            {verifications.length === 0 ? <p style={{ color: '#64748b' }}>No pending ID verifications.</p> : verifications.map(u => (
              <div key={u.userId || u.UserId} style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#1e293b' }}>{u.fullName || u.FullName}</h4>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>University: {u.universityName || u.UniversityName}</p>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>ID Image: <a href={(u.idVerificationImageUrl || u.IdVerificationImageUrl)?.startsWith('http') ? (u.idVerificationImageUrl || u.IdVerificationImageUrl) : `http://localhost:5000${u.idVerificationImageUrl || u.IdVerificationImageUrl}`} target="_blank" rel="noreferrer" style={{ color: '#3b82f6' }}>View Image</a></p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => handleVerify(u.userId || u.UserId, 'approve')}
                    style={{ padding: '10px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    ✓ Verify
                  </button>
                  <button 
                    onClick={() => handleVerify(u.userId || u.UserId, 'reject')}
                    style={{ padding: '10px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : activeTab === 'analytics' ? (
          <div>
            {!analytics ? <p>Loading analytics...</p> : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, color: '#1e293b' }}>Platform Performance</h3>
                  <button 
                    onClick={exportAnalyticsCsv}
                    style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    📥 Export CSV
                  </button>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Total Completed Swaps</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{analytics.totalSwapsCompleted}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{analytics.swapsThisMonth} this month</div>
                  </div>
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Platform Commission</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>{analytics.totalCommissionPoints} pts</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>~ {analytics.totalCommissionEgp} EGP</div>
                  </div>
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Total Users</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>{analytics.totalUsers}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{analytics.newUsersThisMonth} new this month</div>
                  </div>
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Dispute Resolution</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8b5cf6' }}>{analytics.complaintResolutionRate}%</div>
                  </div>
                  <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Sponsored Clicks</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ef4444' }}>{analytics.sponsoredClicks}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
