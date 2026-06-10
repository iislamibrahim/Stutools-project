import React, { useEffect, useState } from 'react';
import { api } from '../api/api';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications(false); // get all, not just unread
      if (res.ok) {
        setNotifications(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      const res = await api.markAllRead();
      if (res.ok) fetchNotifications();
    } catch (e) {}
  };

  const handleMarkRead = async (id) => {
    try {
      const res = await api.markRead(id);
      if (res.ok) fetchNotifications();
    } catch (e) {}
  };

  if (!user) return <div style={{ textAlign: 'center', marginTop: '100px' }}>Please login to view notifications.</div>;

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', fontFamily: '"Inter", sans-serif' }}>
      <Navbar onSearch={() => {}} onNavigatePremium={() => {}} onNavigatePoints={() => {}} onNavigateRequests={() => {}} />
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 20px 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', color: '#1a1a2e', margin: 0 }}>All Notifications</h1>
          {notifications.some(n => !n.isRead) && (
            <button 
              onClick={handleMarkAllRead}
              style={{ background: '#6c63ff', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              Mark all as read
            </button>
          )}
        </div>

        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '48px' }}>📭</span>
            <h3 style={{ color: '#1a1a2e', marginTop: '16px' }}>No notifications yet</h3>
            <p style={{ color: '#5a6080' }}>When you get updates about your swaps, they'll appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map(n => {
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
              const date = new Date(n.createdAt);

              return (
                <div 
                  key={n.id} 
                  onClick={() => {
                      if (isUnread) handleMarkRead(n.id);
                      if (n.link) window.location.href = n.link;
                  }}
                  style={{ 
                    display: 'flex', gap: '16px', padding: '20px', 
                    background: isUnread ? '#fff' : '#fcfcfd', 
                    border: isUnread ? '1px solid #e0e7ff' : '1px solid #f0f0f0',
                    boxShadow: isUnread ? '0 4px 12px rgba(108, 99, 255, 0.08)' : 'none',
                    borderRadius: '12px', cursor: isUnread ? 'pointer' : 'default',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontSize: '28px', background: isUnread ? '#f0f4ff' : 'transparent', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                    {icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '16px', color: '#1a1a2e', fontWeight: isUnread ? '700' : '600' }}>
                        {displayTitle}
                      </h3>
                      <span style={{ fontSize: '12px', color: '#8a94a6' }}>
                        {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: '#5a6080', fontSize: '14px', lineHeight: '1.5' }}>{displayMessage}</p>
                  </div>
                  {isUnread && (
                    <div style={{ width: '10px', height: '10px', background: '#6c63ff', borderRadius: '50%', alignSelf: 'center' }} title="Unread" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
