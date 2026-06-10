import { useState } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import styles from './Modal.module.css';
import HelpTooltip from './HelpTooltip';
import MockPaymentForm from './MockPaymentForm';

export default function PremiumPage() {
  const { user, reload } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  const isPremium = user?.accountType === 'premium';

  const handleSubscribe = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.createPremiumSubscription();
      const data = await res.json();
      
      if (res.ok) {
        setClientSecret(data.clientSecret);
        setPaymentId(data.paymentId);
        setShowCheckout(true);
      } else {
        setError(data.error || 'Failed to initiate premium subscription.');
      }
    } catch (err) {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribeWithPoints = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.createPremiumWithPoints();
      const data = await res.json();
      
      if (res.ok) {
        setSuccess('Welcome to Premium! You have been upgraded successfully.');
        if (reload) await reload();
      } else {
        setError(data.error || 'Failed to upgrade with points.');
      }
    } catch (err) {
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDowngrade = async () => {
    if (!window.confirm("Are you sure you want to cancel your premium subscription?")) return;
    try {
      const res = await api.cancelPremiumSubscription();
      if (res.ok) {
        alert("Subscription cancelled.");
        if (reload) await reload();
      } else {
        alert("Failed to cancel subscription.");
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'var(--text-main)', marginBottom: '16px' }}>💎 Upgrade to Premium</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '18px' }}>Unlock exclusive features and maximize your trading potential.</p>
        
        {isPremium && (
          <div style={{ marginTop: '20px', padding: '12px 24px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'inline-block', borderRadius: '30px', fontWeight: 'bold' }}>
            🎉 You are already a Premium member!
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
        
        {/* Free Tier */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '40px', display: 'flex', flexDirection: 'column' }} className="glass-panel">
          <h2 style={{ fontSize: '24px', color: 'var(--text-main)' }}>Free Plan</h2>
          <div style={{ fontSize: '40px', fontWeight: 'bold', color: 'var(--text-main)', margin: '20px 0' }}>0 EGP <span style={{fontSize:'16px', color:'var(--text-muted)'}}>/ forever</span></div>
          
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 30px 0', flex: 1 }}>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)' }}>✔️ Standard search visibility</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)' }}>✔️ Basic tool swapping</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)' }}>
              ✔️ Escrow points system
              <HelpTooltip text="Escrow securely holds payments until both parties confirm the swap is complete, ensuring a safe transaction." />
            </li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', opacity: 0.5 }}>❌ Map Pin Location</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', opacity: 0.5 }}>❌ Featured Deals visibility</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', opacity: 0.5 }}>❌ Profile Badges</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', opacity: 0.5 }}>❌ 2x Points Multiplier</li>
          </ul>

          <button 
            style={{ 
              width: '100%', 
              padding: '16px', 
              borderRadius: '12px', 
              border: 'none', 
              fontSize: '16px', 
              fontWeight: 'bold', 
              background: isPremium ? '#ef4444' : '#e2e8f0', 
              color: isPremium ? '#fff' : '#64748b', 
              cursor: isPremium ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
              boxShadow: isPremium ? '0 4px 15px rgba(239, 68, 68, 0.4)' : 'none'
            }} 
            disabled={!isPremium}
            onClick={handleDowngrade}
          >
            {isPremium ? 'Cancel Premium' : 'Current Plan'}
          </button>
        </div>

        {/* Premium Tier */}
        <div style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.1))', border: '2px solid rgba(245, 158, 11, 0.5)', borderRadius: '20px', padding: '40px', position: 'relative', display: 'flex', flexDirection: 'column' }} className="glass-panel">
          <div style={{ position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', fontSize: '12px', fontWeight: '800', padding: '6px 16px', borderRadius: '20px', textTransform: 'uppercase', boxShadow: '0 4px 10px rgba(245, 158, 11, 0.3)' }}>Recommended</div>
          
          <h2 style={{ fontSize: '24px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Elite Premium 👑
          </h2>
          <div style={{ fontSize: '40px', fontWeight: 'bold', color: 'var(--text-main)', margin: '20px 0' }}>50 EGP <span style={{fontSize:'16px', color:'var(--text-muted)'}}>/ month</span></div>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)', marginTop: '-15px', marginBottom: '20px' }}>or 500 Points</div>
          
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 30px 0', flex: 1 }}>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>👑 <strong style={{ color: '#f59e0b'}}>Boost Listing</strong> priority</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>🗺️ <strong>Interactive Map Pins</strong></li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>🔥 Access to <strong>Featured Deals</strong></li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>📅 <strong>Reservation System</strong></li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>🚀 <strong>Matching Priority</strong> in search</li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>🌟 Gold <strong>Profile Badge</strong></li>
            <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>💰 <strong>2x Points Rewards</strong> on swaps</li>
          </ul>

          {!isPremium && (
            <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
              <button 
                className={`${styles.btn} ${styles.primary}`} 
                style={{ flex: 1, background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', fontSize: '16px', padding: '16px', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)', border: 'none' }}
                onClick={handleSubscribe}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Pay 50 EGP'}
              </button>
              <button 
                className={`${styles.btn}`} 
                style={{ flex: 1, background: '#6c63ff', color: '#fff', fontSize: '16px', padding: '16px', boxShadow: '0 4px 15px rgba(108, 99, 255, 0.4)', border: 'none' }}
                onClick={handleSubscribeWithPoints}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Pay 500 Points'}
              </button>
            </div>
          )}
        </div>

      </div>

      {error && <div className={styles.msgErr} style={{ marginTop: '20px', textAlign: 'center' }}>{error}</div>}
      {success && <div className={styles.msgOk} style={{ marginTop: '20px', textAlign: 'center', fontSize: '18px', padding: '16px' }}>{success}</div>}

      {showCheckout && clientSecret && (
        <div className={styles.overlay} onClick={() => setShowCheckout(false)} style={{ zIndex: 3000, background: 'rgba(0,0,0,0.6)' }}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '450px', padding: '30px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '24px' }}>Secure Payment 🔒</h2>
              <button className={styles.close} onClick={() => setShowCheckout(false)} style={{ position: 'static' }}>&times;</button>
            </div>
            
            {!paymentResult && (
              <>
                <p style={{ color: '#64748b', marginBottom: '20px' }}>You are purchasing 1 month of <strong>Elite Premium</strong> for 50 EGP.</p>
                <MockPaymentForm 
                  amount={50}
                  onSuccess={async (result) => {
                    try {
                        const res = await api.confirmPayment(paymentId);
                        if (res.ok) {
                          setPaymentResult(result);
                        } else {
                          setError('Backend confirmation failed.');
                        }
                    } catch {
                        setError('Network error during confirmation.');
                    }
                  }}
                  onError={setError}
                />
              </>
            )}

            {paymentResult && (
              <div style={{ textAlign: 'center', padding: '32px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>Payment Successful!</h3>
                  <p style={{ color: '#6B7280', fontSize: '14px' }}>Transaction ID: {paymentResult.transactionId}</p>
                  <p style={{ color: '#6B7280', fontSize: '14px' }}>Amount paid: {paymentResult.amount} EGP</p>
                  <p style={{ color: '#6B7280', fontSize: '14px' }}>Card ending in: {paymentResult.last4}</p>
                  <button onClick={() => {
                      setSuccess('Payment successful! Welcome to Premium.');
                      if (reload) reload();
                      setShowCheckout(false);
                  }} style={{
                      marginTop: '20px',
                      padding: '12px 32px',
                      background: '#6C63FF',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer'
                  }}>Done</button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
