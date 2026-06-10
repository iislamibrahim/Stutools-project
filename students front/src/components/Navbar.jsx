import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/api';
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { ProfileModal } from './AuthModals';
import { CreateToolModal, MySwapsModal } from './ToolModals';
import AdminDashboard from './AdminDashboard';
import Sidebar from './Sidebar';
import styles from './Navbar.module.css';

export default function Navbar({ onSearch, onNavigateHome, onNavigatePremium, onNavigatePoints, onNavigateRequests, onNavigateNotifications, onNavigateWallet, onNavigateReservations, onNavigateHelp }) {
  const { user, points, logout } = useAuth();
  const [modal, setModal] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const [pendingSwaps, setPendingSwaps] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let ticking = false;
    const handler = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 10);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const fetchInitialData = async () => {
      try {
        const [resSwaps, resNotif] = await Promise.all([
          api.getIncoming(),
          api.getNotifications(false)
        ]);
        if (resSwaps.ok) {
          const data = await resSwaps.json();
          setPendingSwaps(data.filter(d => d.requestStatus === 'pending').length);
        }
        if (resNotif.ok) {
          setNotifications(await resNotif.json());
        }
      } catch (e) {
        console.error("Initial fetch error:", e);
      }
    };
    fetchInitialData();
    
    const interval = setInterval(async () => {
      try {
        const resSwaps = await api.getIncoming();
        if (resSwaps.ok) {
          const data = await resSwaps.json();
          setPendingSwaps(data.filter(d => d.requestStatus === 'pending').length);
        }
      } catch (e) {}
    }, 15000);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5248';
    const connection = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notifications`, {
        accessTokenFactory: () => localStorage.getItem('st_jwt')
      })
      .configureLogging(LogLevel.Information)
      .withAutomaticReconnect()
      .build();

    connection.start().catch(err => console.error("SignalR Connection Error: ", err));

    connection.on("ReceiveNotification", (notification) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return () => {
      clearInterval(interval);
      connection.stop();
    };
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      const r = await api.markAllRead();
      if (r.ok) setNotifications([]);
    } catch {}
  };

  const initials = user
    ? (user.fullName || user.FullName || '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : '';

  const handleSearch = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      onSearch(query.trim());
      document.getElementById('tools-sec')?.scrollIntoView({ behavior: 'smooth' });
    }
    if (e.key === 'Enter' && !query.trim()) onSearch('');
  };

  return (
    <>
      <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
        <a href="/" className={styles.logo} style={{ textDecoration: 'none' }}>🎓 Students Tools Exchange</a>

        <div className={styles.links}>
          <a href="#" onClick={(e) => { e.preventDefault(); setQuery(''); if(onNavigateHome) onNavigateHome(); }}>Home</a>
          <a href="#" onClick={(e) => { e.preventDefault(); onNavigateRequests(); }}>Request Board</a>
          <a href="#how">How It Works</a>
          <a href="#about">About Us</a>
        </div>

        <input
          className={styles.search}
          placeholder="🔍 Search tools…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleSearch}
        />

        <div className={styles.btns}>
          {user ? (
            <>
              <div className={styles.pill} onClick={() => setModal('profile')} style={{ cursor: 'pointer', title: 'Open Profile' }}>
                <div className={styles.av}>{initials}</div>
                <div className={styles.uname} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {user.fullName || user.FullName || 'Student'}
                  {user.verificationBadge === 'VerifiedStudent' && <span style={{ color: '#3b82f6', fontSize: '12px' }} title="Verified Student">✔️</span>}
                  {user.verificationBadge === 'VerifiedGraduate' && <span style={{ color: '#64748b', fontSize: '12px' }} title="Verified Graduate">✔️</span>}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '10px', flexShrink: 0 }}>▼</div>
              </div>
              <button onClick={onNavigateWallet} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px' }} title="Wallet">
                💰
              </button>
              <div style={{ position: 'relative' }} ref={notifRef}>
                <button className={`${styles.btn} ${styles.outline}`} onClick={() => setShowNotif(!showNotif)} style={{ padding: '8px', border: 'none', background: 'transparent', fontSize: '20px', cursor: 'pointer' }}>
                  🔔
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <span style={{ position: 'absolute', top: '0px', right: '0px', background: '#e53935', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px' }}>
                      {notifications.filter(n => !n.isRead).length}
                    </span>
                  )}
                </button>
                {showNotif && (
                  <div style={{ position: 'absolute', top: '100%', right: '0', background: '#fff', width: '350px', boxShadow: '0 8px 30px rgba(0,0,0,0.15)', borderRadius: '12px', padding: '16px', zIndex: 1000, marginTop: '8px', textAlign: 'left', border: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h4 style={{ margin: 0, color: '#1a1a2e', fontSize: '16px' }}>Notifications</h4>
                      {notifications.length > 0 && (
                        <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: '#6c63ff', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>Mark all read</button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p style={{ margin: 0, fontSize: '14px', color: '#5a6080', textAlign: 'center', padding: '20px 0' }}>No new notifications.</p>
                    ) : (
                      <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                        {notifications.slice(0, 5).map(n => {
                          const displayTitle = n.title || n.type || 'Notification';
                          const displayMessage = n.message || '';

                          let icon = '🔔';
                          if (displayTitle.toLowerCase().includes('swap request')) icon = '🔄';
                          else if (displayTitle.toLowerCase().includes('accepted')) icon = '✅';
                          else if (displayTitle.toLowerCase().includes('declined')) icon = '❌';
                          else if (displayTitle.toLowerCase().includes('completed')) icon = '✅';
                          else if (displayTitle.toLowerCase().includes('message')) icon = '💬';
                          else if (displayTitle.toLowerCase().includes('rating')) icon = '⭐';
                          else if (displayTitle.toLowerCase().includes('points')) icon = '🎁';
                          else if (displayTitle.toLowerCase().includes('complaint')) icon = '⚠️';
                          else if (displayTitle.toLowerCase().includes('premium')) icon = '👑';
                          else if (displayTitle.toLowerCase().includes('warning')) icon = '⚠️';

                          const isUnread = !n.isRead;

                          return (
                            <div key={n.id} onClick={() => { if(n.link) window.location.href = n.link; }} style={{ display: 'flex', gap: '12px', padding: '12px', background: isUnread ? '#f0f4ff' : '#fff', borderRadius: '8px', marginBottom: '8px', borderBottom: '1px solid #f0f0f0', transition: 'background 0.2s', cursor: 'pointer' }}>
                              <div style={{ fontSize: '20px' }}>{icon}</div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '600', color: '#1a1a2e', fontSize: '14px', marginBottom: '4px' }}>{displayTitle}</div>
                                <div style={{ color: '#5a6080', fontSize: '13px', lineHeight: '1.4' }}>{displayMessage}</div>
                              </div>
                              {isUnread && <div style={{ width: '8px', height: '8px', background: '#6c63ff', borderRadius: '50%', alignSelf: 'center' }} />}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <button 
                      onClick={() => { setShowNotif(false); if (onNavigateNotifications) onNavigateNotifications(); }} 
                      style={{ width: '100%', marginTop: '12px', padding: '10px', background: '#f8f9fc', border: '1px solid #eee', borderRadius: '8px', color: '#6c63ff', fontWeight: '600', cursor: 'pointer', transition: 'background 0.2s' }}>
                      See All
                    </button>
                  </div>
                )}
              </div>

              <button 
                className={`${styles.btn} ${styles.primary}`} 
                onClick={() => {
                  if (user?.verificationStatus !== 'verified') {
                    alert('You must verify your University ID before you can upload tools.');
                    return;
                  }
                  setModal('upload');
                }}
                style={{
                  background: user?.verificationStatus === 'verified' ? '' : '#e2e8f0',
                  color: user?.verificationStatus === 'verified' ? '' : '#94a3b8',
                  cursor: user?.verificationStatus === 'verified' ? 'pointer' : 'not-allowed'
                }}
                title={user?.verificationStatus !== 'verified' ? 'Verify your ID to upload tools' : ''}
              >
                {user?.verificationStatus === 'verified' ? '+ Upload Tool' : '🔒 Verify ID to Upload'}
              </button>
              <Sidebar 
                user={user} 
                pendingSwaps={pendingSwaps} 
                onNavigate={(route) => {
                  if (route === 'premium' && onNavigatePremium) {
                    onNavigatePremium();
                  } else if (route === 'points' && onNavigatePoints) {
                    onNavigatePoints();
                  } else if (route === 'reservations' && onNavigateReservations) {
                    onNavigateReservations();
                  } else {
                    setModal(route);
                  }
                }} 
                onLogout={logout} 
              />
            </>
          ) : (
            <>
              <button className={`${styles.btn} ${styles.outline}`} onClick={() => window.location.href = '/auth'}>Login</button>
              <button className={`${styles.btn} ${styles.primary}`} onClick={() => window.location.href = '/auth'}>+ Upload Tool</button>
            </>
          )}
        </div>
      </nav>
      {modal === 'upload' && (
        <CreateToolModal 
          onClose={() => setModal(null)} 
          onSuccess={() => {
            alert('Your listing has been submitted and is pending admin approval. We\'ll notify you once it\'s reviewed.');
            window.location.reload();
          }} 
        />
      )}
      {modal === 'swaps' && (
        <MySwapsModal onClose={() => setModal(null)} />
      )}
      {modal === 'profile' && (
        <ProfileModal 
          onClose={() => setModal(null)} 
          onNavigateWallet={onNavigateWallet}
          onNavigatePremium={onNavigatePremium}
        />
      )}
      {modal === 'admin' && (
        <AdminDashboard onClose={() => setModal(null)} />
      )}
    </>
  );
}
