import { useState } from 'react';
import styles from './Sidebar.module.css';

export default function Sidebar({ user, pendingSwaps, onNavigate, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  const initials = user
    ? (user.fullName || user.FullName || user.email || 'PA').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  const roleStr = user?.role || user?.Role || '';
  const isAdmin = roleStr.toLowerCase() === 'administrator';

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)} 
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          color: 'var(--text-main)',
          fontSize: '24px',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: 'var(--glass-shadow)',
          position: 'relative',
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        ☰
        {pendingSwaps > 0 && (
          <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#e53935', color: '#fff', fontSize: '10px', fontWeight: 'bold', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
            {pendingSwaps}
          </span>
        )}
      </button>

      {isOpen && (
        <div 
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
        >
          <div 
            className={styles.sidebar}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.header}>
              <div className={styles.avatar}>
                {initials}
              </div>
              <div className={styles.userInfo}>
                <div className={styles.userName}>{user?.fullName || user?.FullName || 'Platform Admin'}</div>
                <div className={styles.userEmail}>{user?.email || user?.Email || 'admin@stutools.com'}</div>
              </div>
            </div>

            <button 
              className={`${styles.btn} ${styles.premiumBtn}`}
              onClick={() => { onNavigate('premium'); setIsOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18L3 6l4 3 5-5 5 5 4-3 1 12H2zm0 0h20v4H2v-4z"/></svg>
              Premium Hub
            </button>
            
            <button 
              className={`${styles.btn} ${styles.pointsBtn}`}
              onClick={() => { onNavigate('points'); setIsOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="12" r="5"/><path d="M18 17a5 5 0 0 0 0-10 M15 21l3-4"/></svg>
              Points & Rewards
            </button>
            
            <button 
              className={`${styles.btn} ${styles.standardBtn}`}
              onClick={() => { onNavigate('swaps'); setIsOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h16l-4-4M20 15H4l4 4"/></svg>
              My Swaps
              {pendingSwaps > 0 && (
                <span className={styles.badge}>
                  {pendingSwaps} new
                </span>
              )}
            </button>

            <button 
              className={`${styles.btn} ${styles.standardBtn}`}
              onClick={() => { onNavigate('reservations'); setIsOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              My Reservations
            </button>

            <button 
              className={`${styles.btn} ${styles.standardBtn}`}
              onClick={() => { onNavigate('profile'); setIsOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              My Profile
            </button>

            {isAdmin && (
              <button 
                className={`${styles.btn} ${styles.standardBtn}`}
                onClick={() => { onNavigate('admin'); setIsOpen(false); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Admin Panel
              </button>
            )}

            <div className={styles.logoutContainer}>
              <button 
                className={`${styles.btn} ${styles.logoutBtn}`}
                onClick={() => { onLogout(); setIsOpen(false); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
