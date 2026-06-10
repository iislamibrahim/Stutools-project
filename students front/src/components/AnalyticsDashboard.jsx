import { useState, useEffect } from 'react';
import { api } from '../api/api';

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.getAdminDashboard();
        if (res.ok) {
          const data = await res.json();
          setAnalytics(data);
        } else {
          console.error('Failed to fetch analytics data');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAnalytics();
  }, []);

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

  if (!analytics) return <p className="p-4 text-gray-400 animate-pulse">Loading analytics...</p>;

  return (
    <div className="bg-white/[0.02]  rounded-2xl shadow-2xl border border-white/10 p-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
      
      <div className="flex justify-between items-center mb-8 relative z-10">
        <div>
          <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Platform Analytics</h3>
          <p className="text-sm text-gray-400 mt-1">Real-time performance metrics</p>
        </div>
        <button 
          onClick={exportAnalyticsCsv}
          className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-2.5 px-5 rounded-xl transition-all duration-300 flex items-center gap-2 group"
        >
          <span className="group-hover:-translate-y-1 transition-transform">📥</span> Export CSV
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 relative z-10">
        <div className="bg-white/[0.03] hover:bg-white/[0.05] transition-colors rounded-xl p-6 border border-white/5 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-2">Total Swaps</div>
          <div className="text-4xl font-black text-emerald-400">{analytics.totalSwapsCompleted}</div>
          <div className="text-xs text-emerald-500/70 mt-2 font-medium bg-emerald-500/10 inline-block px-2 py-1 rounded-md">+{analytics.swapsThisMonth} this month</div>
        </div>
        
        <div className="bg-white/[0.03] hover:bg-white/[0.05] transition-colors rounded-xl p-6 border border-white/5 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-2">Commission</div>
          <div className="text-4xl font-black text-amber-400">{analytics.totalCommissionPoints} <span className="text-lg">pts</span></div>
          <div className="text-xs text-amber-500/70 mt-2 font-medium bg-amber-500/10 inline-block px-2 py-1 rounded-md">~ {analytics.totalCommissionEgp} EGP</div>
        </div>
        
        <div className="bg-white/[0.03] hover:bg-white/[0.05] transition-colors rounded-xl p-6 border border-white/5 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-2">Total Users</div>
          <div className="text-4xl font-black text-blue-400">{analytics.totalUsers}</div>
          <div className="text-xs text-blue-500/70 mt-2 font-medium bg-blue-500/10 inline-block px-2 py-1 rounded-md">+{analytics.newUsersThisMonth} this month</div>
        </div>
        
        <div className="bg-white/[0.03] hover:bg-white/[0.05] transition-colors rounded-xl p-6 border border-white/5 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-2">Resolution Rate</div>
          <div className="text-4xl font-black text-purple-400">{analytics.complaintResolutionRate}%</div>
        </div>
        
        <div className="bg-white/[0.03] hover:bg-white/[0.05] transition-colors rounded-xl p-6 border border-white/5 shadow-[0_4px_20px_rgba(0,0,0,0.2)] relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 text-6xl opacity-10">🚀</div>
          <div className="text-sm font-semibold tracking-wider text-gray-400 uppercase mb-2">Ad Clicks</div>
          <div className="text-4xl font-black text-rose-400">{analytics.sponsoredClicks}</div>
        </div>
      </div>
    </div>
  );
}
