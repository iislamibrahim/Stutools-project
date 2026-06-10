import { useState, useEffect } from 'react';
import { api } from '../api/api';
import AnalyticsDashboard from './AnalyticsDashboard';
import { ManageUserModal } from './AdminUserModals';
import { ManageToolModal } from './AdminToolModals';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboardViews({ activeTab }) {
  if (activeTab === 'dashboard') return <DashboardHome />;
  if (activeTab === 'users') return <UsersView />;
  if (activeTab === 'listings') return <ListingsView />;
  if (activeTab === 'swaps') return <SwapsView />;
  if (activeTab === 'sponsors') return <SponsorsView />;
  if (activeTab === 'analytics') return <AnalyticsDashboard />;
  if (activeTab === 'withdrawals') return <WithdrawalsView />;
  if (activeTab === 'points') return <PointsView />;
  if (activeTab === 'reservations') return <ReservationsView />;
  if (activeTab === 'notifications') return <NotificationsView />;
  if (activeTab === 'requests') return <RequestBoardView />;
  if (activeTab === 'settings') return <SettingsView />;
  if (activeTab === 'verifications') return <VerificationsView />;
  return null;
}

// -------------------------------------------------------------
// Request Board View
// -------------------------------------------------------------
function RequestBoardView() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const data = await api.adminGetRequestBoard();
      setPosts(await data.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleTogglePin = async (id, isPinned) => {
    await api.adminPinRequestPost(id, !isPinned);
    fetchPosts();
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete this request post?')) {
      await api.adminDeleteRequestPost(id);
      fetchPosts();
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden p-6 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Tool Request Board</h3>
      </div>

      {loading ? <p className="text-[#6B7280] text-center py-8 animate-pulse">Loading...</p> : posts.length === 0 ? <p className="text-gray-500 text-center py-8">No requests found.</p> : (
        <div className="space-y-4">
          {posts.map(p => (
            <div key={p.postId} className={`flex justify-between items-center p-5 border rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow gap-4 transition-all duration-300 ${p.isPinned ? 'border-amber-500/50 bg-amber-500/10' : 'border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05]'}`}>
              <div>
                <p className="font-bold text-lg text-[#111827]">{p.itemName} {p.isPinned && '📌'} <span className={`text-xs px-2.5 py-1 rounded-md ml-2 font-bold ${p.status === 'active' ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-white/10 text-[#374151]'}`}>{p.status.toUpperCase()}</span></p>
                <p className="text-sm text-[#6B7280] mt-2">Requested by: <span className="text-gray-200">{p.userName}</span> | Category: <span className="text-gray-200">{p.categoryName}</span></p>
                <p className="text-xs text-gray-500 mt-1">Max Points: <span className="text-amber-400">{p.maxPoints}</span> | Urgency: {p.urgency.toUpperCase()} | {new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleTogglePin(p.postId, p.isPinned)} className={`px-4 py-2 rounded-lg font-bold text-sm shadow transition-colors ${p.isPinned ? 'bg-[#FEF3C7] text-[#D97706] hover:bg-amber-500/30' : 'bg-white/10 text-[#374151] hover:bg-white/20'}`}>
                  {p.isPinned ? 'Unpin' : 'Pin to Top'}
                </button>
                <button onClick={() => handleDelete(p.postId)} className="bg-rose-500/10 hover:bg-[#FEE2E2] text-[#991B1B] px-4 py-2 rounded-lg font-bold text-sm shadow transition-colors">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Notifications View
// -------------------------------------------------------------
function NotificationsView() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const data = await api.adminGetNotifications();
      setNotifications(await data.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const handleBroadcast = async () => {
    const msg = window.prompt('Enter notification message to broadcast to ALL users:');
    if(msg) {
      await api.adminBroadcastNotification(msg, null);
      fetchNotifs();
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete this notification?')) {
      await api.adminDeleteNotification(id);
      fetchNotifs();
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden p-6 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">System Notifications</h3>
        <button onClick={handleBroadcast} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-[#111827] px-5 py-2.5 rounded-xl font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-blue-500/20 text-sm transition-all">
          Broadcast Message
        </button>
      </div>

      {loading ? <p className="text-[#6B7280] py-8 text-center animate-pulse">Loading...</p> : notifications.length === 0 ? <p className="text-gray-500 py-8 text-center">No recent system notifications.</p> : (
        <div className="space-y-4">
          {notifications.map(n => (
            <div key={n.id} className="flex justify-between items-center p-5 border border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow transition-colors">
              <div>
                <p className="font-bold text-[#111827] text-lg">{n.title}: {n.message}</p>
                <p className="text-sm text-[#6B7280] mt-2">Sent to: <span className="text-gray-200">{n.userName}</span> | {new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => handleDelete(n.id)} className="bg-rose-500/10 hover:bg-[#FEE2E2] text-[#991B1B] font-bold px-4 py-2 rounded-lg text-sm transition-colors">Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Reservations View
// -------------------------------------------------------------
function ReservationsView() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReservations = async () => {
    try {
      const data = await api.adminGetReservations();
      setReservations(await data.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleCancel = async (id) => {
    const reason = window.prompt('Enter cancellation reason:');
    if(reason) {
      await api.adminCancelReservation(id, reason);
      fetchReservations();
    }
  };

  const handleExtend = async (id) => {
    const daysStr = window.prompt('Enter number of days to extend:');
    const days = parseInt(daysStr, 10);
    if(days > 0) {
      await api.adminExtendReservation(id, days);
      fetchReservations();
    }
  };

  const handleExpire = async (id) => {
    if(window.confirm('Forcefully expire this reservation?')) {
      await api.adminExpireReservation(id);
      fetchReservations();
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden p-6 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
      <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-6 border-b border-white/10 pb-4">Reservations</h3>
      {loading ? <p className="text-[#6B7280] py-8 text-center animate-pulse">Loading...</p> : reservations.length === 0 ? <p className="text-gray-500 py-8 text-center">No reservations found.</p> : (
        <div className="space-y-4">
          {reservations.map(r => (
            <div key={r.reservationId} className="flex flex-col md:flex-row md:justify-between items-start md:items-center p-5 border border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow gap-4 transition-colors">
              <div>
                <p className="font-bold text-xl text-[#111827] mb-2">{r.toolTitle} <span className={`text-xs px-2.5 py-1 rounded-md ml-2 font-bold ${r.status === 'active' ? 'bg-[#D1FAE5] text-[#065F46]' : r.status === 'pending' ? 'bg-[#FEF3C7] text-[#D97706]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>{r.status.toUpperCase()}</span></p>
                <p className="text-sm text-[#6B7280] mt-1">Owner: <strong className="text-gray-200">{r.ownerName}</strong> | Reserver: <strong className="text-gray-200">{r.reserverName}</strong></p>
                <p className="text-xs text-gray-500 mt-2">From: <span className="text-[#374151]">{new Date(r.startDate).toLocaleDateString()}</span> - To: <span className="text-[#374151]">{new Date(r.endDate).toLocaleDateString()}</span></p>
                <p className="text-xs text-amber-500/80 mt-1 font-semibold">Points Held in Escrow: {r.pointsHeld}</p>
              </div>
              
              {(r.status === 'active' || r.status === 'pending') && (
                <div className="flex gap-3">
                  <button onClick={() => handleExtend(r.reservationId)} className="px-4 py-2 bg-[#DBEAFE] text-[#1E40AF] rounded-lg hover:brightness-95 font-bold text-sm shadow transition-colors">Extend</button>
                  <button onClick={() => handleExpire(r.reservationId)} className="px-4 py-2 bg-[#FEF3C7] text-[#D97706] rounded-lg hover:brightness-95 font-bold text-sm transition-colors">Force Expire</button>
                  <button onClick={() => handleCancel(r.reservationId)} className="px-4 py-2 bg-[#FEE2E2] text-[#991B1B] rounded-lg hover:brightness-95 font-bold text-sm transition-colors">Cancel</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Points View
// -------------------------------------------------------------
function PointsView() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const res = await api.adminGetPointsTransactions();
      setTransactions(await res.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchTransactions(); }, []);

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>
      <div className="p-6 border-b border-white/10">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Global Points Ledger</h3>
      </div>
      {loading ? <p className="text-[#6B7280] py-8 text-center animate-pulse">Loading data...</p> : transactions.length === 0 ? <p className="text-gray-500 py-8 text-center">No points transactions found.</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-[#F9FAFB]">
              <tr>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Note</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-[#6B7280] uppercase tracking-wider">Points</th>
              </tr>
            </thead>
            <tbody className="bg-transparent divide-y divide-white/5">
              {transactions.map(tx => (
                <tr key={tx.transactionId} className="hover:bg-[#6C63FF]/10 transition-colors odd:bg-[#FFFFFF] even:bg-[#F8FAFC] border-b border-[#F3F4F6] last:border-0">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#111827]">{tx.userName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280] capitalize bg-[#F3F4F6] inline-block mt-3 px-2 py-1 rounded-md ml-6">{tx.transactionType.replace('_', ' ')}</td>
                  <td className="px-6 py-4 text-sm text-[#6B7280]">{tx.transactionNote}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-black">
                    <span className={tx.pointsAmount > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {tx.pointsAmount > 0 ? '+' : ''}{tx.pointsAmount.toFixed(0)} <span className="text-xs font-medium opacity-70">pts</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Dashboard Home
// -------------------------------------------------------------
function DashboardHome() {
  const [pendingTools, setPendingTools] = useState([]);
  const [stats, setStats] = useState({ pendingApprovals: 0, pendingVerifications: 0, openComplaints: 0, withdrawalRequests: 0 });
  const [activities, setActivities] = useState([]);
  const [topUsers, setTopUsers] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, actRes] = await Promise.all([
            api.adminGetDashboardStats(),
            api.adminGetDashboardActivity()
        ]);
        if (statsRes.ok) setStats(await statsRes.json());
        if (actRes.ok) {
            const data = await actRes.json();
            setActivities(data.recentActivities || []);
            setTopUsers(data.topUsers || []);
        }
      } catch (e) { console.error("Failed to load dashboard stats", e); }
    }
    load();
  }, []);

  useEffect(() => {
    // Fetch top 5 pending tools
    api.adminGetTools('pending').then(res => res.json()).then(data => {
      setPendingTools((data || []).slice(0, 5));
    }).catch(() => {});
  }, []);

  const handleApprove = async (id) => {
    if(!window.confirm('Approve?')) return;
    await api.adminUpdateToolStatus(id, 'active');
    setPendingTools(prev => prev.filter(t => t.id !== id));
  };

  const handleReject = async (id) => {
    if(!window.confirm('Reject?')) return;
    await api.adminUpdateToolStatus(id, 'rejected');
    setPendingTools(prev => prev.filter(t => t.id !== id));
  };

  const statCards = [
    { label: 'Pending Approvals', value: stats.pendingApprovals.toString(), desc: 'Tools waiting for review', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16', color: 'text-[#6C63FF]', bg: 'bg-[#6C63FF]/10' },
    { label: 'Pending Verifications', value: stats.pendingVerifications.toString(), desc: 'IDs awaiting review', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10' },
    { label: 'Open Complaints', value: stats.openComplaints.toString(), desc: 'Unresolved complaints', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
    { label: 'Withdrawal Requests', value: stats.withdrawalRequests.toString(), desc: 'Pending payouts', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-[#10B981]', bg: 'bg-[#10B981]/10' }
  ];

  return (
    <div className="space-y-6">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-[#FFFFFF] rounded-[16px] p-[20px_24px] border border-[#F3F4F6] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow duration-200 flex items-center gap-4 animate-in slide-in-from-bottom-2 fade-in" style={{ animationDelay: `${i * 100}ms` }}>
            <div className={`w-[44px] h-[44px] rounded-full flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
              <svg className="w-[20px] h-[20px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
              </svg>
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{stat.label}</p>
              <h4 className="text-[28px] font-semibold text-[#111827] leading-none my-1">{stat.value}</h4>
              <p className="text-[12px] text-[#6B7280]">{stat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="xl:col-span-2 bg-[#FFFFFF] rounded-[16px] p-[24px] border border-[#F3F4F6] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow">
          <h4 className="text-[16px] font-semibold text-[#111827] mb-4">Recent Activity</h4>
          <div className="flex flex-col">
            {activities.length === 0 ? (
                <div className="text-[#6B7280] text-sm py-4">No recent activity.</div>
            ) : activities.map((act, i) => (
              <div key={act.id} className={`flex items-center justify-between py-3 ${i !== activities.length - 1 ? 'border-b border-[#F3F4F6]' : ''} hover:bg-[#FAFAFA] transition-colors rounded-lg px-2 -mx-2`}>
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${act.color || 'bg-[#6C63FF]'} shrink-0`}></div>
                  <div className="w-[36px] h-[36px] rounded-full bg-[#F3F4F6] text-[#374151] flex items-center justify-center text-[12px] font-semibold border border-[#E5E7EB]">
                    {act.initials}
                  </div>
                  <p className="text-[14px] text-[#374151] font-medium">{act.action}</p>
                </div>
                <span className="text-[12px] text-[#9CA3AF]">{new Date(act.time).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 text-right">
            <button className="text-[13px] font-semibold text-[#6C63FF] hover:text-[#5B21B6] transition-colors">View all →</button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#FFFFFF] rounded-[16px] p-[24px] border border-[#F3F4F6] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow flex flex-col">
          <h4 className="text-[16px] font-semibold text-[#111827] mb-4">Needs attention</h4>
          <div className="flex flex-col gap-3 flex-1">
            <button className="w-full flex items-center gap-3 p-[12px_16px] rounded-[10px] bg-[#6C63FF]/10 text-[#6C63FF] hover:bg-[#6C63FF]/20 transition-colors group">
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
              <span className="text-[14px] font-semibold text-left flex-1">Review pending tools</span>
              <span className="bg-[#FFFFFF] text-[#6C63FF] px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm">14</span>
            </button>
            <button className="w-full flex items-center gap-3 p-[12px_16px] rounded-[10px] bg-[#3B82F6]/10 text-[#3B82F6] hover:bg-[#3B82F6]/20 transition-colors group">
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              <span className="text-[14px] font-semibold text-left flex-1">Verify pending IDs</span>
              <span className="bg-[#FFFFFF] text-[#3B82F6] px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm">8</span>
            </button>
            <button className="w-full flex items-center gap-3 p-[12px_16px] rounded-[10px] bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20 transition-colors group">
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              <span className="text-[14px] font-semibold text-left flex-1">Resolve complaints</span>
              <span className="bg-[#FFFFFF] text-[#EF4444] px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm">3</span>
            </button>
            <button className="w-full flex items-center gap-3 p-[12px_16px] rounded-[10px] bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20 transition-colors group">
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-[14px] font-semibold text-left flex-1">Process withdrawals</span>
              <span className="bg-[#FFFFFF] text-[#22C55E] px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm">5</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Tool Submissions */}
        <div className="bg-[#FFFFFF] rounded-[16px] p-[24px] border border-[#F3F4F6] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow">
          <h4 className="text-[16px] font-semibold text-[#111827] mb-4">Recent Tool Submissions</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#F9FAFB]">
                  <th className="p-[12px_16px] text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider rounded-l-lg">Tool</th>
                  <th className="p-[12px_16px] text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">Owner</th>
                  <th className="p-[12px_16px] text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">Status</th>
                  <th className="p-[12px_16px] text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider rounded-r-lg">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingTools.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-6 text-[#9CA3AF] text-sm">No recent submissions</td></tr>
                ) : pendingTools.map(t => (
                  <tr key={t.id} className="border-b border-[#F9FAFB] hover:bg-[#FAFAFA] transition-colors group">
                    <td className="p-[12px_16px]">
                      <div className="flex items-center gap-3">
                        <img src={t.imageUrl || 'https://via.placeholder.com/40'} alt="" className="w-[40px] h-[40px] rounded-lg object-cover bg-[#F3F4F6]" />
                        <div>
                          <p className="text-[14px] font-medium text-[#111827]">{t.name}</p>
                          <p className="text-[12px] text-[#6B7280]">{t.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-[12px_16px] text-[14px] text-[#374151]">{t.userName}</td>
                    <td className="p-[12px_16px]">
                      <span className="inline-block bg-[#FEF3C7] text-[#D97706] px-[10px] py-[3px] rounded-[20px] text-[12px] font-semibold">Pending</span>
                    </td>
                    <td className="p-[12px_16px]">
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(t.id)} className="w-[28px] h-[28px] rounded-md bg-[#D1FAE5] text-[#065F46] flex items-center justify-center hover:brightness-95 transition-all active:scale-95" title="Approve">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                        <button onClick={() => handleReject(t.id)} className="w-[28px] h-[28px] rounded-md bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center hover:brightness-95 transition-all active:scale-95" title="Reject">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 text-right">
            <button className="text-[13px] font-semibold text-[#6C63FF] hover:text-[#5B21B6] transition-colors">View all →</button>
          </div>
        </div>

        {/* Top Users */}
        <div className="bg-[#FFFFFF] rounded-[16px] p-[24px] border border-[#F3F4F6] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow">
          <h4 className="text-[16px] font-semibold text-[#111827] mb-4">Top Users This Week</h4>
          <div className="flex flex-col">
            {topUsers.length === 0 ? (
                <div className="text-[#6B7280] text-sm py-4">No data.</div>
            ) : topUsers.map((user, i) => (
              <div key={user.id} className={`flex items-center justify-between py-3 ${i !== topUsers.length - 1 ? 'border-b border-[#F3F4F6]' : ''} hover:bg-[#FAFAFA] transition-colors rounded-lg px-2 -mx-2`}>
                <div className="flex items-center gap-3">
                  <div className={`w-[24px] font-bold text-[13px] text-center text-[#111827] rounded-full flex items-center justify-center h-[24px] bg-[#F59E0B]`}>
                    {i + 1}
                  </div>
                  <div className="w-[36px] h-[36px] rounded-full bg-[#F0EFFE] text-[#6C63FF] flex items-center justify-center text-[12px] font-bold border border-[#E5E7EB]">
                    {user.avatar}
                  </div>
                  <div>
                    <p className="text-[14px] text-[#111827] font-medium">{user.name}</p>
                    <p className="text-[12px] text-[#6B7280]">{user.uni}</p>
                  </div>
                </div>
                <span className="bg-[#F3F4F6] text-[#374151] px-2 py-0.5 rounded-full text-[11px] font-bold">
                  {user.swaps} swaps
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Users View
// -------------------------------------------------------------
function UsersView() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modals
  const [pointsModal, setPointsModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null); // { action, userId, title, message }
  const [manageModalUser, setManageModalUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.adminGetUsers();
      const json = await res.json();
      setUsers(json || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async (action, userId) => {
    try {
      if (action === 'suspend') await api.adminUpdateUserStatus(userId, false);
      if (action === 'activate') await api.adminUpdateUserStatus(userId, true);
      if (action === 'verify') await api.verifyUserStatus(userId, 'approve');
      if (action === 'reject') await api.verifyUserStatus(userId, 'reject');
      if (action === 'make_trusted') await api.adminToggleTrustedSeller(userId, true);
      if (action === 'remove_trusted') await api.adminToggleTrustedSeller(userId, false);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const submitPoints = async (e) => {
    e.preventDefault();
    try {
      await api.adminAdjustPoints(pointsModal.userId, parseFloat(pointsModal.amount), pointsModal.reason);
      setPointsModal(null);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.firstName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
      <div className="p-6 border-b border-white/10 flex justify-between items-center">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">User Management</h3>
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-[#111827] focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64 placeholder-gray-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <svg className="w-5 h-5 text-[#6B7280] absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-[#F9FAFB]">
            <tr>
              <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Role & Status</th>
              <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Points</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-[#6B7280] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-transparent divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan="4" className="px-6 py-8 text-center text-sm text-[#6B7280] animate-pulse">Loading users...</td></tr>
            ) : filteredUsers.map(user => (
              <tr key={user.userId} className="hover:bg-[#6C63FF]/10 transition-colors odd:bg-[#FFFFFF] even:bg-[#F8FAFC] border-b border-[#F3F4F6] last:border-0">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="ml-4">
                      <div className="text-sm font-bold text-[#111827]">{user.firstName} {user.lastName}</div>
                      <div className="text-sm text-[#6B7280]">{user.email}</div>
                      {user.idVerificationImageUrl && (
                        <a href={user.idVerificationImageUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 hover:underline mt-1 inline-block">
                          View Verification ID
                        </a>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap flex flex-wrap gap-2">
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-md shadow-sm ${user.isActive ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                    {user.isActive ? 'Active' : 'Suspended'}
                  </span>
                  <span className="px-2.5 py-1 text-xs font-bold rounded-md shadow-sm bg-white/10 text-[#374151]">
                    {user.role}
                  </span>
                  {user.verificationStatus === 'pending' && (
                    <span className="px-2.5 py-1 text-xs font-bold rounded-md shadow-sm bg-[#FEF3C7] text-[#D97706] animate-pulse">
                      ID Pending
                    </span>
                  )}
                  {user.isTrustedSeller && (
                    <span className="px-2.5 py-1 text-xs font-bold rounded-md shadow-sm bg-indigo-500/20 text-indigo-400">
                      Trusted Seller
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-[#111827]">
                  {user.pointsBalance.toFixed(0)} <span className="text-xs text-gray-500 font-medium">pts</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {user.role !== 'administrator' && (
                    <div className="flex justify-end gap-3 flex-wrap">
                      <button title="Manage" onClick={() => setManageModalUser(user)} className="w-8 h-8 flex items-center justify-center bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-[#111827] rounded-full transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button title="Points" onClick={() => setPointsModal({ userId: user.userId, amount: '', reason: '' })} className="w-8 h-8 flex items-center justify-center bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-[#111827] rounded-full transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      
                      {user.verificationStatus === 'pending' && (
                        <>
                          <button title="Approve ID" onClick={() => setConfirmModal({ action: 'verify', userId: user.userId, title: 'Verify ID', message: 'Approve ID?' })} className="w-8 h-8 flex items-center justify-center bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-[#111827] rounded-full transition-all">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </button>
                          <button title="Reject ID" onClick={() => setConfirmModal({ action: 'reject', userId: user.userId, title: 'Reject ID', message: 'Reject ID?' })} className="w-8 h-8 flex items-center justify-center bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-[#111827] rounded-full transition-all">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </>
                      )}

                      {user.isActive ? (
                        <button title="Suspend" onClick={() => setConfirmModal({ action: 'suspend', userId: user.userId, title: 'Suspend User', message: `Suspend ${user.email}?` })} className="w-8 h-8 flex items-center justify-center bg-slate-500/10 hover:bg-slate-500 text-slate-400 hover:text-[#111827] rounded-full transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                        </button>
                      ) : (
                        <button title="Activate" onClick={() => setConfirmModal({ action: 'activate', userId: user.userId, title: 'Activate User', message: `Activate ${user.email}?` })} className="w-8 h-8 flex items-center justify-center bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-[#111827] rounded-full transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </button>
                      )}

                      {user.isTrustedSeller ? (
                        <button title="Revoke Trusted" onClick={() => setConfirmModal({ action: 'remove_trusted', userId: user.userId, title: 'Remove Trusted Status', message: `Remove Trusted Seller status from ${user.email}?` })} className="w-8 h-8 flex items-center justify-center bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-[#111827] rounded-full transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      ) : (
                        <button title="Make Trusted" onClick={() => setConfirmModal({ action: 'make_trusted', userId: user.userId, title: 'Grant Trusted Status', message: `Grant Trusted Seller status to ${user.email}?` })} className="w-8 h-8 flex items-center justify-center bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-[#111827] rounded-full transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Points Modal */}
      {pointsModal && (
        <div className="fixed inset-0 bg-gray-100 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 max-w-[90%]">
            <h3 className="text-lg font-bold mb-4">Adjust Points</h3>
            <form onSubmit={submitPoints}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (can be negative)</label>
                <input type="number" required className="w-full border rounded-lg px-3 py-2" value={pointsModal.amount} onChange={e => setPointsModal({...pointsModal, amount: e.target.value})} />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input type="text" required className="w-full border rounded-lg px-3 py-2" value={pointsModal.reason} onChange={e => setPointsModal({...pointsModal, reason: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setPointsModal(null)} className="px-4 py-2 text-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-[#111827] rounded-lg">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-gray-100 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 max-w-[90%]">
            <h3 className="text-lg font-bold mb-2">{confirmModal.title}</h3>
            <p className="text-gray-600 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-gray-600">Cancel</button>
              <button onClick={() => { handleAction(confirmModal.action, confirmModal.userId); setConfirmModal(null); }} className="px-4 py-2 bg-red-600 text-[#111827] rounded-lg">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {manageModalUser && (
        <ManageUserModal 
          user={manageModalUser} 
          onClose={() => setManageModalUser(null)} 
          onRefresh={fetchUsers} 
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Other Views Placeholders
// -------------------------------------------------------------
function ListingsView() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // pending, approved, rejected, suspended
  const [manageModalTool, setManageModalTool] = useState(null);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const res = await api.adminGetTools(filter === 'all' ? '' : filter);
      const data = await res.json();
      setTools(data || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchTools(); }, [filter]);

  const handleAction = async (action, id) => {
    try {
      if (action === 'approve') await api.adminApproveTool(id);
      else if (action === 'reject') {
        const reason = window.prompt('Enter rejection reason:');
        if (!reason) return;
        await api.adminRejectTool(id, reason);
      }
      else if (action === 'suspend') {
        const reason = window.prompt('Enter suspension reason:');
        if (!reason) return;
        await api.adminSuspendTool(id, reason);
      }
      else if (action === 'reinstate') await api.adminReinstateTool(id);
      else if (action === 'remove') {
        if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;
        await api.adminRemoveTool(id);
      }
      fetchTools();
    } catch (err) { alert('Action failed'); }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-white/10 pb-6 gap-4">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Tool Approvals & Listings</h3>
        <div className="flex flex-wrap gap-2">
          {['pending', 'approved', 'rejected', 'suspended', 'all'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold capitalize transition-all duration-300 ${filter === f ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-blue-500/25' : 'bg-white/5 text-[#6B7280] hover:bg-white/10 hover:text-[#111827] border border-[#F3F4F6]'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? <p className="text-[#6B7280] text-center py-12 animate-pulse font-medium">Loading tools...</p> : tools.length === 0 ? <p className="text-gray-500 text-center py-12 font-medium">No tools found for this status.</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {tools.map(t => (
            <div key={t.toolId} className="border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col bg-[#F9FAFB] hover:bg-white/[0.05] hover:border-white/20 transition-all duration-300 group">
              <div className="h-48 bg-white/5 relative overflow-hidden">
                {t.imageUrl ? (
                  <img src={t.imageUrl.startsWith('http') ? t.imageUrl : `http://localhost:5000${t.imageUrl}`} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl opacity-30 group-hover:scale-110 transition-transform duration-500">🛠️</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                <div className="absolute top-3 right-3 flex gap-1">
                  <span className={`px-3 py-1.5 text-xs font-black rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow text-[#111827] uppercase tracking-wider  ${t.approvalStatus === 'approved' ? 'bg-emerald-500/80 border border-emerald-400/50' : t.approvalStatus === 'rejected' ? 'bg-rose-500/80 border border-rose-400/50' : t.approvalStatus === 'suspended' ? 'bg-gray-600/80 border border-gray-400/50' : 'bg-amber-500/80 border border-amber-400/50'}`}>
                    {t.approvalStatus}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col relative z-10">
                <h4 className="font-black text-xl text-[#111827] mb-1 group-hover:text-blue-400 transition-colors">{t.title}</h4>
                <p className="text-sm text-[#6B7280] mb-4">By <span className="text-gray-200">{t.ownerName}</span></p>
                <div className="text-xs text-[#374151] mb-6 bg-white/5 border border-[#F3F4F6] p-4 rounded-xl space-y-2">
                  <p className="flex justify-between"><span>Category:</span> <span className="font-medium text-[#111827]">{t.facultyName}</span></p>
                  <p className="flex justify-between"><span>Condition:</span> <span className="font-medium text-[#111827]">{t.itemCondition}</span></p>
                  <p className="flex justify-between"><span>Price:</span> <span className="font-bold text-emerald-400">{t.cashPrice ? `EGP ${t.cashPrice}` : `${t.pointValue} pts`}</span></p>
                  <p className="flex justify-between"><span>Date:</span> <span className="font-medium text-[#111827]">{new Date(t.createdAt).toLocaleDateString()}</span></p>
                  <button onClick={() => setManageModalTool(t)} className="mt-4 w-full bg-blue-500/10 hover:bg-[#DBEAFE] text-[#1E40AF] py-2.5 rounded-lg text-xs font-bold transition-colors">
                    View Full Details
                  </button>
                </div>
                
                <div className="mt-auto grid grid-cols-2 gap-3">
                  {t.approvalStatus === 'pending' && (
                    <>
                      <button onClick={() => handleAction('approve', t.toolId)} className="bg-emerald-500 hover:bg-emerald-600 text-[#111827] py-2.5 rounded-lg text-sm font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-emerald-500/20 transition-all">Approve</button>
                      <button onClick={() => handleAction('reject', t.toolId)} className="bg-rose-500/10 hover:bg-[#FEE2E2] text-[#991B1B] py-2.5 rounded-lg text-sm font-bold transition-all">Reject</button>
                    </>
                  )}
                  {t.approvalStatus === 'approved' && (
                    <button onClick={() => handleAction('suspend', t.toolId)} className="col-span-2 bg-white/5 hover:bg-white/10 text-[#374151] py-2.5 rounded-lg text-sm font-bold border border-white/10 transition-all">Suspend Listing</button>
                  )}
                  {(t.approvalStatus === 'rejected' || t.approvalStatus === 'suspended') && (
                    <button onClick={() => handleAction('reinstate', t.toolId)} className="col-span-2 bg-blue-500/20 hover:bg-[#DBEAFE] text-[#1E40AF] py-2.5 rounded-lg text-sm font-bold transition-all">Reinstate</button>
                  )}
                  <button onClick={() => setManageModalTool(t)} className="col-span-2 mt-2 bg-white/10 hover:bg-white/20 text-[#111827] font-bold py-2.5 rounded-lg text-sm shadow-sm transition-all">Manage Listing</button>
                  <button onClick={() => handleAction('remove', t.toolId)} className="col-span-2 mt-2 text-rose-400/70 hover:text-rose-400 text-xs font-semibold py-1 transition-colors">Delete Permanently</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {manageModalTool && (
        <ManageToolModal 
          tool={manageModalTool} 
          onClose={() => setManageModalTool(null)} 
          onRefresh={fetchTools} 
        />
      )}
    </div>
  );
}

function SwapsView() {
  const [swaps, setSwaps] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSwaps = async () => {
    setLoading(true);
    try {
      const res = await api.adminGetSwaps();
      const data = await res.json();
      setSwaps(data || []);
      
      const dispRes = await api.getPendingDisputes();
      if(dispRes.ok) {
        setDisputes(await dispRes.json() || []);
      }
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchSwaps(); }, []);

  const handleForceComplete = async (id) => {
    if (!window.confirm('Force complete this swap?')) return;
    try {
      await api.adminForceCompleteSwap(id);
      fetchSwaps();
    } catch (err) { alert(err.message); }
  };

  const handleForceCancel = async (id) => {
    const reason = window.prompt('Enter cancellation reason:');
    if (!reason) return;
    try {
      await api.adminForceCancelSwap(id, reason);
      fetchSwaps();
    } catch (err) { alert(err.message); }
  };

  const handleTriggerConfirm = async (id, party) => {
    if (!window.confirm(`Trigger confirm for ${party}?`)) return;
    try {
      await api.adminTriggerConfirmSwap(id, party);
      fetchSwaps();
    } catch (err) { alert(err.message); }
  };

  const handleResolveDispute = async (id) => {
    const notes = window.prompt('Enter resolution notes:');
    if (!notes) return;
    try {
      await api.resolveDispute(id, notes);
      fetchSwaps();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-6 border-b border-white/10 pb-4">Swap Requests</h3>
      {loading ? <p className="text-[#6B7280] animate-pulse text-center py-8">Loading swaps...</p> : swaps.length === 0 ? <p className="text-gray-500 text-center py-8">No swaps found.</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-[#F9FAFB]">
              <tr>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tool</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Parties</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Status & Confirmations</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-[#6B7280] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-transparent divide-y divide-white/5">
              {swaps.map(s => (
                <tr key={s.requestId} className="hover:bg-[#6C63FF]/10 transition-colors odd:bg-[#FFFFFF] even:bg-[#181C2A] border-b border-[#F3F4F6] last:border-0">
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-[#111827] text-lg">{s.toolTitle}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                    <p>Owner: <strong className="text-gray-200">{s.ownerName}</strong></p>
                    <p className="mt-1">Requester: <strong className="text-gray-200">{s.requesterName}</strong></p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-lg shadow-sm ${s.requestStatus === 'completed' ? 'bg-[#D1FAE5] text-[#065F46]' : s.requestStatus === 'cancelled' ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#DBEAFE] text-[#1E40AF]'}`}>{s.requestStatus.toUpperCase()}</span>
                    <div className="mt-3 text-xs text-[#6B7280] flex flex-col gap-1.5 bg-white/5 p-2 rounded-lg inline-block">
                      <span className="flex items-center gap-2">Owner Confirm: {s.ownerConfirmed || s.OwnerConfirmed ? '✅' : '❌'}</span>
                      <span className="flex items-center gap-2">Requester Confirm: {s.requesterConfirmed || s.RequesterConfirmed ? '✅' : '❌'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    {s.requestStatus !== 'completed' && s.requestStatus !== 'cancelled' && (
                      <div className="flex flex-col gap-2 items-end">
                        <div className="flex gap-2">
                          {!s.ownerConfirmed && <button onClick={() => handleTriggerConfirm(s.requestId, 'owner')} className="bg-white/10 hover:bg-white/20 text-[#374151] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">Confirm Owner</button>}
                          {!s.requesterConfirmed && <button onClick={() => handleTriggerConfirm(s.requestId, 'requester')} className="bg-white/10 hover:bg-white/20 text-[#374151] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors">Confirm Requester</button>}
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleForceComplete(s.requestId)} className="bg-emerald-500/20 hover:bg-[#D1FAE5] text-[#065F46] px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors border border-emerald-500/30">Force Complete</button>
                          <button onClick={() => handleForceCancel(s.requestId)} className="bg-rose-500/20 hover:bg-[#FEE2E2] text-[#991B1B] px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors border border-rose-500/30">Force Cancel</button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Disputes Section */}
      <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-600 mb-6 mt-12 border-b border-white/10 pb-4">Pending Reports / Disputes</h3>
      {loading ? <p className="text-[#6B7280] animate-pulse text-center py-8">Loading reports...</p> : disputes.length === 0 ? <p className="text-gray-500 text-center py-8">No pending reports.</p> : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-[#F9FAFB]">
              <tr>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Report Details</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Reported By</th>
                <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Evidence</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-[#6B7280] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-transparent divide-y divide-white/5">
              {disputes.map(d => (
                <tr key={d.disputeId} className="hover:bg-red-500/10 transition-colors odd:bg-[#FFFFFF] even:bg-[#181C2A] border-b border-[#F3F4F6] last:border-0">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-red-500 mb-1">Swap #{d.swapRequestId}</p>
                    <p className="text-sm text-[#111827]">{d.reason}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                    <strong className="text-gray-200">{d.reportedByUserName}</strong>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {d.evidenceImageUrl ? (
                      <a href={d.evidenceImageUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-sm font-semibold">View Image</a>
                    ) : (
                      <span className="text-gray-500 text-sm">None</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button onClick={() => handleResolveDispute(d.disputeId)} className="bg-emerald-500/20 hover:bg-[#D1FAE5] text-[#065F46] px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors border border-emerald-500/30">
                      Resolve Issue
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function WithdrawalsView() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('withdrawals'); // withdrawals, transactions

  const fetchWithdrawals = async () => {
    try {
      const data = await api.adminGetWithdrawals();
      setWithdrawals(await data.json());
    } catch (err) {}
  };

  const fetchTransactions = async () => {
    try {
      const res = await api.adminGetPaymentsTransactions();
      setTransactions(await res.json() || []);
    } catch (err) {}
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchWithdrawals(), fetchTransactions()]);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleProcess = async (id) => {
    if(window.confirm('Mark this withdrawal as processed?')) {
      await api.adminProcessWithdrawal(id);
      loadData();
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Enter rejection reason:');
    if(reason) {
      await api.adminRejectWithdrawal(id, reason);
      loadData();
    }
  };

  const handleRefund = async (id) => {
    const reason = window.prompt('Enter reason for refund:');
    if(reason) {
      try {
        await api.adminRefundPayment(id, reason);
        loadData();
      } catch (err) { alert(err.message); }
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-cyan-500"></div>
      <div className="p-6 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Wallet & Payments</h3>
        <div className="flex bg-white/5 border border-white/10 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow overflow-hidden p-1">
          <button onClick={() => setTab('withdrawals')} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'withdrawals' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-[#111827] shadow-md' : 'text-[#6B7280] hover:text-[#111827]'}`}>Withdrawals</button>
          <button onClick={() => setTab('transactions')} className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'transactions' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-[#111827] shadow-md' : 'text-[#6B7280] hover:text-[#111827]'}`}>All Transactions</button>
        </div>
      </div>

      <div className="p-6">
        {loading ? <p className="text-[#6B7280] py-12 text-center animate-pulse font-medium">Loading data...</p> : (
          <>
            {tab === 'withdrawals' && (
              withdrawals.length === 0 ? <p className="text-gray-500 py-12 text-center font-medium">No withdrawal requests.</p> : (
                <div className="space-y-4">
                  {withdrawals.map(w => (
                    <div key={w.requestId || w.RequestId} className="flex flex-col md:flex-row md:justify-between items-start md:items-center p-5 border border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow gap-4 transition-colors">
                      <div>
                        <p className="font-black text-xl text-[#111827] mb-2">{w.amount.toFixed(2)} EGP <span className={`text-xs px-2.5 py-1 rounded-md ml-2 font-bold ${w.status === 'pending' ? 'bg-[#FEF3C7] text-[#D97706]' : w.status === 'processed' ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>{w.status.toUpperCase()}</span></p>
                        <p className="text-sm text-[#6B7280] mt-1">User: <strong className="text-gray-200">{w.userFullName}</strong> ({w.userEmail})</p>
                        <p className="text-sm text-[#6B7280] mt-1 bg-white/5 p-2 rounded-lg inline-block">Method: <strong className="text-[#111827] uppercase">{w.method}</strong> - {w.accountDetails}</p>
                        <p className="text-xs text-gray-500 mt-3">Requested: {new Date(w.requestedAt).toLocaleString()}</p>
                        {w.adminNotes && <p className="text-sm text-rose-400 mt-3 border-l-2 border-rose-500 pl-2"><strong>Notes:</strong> {w.adminNotes}</p>}
                      </div>
                      
                      {w.status === 'pending' && (
                        <div className="flex gap-3">
                          <button onClick={() => handleProcess(w.requestId || w.RequestId)} className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-[#111827] rounded-lg font-bold text-sm shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-emerald-500/20 transition-all">Process</button>
                          <button onClick={() => handleReject(w.requestId || w.RequestId)} className="px-5 py-2.5 bg-[#FEE2E2] text-[#991B1B] rounded-lg hover:brightness-95 font-bold text-sm transition-colors">Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}

            {tab === 'transactions' && (
              transactions.length === 0 ? <p className="text-gray-500 py-12 text-center font-medium">No transactions found.</p> : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-white/10">
                    <thead className="bg-[#F9FAFB]">
                      <tr>
                        <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">User</th>
                        <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Type</th>
                        <th className="px-6 py-4 text-left text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-[#6B7280] uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-transparent divide-y divide-white/5">
                      {transactions.map(tx => (
                        <tr key={tx.transactionId} className="hover:bg-[#6C63FF]/10 transition-colors odd:bg-[#FFFFFF] even:bg-[#181C2A] border-b border-[#F3F4F6] last:border-0">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">{new Date(tx.createdAt).toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#111827]">{tx.userName}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280] capitalize bg-white/5 inline-block mt-3 px-3 py-1 rounded-md ml-6">{tx.type.replace('_', ' ')}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-black">
                            <span className={tx.amount > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)} EGP
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                            {(tx.type === 'payment' || tx.type === 'deposit') && (
                              <button onClick={() => handleRefund(tx.transactionId)} className="text-rose-400 hover:text-rose-300 font-bold bg-rose-500/10 hover:brightness-95 px-3 py-1.5 rounded-lg transition-colors">Refund</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SponsorsView() {
  const [sponsors, setSponsors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSponsors = async () => {
    try {
      const data = await api.adminGetSponsoredListings();
      setSponsors(await data.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchSponsors(); }, []);

  const handleDelete = async (id) => {
    if(window.confirm('Remove this sponsored listing?')) {
      await api.adminDeleteSponsoredListing(id);
      fetchSponsors();
    }
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Sponsored Listings</h3>
      </div>

      {loading ? <p className="text-[#6B7280] text-center py-12 animate-pulse">Loading...</p> : sponsors.length === 0 ? <p className="text-gray-500 text-center py-12">No sponsored listings found.</p> : (
        <div className="space-y-4">
          {sponsors.map(s => (
            <div key={s.featuredId} className="flex flex-col md:flex-row md:justify-between items-start md:items-center p-5 border border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow gap-4 transition-colors">
              <div>
                <p className="font-bold text-xl text-[#111827] mb-2">{s.toolTitle} <span className={`text-xs px-2.5 py-1 rounded-md ml-2 font-bold ${s.isActive ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-gray-500/20 text-[#6B7280]'}`}>{s.isActive ? 'ACTIVE' : 'INACTIVE'}</span></p>
                <p className="text-sm text-[#6B7280] mt-1">Cost: <strong className="text-amber-400">{s.totalCost.toFixed(2)} EGP</strong></p>
                <p className="text-xs text-gray-500 mt-2 bg-white/5 p-2 rounded-lg inline-block">Duration: <span className="text-[#374151]">{new Date(s.startDate).toLocaleDateString()}</span> - <span className="text-[#374151]">{new Date(s.endDate).toLocaleDateString()}</span></p>
              </div>
              <button onClick={() => handleDelete(s.featuredId)} className="bg-rose-500/10 hover:bg-[#FEE2E2] text-[#991B1B] px-5 py-2.5 rounded-lg font-bold text-sm transition-colors border border-rose-500/30">Remove Sponsorship</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsView() {
  const [settings, setSettings] = useState({});
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('general'); // general, points, logs

  useEffect(() => {
    Promise.all([
      api.adminGetSettings(),
      api.adminGetLogs()
    ]).then(([s, l]) => {
      setSettings(s);
      setLogs(l);
      setLoading(false);
    });
  }, []);

  const saveSettings = async () => {
    try {
      await api.adminUpdateSettings(settings);
      alert('Settings saved successfully!');
    } catch (err) { alert('Error saving settings'); }
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if(loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-500 to-gray-300"></div>
      <div className="flex border-b border-white/10 bg-white/[0.01]">
        <button onClick={() => setTab('general')} className={`px-6 py-5 font-bold text-sm transition-colors ${tab === 'general' ? 'border-b-2 border-blue-500 text-blue-400 bg-white/5' : 'text-[#6B7280] hover:bg-white/5 hover:text-[#111827]'}`}>General Settings</button>
        <button onClick={() => setTab('points')} className={`px-6 py-5 font-bold text-sm transition-colors ${tab === 'points' ? 'border-b-2 border-blue-500 text-blue-400 bg-white/5' : 'text-[#6B7280] hover:bg-white/5 hover:text-[#111827]'}`}>Points & Finances</button>
        <button onClick={() => setTab('logs')} className={`px-6 py-5 font-bold text-sm transition-colors ${tab === 'logs' ? 'border-b-2 border-blue-500 text-blue-400 bg-white/5' : 'text-[#6B7280] hover:bg-white/5 hover:text-[#111827]'}`}>Activity Logs</button>
      </div>

      <div className="p-8">
        {tab === 'general' && (
          <div className="max-w-3xl space-y-8">
            <h3 className="text-2xl font-black text-[#111827]">Platform Configuration</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Standard Commission Rate (%)</label>
                <input type="number" step="0.01" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.CommissionRate || ''} onChange={e => handleSettingChange('CommissionRate', e.target.value)} />
                <p className="text-xs text-gray-500 mt-2">Platform cut for free users.</p>
              </div>
              
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Premium Commission Rate (%)</label>
                <input type="number" step="0.01" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.PremiumCommissionRate || ''} onChange={e => handleSettingChange('PremiumCommissionRate', e.target.value)} />
                <p className="text-xs text-gray-500 mt-2">Platform cut for premium subscribers.</p>
              </div>

              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Max Swap Duration (Days)</label>
                <input type="number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.MaxSwapDurationDays || '14'} onChange={e => handleSettingChange('MaxSwapDurationDays', e.target.value)} />
              </div>
              
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Auto-Cancel Pending Swaps (Hours)</label>
                <input type="number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.AutoCancelHours || '48'} onChange={e => handleSettingChange('AutoCancelHours', e.target.value)} />
              </div>
            </div>

            <div className="pt-6 mt-8 border-t border-white/10 flex justify-end">
              <button onClick={saveSettings} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-[#111827] font-bold py-3 px-8 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-blue-500/20 transition-all">Save Changes</button>
            </div>
          </div>
        )}

        {tab === 'points' && (
          <div className="max-w-3xl space-y-8">
            <h3 className="text-2xl font-black text-[#111827]">Points System & Economics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Point Value (in EGP)</label>
                <input type="number" step="0.01" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.PointValueEGP || '1.00'} onChange={e => handleSettingChange('PointValueEGP', e.target.value)} />
                <p className="text-xs text-gray-500 mt-2">Cash equivalent of 1 Point.</p>
              </div>
              
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Registration Bonus Points</label>
                <input type="number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.RegistrationBonusPoints || '50'} onChange={e => handleSettingChange('RegistrationBonusPoints', e.target.value)} />
                <p className="text-xs text-gray-500 mt-2">Points awarded to new verified users.</p>
              </div>

              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Premium Monthly Cost (EGP)</label>
                <input type="number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.PremiumSubCostEGP || '50'} onChange={e => handleSettingChange('PremiumSubCostEGP', e.target.value)} />
              </div>
              
              <div className="bg-[#F9FAFB] p-5 rounded-xl border border-[#F3F4F6]">
                <label className="block text-sm font-bold text-[#374151] mb-2">Sponsored Daily Cost (EGP)</label>
                <input type="number" className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-[#111827] focus:bg-black/60 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" value={settings.SponsoredListingDailyCost || '5'} onChange={e => handleSettingChange('SponsoredListingDailyCost', e.target.value)} />
              </div>
            </div>

            <div className="pt-6 mt-8 border-t border-white/10 flex justify-end">
              <button onClick={saveSettings} className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-[#111827] font-bold py-3 px-8 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-amber-500/20 transition-all">Save Changes</button>
            </div>
          </div>
        )}

        {tab === 'logs' && (
          <div className="space-y-6">
            <h3 className="text-2xl font-black text-[#111827]">Admin Action Audit Log</h3>
            <div className="bg-[#0a0a0a] rounded-xl overflow-hidden shadow-inner border border-white/10">
              <div className="max-h-[600px] overflow-y-auto p-6 custom-scrollbar text-sm font-mono space-y-4 text-[#374151]">
                {logs.length === 0 ? <p className="text-gray-500">No logs found.</p> : logs.map(l => (
                  <div key={l.logId} className="flex flex-col md:flex-row gap-2 md:gap-4 border-b border-[#F3F4F6] pb-4 hover:bg-[#F9FAFB] p-2 -mx-2 rounded transition-colors">
                    <div className="whitespace-nowrap text-gray-500 shrink-0">[{new Date(l.createdAt).toLocaleString()}]</div>
                    <div className="flex-1 leading-relaxed">
                      <span className="text-blue-400 font-bold mr-3">{l.adminName}</span>
                      <span className="text-amber-300 font-bold mr-3 bg-amber-500/10 px-2 py-0.5 rounded">{l.actionType}</span>
                      {l.targetId && <span className="bg-white/10 text-[#374151] px-2 py-0.5 rounded text-xs mr-3 font-semibold tracking-wide">Target: {l.targetId}</span>}
                      <span className="text-gray-200 block md:inline mt-1 md:mt-0">{l.targetDetails}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// ID Verifications View (Dual Verification System)
// -------------------------------------------------------------
function VerificationsView() {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVerifications = async () => {
    try {
      const data = await api.getPendingVerifications();
      setVerifications(await data.json() || []);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => { fetchVerifications(); }, []);

  const handleVerify = async (id, action) => {
    let reason = "Rejected by admin.";
    if (action === 'reject') {
      const input = window.prompt('Please enter a reason for rejection:');
      if (input === null) return; // Cancelled
      if (input.trim()) reason = input.trim();
    } else {
      if (!window.confirm('Approve this ID?')) return;
    }
    
    try {
      const r = await api.verifyUserStatus(id, action, reason);
      if (r.ok) {
        alert(`Verification ${action}d successfully!`);
        fetchVerifications();
      } else alert('Failed to process verification.');
    } catch { alert('Error processing verification.'); }
  };

  const getFullImageUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:5000${url}`;
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow border border-[#F3F4F6] overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
      <div className="p-6 border-b border-white/10">
        <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">ID Verifications Queue</h3>
        <p className="text-sm text-[#6B7280] mt-1">Review and approve Student and Graduate/Freelancer IDs manually.</p>
      </div>

      <div className="p-6">
        {loading ? <p className="text-[#6B7280] py-12 text-center animate-pulse font-medium">Loading verifications...</p> : 
         verifications.length === 0 ? <p className="text-gray-500 py-12 text-center font-medium">No pending ID verifications.</p> : (
          <div className="space-y-6">
            {verifications.map(v => (
              <div key={v.verificationId} className="flex flex-col xl:flex-row p-6 border border-white/10 bg-[#F9FAFB] hover:bg-white/[0.05] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow gap-8 transition-colors">
                
                {/* User Info Section */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <h4 className="font-black text-2xl text-[#111827]">{v.userName}</h4>
                    <span className={`px-3 py-1 text-xs font-bold rounded-lg shadow-sm ${v.userType === 'student' ? 'bg-[#DBEAFE] text-[#1E40AF]' : 'bg-[#EDE9FE] text-[#5B21B6]'}`}>
                      {v.userType?.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-[#F3F4F6]">
                    {v.userType === 'student' ? (
                      <>
                        <p className="flex justify-between"><span className="text-[#6B7280]">University:</span> <strong className="text-gray-200">{v.universityName || 'N/A'}</strong></p>
                      </>
                    ) : (
                      <>
                        <p className="flex justify-between"><span className="text-[#6B7280]">Field of Work:</span> <strong className="text-gray-200">{v.fieldOfWork || 'N/A'}</strong></p>
                        <p className="flex justify-between"><span className="text-[#6B7280]">Job Title:</span> <strong className="text-gray-200">{v.jobTitle || 'N/A'}</strong></p>
                      </>
                    )}
                    <p className="flex justify-between border-t border-white/10 pt-3"><span className="text-[#6B7280]">Submitted:</span> <span className="text-[#374151]">{new Date(v.submittedAt).toLocaleString()}</span></p>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button onClick={() => handleVerify(v.verificationId, 'approve')} className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-[#111827] rounded-xl font-bold shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow shadow-emerald-500/20 transition-all text-sm">
                      Approve ID
                    </button>
                    <button onClick={() => handleVerify(v.verificationId, 'reject')} className="flex-1 py-3 bg-rose-500/10 hover:bg-[#FEE2E2] text-[#991B1B] border border-rose-500/30 rounded-xl font-bold transition-all text-sm">
                      Reject ID
                    </button>
                  </div>
                </div>

                {/* ID Images Section */}
                <div className="flex-[1.5] grid grid-cols-1 md:grid-cols-2 gap-4">
                  {v.userType === 'student' ? (
                    <div className="col-span-1 md:col-span-2">
                      <p className="text-sm font-bold text-[#6B7280] mb-2">University ID Photo</p>
                      <a href={getFullImageUrl(v.uniIdImage)} target="_blank" rel="noreferrer" className="block relative group overflow-hidden rounded-xl border border-white/10 bg-gray-100 aspect-video shadow-md">
                        {v.uniIdImage ? (
                          <img src={getFullImageUrl(v.uniIdImage)} alt="University ID" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">No Image</div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all duration-300">
                          <span className="opacity-0 group-hover:opacity-100 text-[#111827] font-bold bg-blue-600/80 px-4 py-2 rounded-lg ">View Full Screen</span>
                        </div>
                      </a>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm font-bold text-[#6B7280] mb-2">National ID (Front)</p>
                        <a href={getFullImageUrl(v.idImageFront)} target="_blank" rel="noreferrer" className="block relative group overflow-hidden rounded-xl border border-white/10 bg-gray-100 aspect-video shadow-md">
                          {v.idImageFront ? (
                            <img src={getFullImageUrl(v.idImageFront)} alt="ID Front" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">No Image</div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all duration-300">
                            <span className="opacity-0 group-hover:opacity-100 text-[#111827] font-bold bg-blue-600/80 px-4 py-2 rounded-lg ">View</span>
                          </div>
                        </a>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#6B7280] mb-2">National ID (Back)</p>
                        <a href={getFullImageUrl(v.idImageBack)} target="_blank" rel="noreferrer" className="block relative group overflow-hidden rounded-xl border border-white/10 bg-gray-100 aspect-video shadow-md">
                          {v.idImageBack ? (
                            <img src={getFullImageUrl(v.idImageBack)} alt="ID Back" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">No Image</div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all duration-300">
                            <span className="opacity-0 group-hover:opacity-100 text-[#111827] font-bold bg-blue-600/80 px-4 py-2 rounded-lg ">View</span>
                          </div>
                        </a>
                      </div>
                    </>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
