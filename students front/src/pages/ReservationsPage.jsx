import React, { useEffect, useState } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function ReservationsPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState({ incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const res = await api.getDashboardReservations();
        if (res.ok) {
          const data = await res.json();
          setReservations({ incoming: data.incoming || [], outgoing: data.outgoing || [] });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchReservations();
  }, [user]);

  const handleAction = async (reservationId, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this reservation?`)) return;
    try {
      const fn = action === 'cancel' ? api.cancelReservation : api.respondToReservation;
      const res = await fn(action === 'cancel' ? reservationId : { ReservationId: reservationId, Action: action });
      if (res.ok) {
        alert(`Reservation ${action}ed successfully.`);
        const data = await (await api.getDashboardReservations()).json();
        setReservations({ incoming: data.incoming || [], outgoing: data.outgoing || [] });
      } else {
        const err = await res.json();
        alert(err.error || `Failed to ${action} reservation.`);
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  if (!user) return <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Please login first.</div>;
  if (loading) return (
    <div style={{ padding: '80px', textAlign: 'center', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--p)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      <p style={{ fontSize: '18px', fontWeight: '500' }}>Loading your reservations...</p>
    </div>
  );

  const { outgoing, incoming } = reservations;

  const getStatusBadge = (status) => {
    let color, bg, icon;
    switch (status.toLowerCase()) {
      case 'pending': color = '#f59e0b'; bg = 'rgba(245, 158, 11, 0.1)'; icon = '⏳'; break;
      case 'active': color = '#10b981'; bg = 'rgba(16, 185, 129, 0.1)'; icon = '✅'; break;
      case 'cancelled': 
      case 'declined': color = '#ef4444'; bg = 'rgba(239, 68, 68, 0.1)'; icon = '❌'; break;
      case 'expired': color = '#94a3b8'; bg = 'rgba(148, 163, 184, 0.1)'; icon = '⌛'; break;
      default: color = '#94a3b8'; bg = 'rgba(148, 163, 184, 0.1)'; icon = '•'; break;
    }
    return (
      <span style={{ background: bg, color: color, padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {icon} {status}
      </span>
    );
  };

  const EmptyState = ({ message, subMessage, icon }) => (
    <div className="glass-panel" style={{ padding: '40px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
      <div style={{ fontSize: '48px', opacity: 0.8 }}>{icon}</div>
      <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '18px', fontWeight: '500' }}>{message}</h3>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>{subMessage}</p>
    </div>
  );

  const renderCard = (r, isIncoming) => (
    <div key={r.reservationId} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '20px', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', color: 'var(--text-main)', fontWeight: '600', lineHeight: '1.3' }}>{r.toolName}</h3>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ opacity: 0.8 }}>{isIncoming ? '👤 Requester:' : '👤 Owner:'}</span>
            <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{isIncoming ? r.reserverName : r.ownerName}</span>
          </p>
        </div>
        {getStatusBadge(r.status)}
      </div>
      
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '4px' }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 auto' }}>
          <span style={{ fontSize: '16px' }}>📅</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', fontWeight: '600' }}>Dates</span>
            <span style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: '500' }}>
              {new Date(r.startDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})} - {new Date(r.endDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
            </span>
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', flex: '0 1 auto' }}>
          <span style={{ fontSize: '16px' }}>💰</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', fontWeight: '600' }}>Points</span>
            <span style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: '600', color: 'var(--warning)' }}>{r.pointsHeld} pts</span>
          </div>
        </div>
      </div>

      {!isIncoming && (r.status === 'pending' || r.status === 'active') && (
        <button 
          onClick={() => handleAction(r.reservationId, 'cancel')}
          style={{ marginTop: 'auto', width: '100%', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.transform = 'translateY(0)' }}
        >
          Cancel Reservation
        </button>
      )}

      {isIncoming && r.status === 'pending' && (
        <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
          <button 
            onClick={() => handleAction(r.reservationId, 'accept')}
            style={{ flex: 1, padding: '10px', background: 'var(--p-gradient)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(123, 97, 255, 0.3)' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Accept
          </button>
          <button 
            onClick={() => handleAction(r.reservationId, 'decline')}
            style={{ flex: 1, padding: '10px', background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'translateY(0)' }}
          >
            Decline
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '60px 20px', minHeight: '80vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--p-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: '#fff', boxShadow: '0 8px 24px rgba(123, 97, 255, 0.3)' }}>
          🎟️
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '32px', fontWeight: '700', letterSpacing: '-0.5px' }} className="text-gradient">My Reservations</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '15px' }}>Manage your incoming and outgoing tool reservations</p>
        </div>
      </div>

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>

      <section style={{ marginBottom: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(96, 165, 250, 0.1)', color: 'var(--p2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
          </div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: 'var(--text-main)' }}>Outgoing (Tools I Requested)</h2>
        </div>
        
        {outgoing.length === 0 ? (
          <EmptyState 
            icon="📤" 
            message="No outgoing reservations" 
            subMessage="When you request to reserve a tool, it will appear here." 
          />
        ) : (
          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {outgoing.map(r => renderCard(r, false))}
          </div>
        )}
      </section>

      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(123, 97, 255, 0.1)', color: 'var(--p)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
          </div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: 'var(--text-main)' }}>Incoming (Requests for My Tools)</h2>
        </div>

        {incoming.length === 0 ? (
          <EmptyState 
            icon="📥" 
            message="No incoming reservations" 
            subMessage="When someone requests to reserve your tools, they will appear here." 
          />
        ) : (
          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {incoming.map(r => renderCard(r, true))}
          </div>
        )}
      </section>
    </div>
  );
}
