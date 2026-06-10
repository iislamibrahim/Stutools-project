import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import styles from './Modal.module.css';

export function PremiumHubModal({ onClose }) {
  const { user, points, reload } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubscribe = async (tier) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const payload = { SubscriptionTier: tier };
      const r = await api.subscribe(payload);
      if (r.ok) {
        setSuccess(`Successfully subscribed to ${tier} tier!`);
        if (reload) reload();
      } else {
        const d = await r.json();
        setError(d.error || 'Failed to subscribe.');
      }
    } catch (err) {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 3000 }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <button className={styles.close} onClick={onClose}>&times;</button>
        <h2>💎 Premium Hub</h2>
        <p className={styles.sub}>Upgrade your experience using your escrow points.</p>
        
        <div style={{ background: 'rgba(123, 97, 255, 0.1)', padding: '16px', borderRadius: '12px', marginBottom: '24px', textAlign: 'center', border: '1px solid rgba(123, 97, 255, 0.3)' }}>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Your Balance</div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--p)' }}>{points} pts</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Pro Tier */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', textAlign: 'center', transition: 'var(--transition)' }} className="glass-panel">
            <h3 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Pro Tier</h3>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--p)', marginBottom: '16px' }}>500 pts <span style={{fontSize:'14px', color:'var(--text-muted)'}}>/mo</span></div>
            <ul style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.8', marginBottom: '24px', listStyle: 'none', padding: 0 }}>
              <li>✔️ Zero Swap Fees</li>
              <li>✔️ 5 Free Featured Listings</li>
              <li>✔️ Priority Support</li>
            </ul>
            <button className="btn-primary" style={{ width: '100%' }} onClick={() => handleSubscribe('Pro')} disabled={loading}>
              Subscribe
            </button>
          </div>

          {/* Elite Tier */}
          <div style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.1))', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '16px', padding: '24px', textAlign: 'center', position: 'relative' }} className="glass-panel">
            <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', fontSize: '11px', fontWeight: '800', padding: '4px 12px', borderRadius: '20px', textTransform: 'uppercase' }}>Most Popular</div>
            <h3 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Elite Tier</h3>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f59e0b', marginBottom: '16px' }}>1000 pts <span style={{fontSize:'14px', color:'var(--text-muted)'}}>/mo</span></div>
            <ul style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.8', marginBottom: '24px', listStyle: 'none', padding: 0 }}>
              <li>✔️ All Pro Features</li>
              <li>✔️ Unlimited Featured Listings</li>
              <li>✔️ Profile Badge</li>
            </ul>
            <button className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }} onClick={() => handleSubscribe('Elite')} disabled={loading}>
              Subscribe
            </button>
          </div>
        </div>

        {error && <div className={styles.msgErr}>{error}</div>}
        {success && <div className={styles.msgOk}>{success}</div>}
      </div>
    </div>
  );
}
