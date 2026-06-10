import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboardViews from './AdminDashboardViews';

export default function AdminApp() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = '/admin/login';
  };

  const navSections = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', color: 'text-blue-400' }
      ]
    },
    {
      title: 'MANAGEMENT',
      items: [
        { id: 'users', label: 'Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', color: 'text-emerald-400' },
        { id: 'listings', label: 'Listings', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z', color: 'text-amber-400', badge: '5' },
        { id: 'swaps', label: 'Swaps & Complaints', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', color: 'text-rose-400', urgent: true, badge: '2' },
        { id: 'reservations', label: 'Reservations', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', color: 'text-indigo-400' },
        { id: 'requests', label: 'Request Board', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'text-cyan-400' },
        { id: 'verifications', label: 'Verifications', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', color: 'text-purple-400', badge: '12' }
      ]
    },
    {
      title: 'FINANCE',
      items: [
        { id: 'withdrawals', label: 'Wallet & Payments', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-yellow-400' },
        { id: 'points', label: 'Points System', icon: 'M13 10V3L4 14h7v7l9-11h-7z', color: 'text-orange-400' },
        { id: 'sponsors', label: 'Sponsors', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z', color: 'text-amber-500' }
      ]
    },
    {
      title: 'PLATFORM',
      items: [
        { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9', color: 'text-fuchsia-400' },
        { id: 'analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', color: 'text-pink-400' },
        { id: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z', color: 'text-gray-400' }
      ]
    }
  ];

  const getActiveLabel = () => {
    for (let sec of navSections) {
      const it = sec.items.find(i => i.id === activeTab);
      if (it) return it.label;
    }
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-[#F8F9FC] text-[#111827] font-['Inter'] overflow-hidden">
      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 md:hidden " 
          onClick={() => setIsMobileOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 bg-[#FFFFFF] border-r border-[#F3F4F6] flex flex-col transition-all duration-300 transform 
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} 
          ${isCollapsed ? 'w-[72px]' : 'w-[240px]'}`}
      >
        <div className={`p-5 flex items-center justify-between border-b border-[#F3F4F6] h-[60px] ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="flex items-center gap-2 overflow-hidden">
            {!isCollapsed && <div className="w-2 h-2 rounded-full bg-[#6C63FF] shrink-0"></div>}
            {isCollapsed && <div className="w-6 h-6 rounded-md bg-[#F0EFFE] text-[#6C63FF] flex items-center justify-center font-bold text-xs shrink-0">S</div>}
            {!isCollapsed && (
              <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
                <h1 className="text-[16px] font-bold tracking-tight text-[#111827]">StuTools</h1>
                <span className="px-2 py-0.5 rounded-full bg-[#F0EFFE] text-[#6C63FF] text-[10px] font-bold">Admin</span>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button onClick={() => setIsCollapsed(true)} className="text-[#9CA3AF] hover:text-[#111827] transition-colors hidden md:block">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
          )}
          {isCollapsed && (
             <button onClick={() => setIsCollapsed(false)} className="absolute -right-3 top-5 bg-[#FFFFFF] border border-[#F3F4F6] rounded-full p-1 text-[#9CA3AF] hover:text-[#111827] hidden md:block shadow-sm">
               <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
               </svg>
             </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3 space-y-4">
          {navSections.map((sec, idx) => (
            <div key={idx} className="space-y-1">
              {!isCollapsed && (
                <p className="px-3 text-[11px] font-semibold text-[#9CA3AF] mt-4 mb-1 tracking-wider uppercase">{sec.title}</p>
              )}
              {sec.items.map(item => (
                <button
                  key={item.id}
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => { setActiveTab(item.id); setIsMobileOpen(false); }}
                  className={`w-full flex items-center h-[40px] ${isCollapsed ? 'justify-center px-0' : 'px-3'} rounded-[10px] text-[14px] font-medium transition-all duration-200 group
                    ${activeTab === item.id 
                      ? 'bg-[#F0EFFE] text-[#6C63FF]' 
                      : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]'
                    }`}
                >
                  <svg className={`w-[18px] h-[18px] shrink-0 transition-transform ${activeTab === item.id ? 'scale-110 text-[#6C63FF]' : `group-hover:scale-110 ${item.color}`}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                  </svg>
                  {!isCollapsed && (
                    <span className="ml-2.5 truncate">{item.label}</span>
                  )}
                  {!isCollapsed && item.badge && (
                    <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${item.urgent ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#FEF3C7] text-[#D97706]'}`}>
                      {item.badge}
                    </span>
                  )}
                  {isCollapsed && item.badge && (
                    <span className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${item.urgent ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'}`}></span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className={`p-4 border-t border-[#F3F4F6] bg-[#FFFFFF]`}>
          <div className={`flex items-center gap-3 mb-4 ${isCollapsed ? 'justify-center' : 'px-2'}`}>
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-[#F0EFFE] flex items-center justify-center text-sm font-bold text-[#6C63FF]">
                {user?.firstName?.[0] || 'A'}
              </div>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#22C55E] border-2 border-[#FFFFFF] rounded-full"></div>
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="text-[13px] font-bold text-[#111827] truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-[11px] text-[#6B7280] truncate">{user?.email}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            title={isCollapsed ? "End Session" : undefined}
            className={`w-full flex items-center justify-center gap-2 py-2 text-[13px] font-semibold text-[#6B7280] hover:text-[#991B1B] hover:bg-[#FEE2E2] rounded-[10px] transition-colors`}
          >
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!isCollapsed && <span>End Session</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header Bar */}
        <header className="h-[60px] shrink-0 bg-[#FFFFFF] border-b border-[#F3F4F6] flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileOpen(true)} className="md:hidden text-[#6B7280] hover:text-[#111827]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <h2 className="text-[18px] font-semibold text-[#111827] tracking-tight">{getActiveLabel()}</h2>
              <span className="text-[#F3F4F6] hidden sm:block">|</span>
              <p className="text-[12px] text-[#9CA3AF] hidden sm:block">Admin OS / {getActiveLabel()}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="hidden lg:flex items-center bg-[#F9FAFB] border border-[#F3F4F6] rounded-[10px] px-3 py-1.5 w-[220px] focus-within:border-[#6C63FF]/50 transition-colors">
              <svg className="w-4 h-4 text-[#9CA3AF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-[13px] text-[#111827] w-full ml-2 placeholder-[#9CA3AF]" />
            </div>

            <div className="flex items-center gap-3 border-r border-[#F3F4F6] pr-5">
              <span className="text-[12px] font-mono text-[#9CA3AF] hidden sm:block">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <button className="relative text-[#6B7280] hover:text-[#111827] transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#EF4444] rounded-full border border-[#FFFFFF]"></span>
            </button>
            
            <div className="w-8 h-8 rounded-full bg-[#F0EFFE] flex items-center justify-center text-[12px] font-bold text-[#6C63FF] border border-[#E5E7EB]">
              {user?.firstName?.[0] || 'A'}
            </div>
          </div>
        </header>

        {/* Dashboard Views */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AdminDashboardViews activeTab={activeTab} />
          </div>
        </main>
      </div>
    </div>
  );
}
