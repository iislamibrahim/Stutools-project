import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import styles from './Modal.module.css';

export default function PointsPage() {
  const { user, points, reload } = useAuth();
  const cashBalance = user?.cashBalance ?? user?.CashBalance ?? 0;
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [convertAmount, setConvertAmount] = useState('');
  const [convertStatus, setConvertStatus] = useState('');

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const res = await api.getUserTransactions();
        if (res.ok) {
          setTransactions(await res.json());
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const handleConvert = async (e) => {
    e.preventDefault();
    setConvertStatus('');
    const amount = parseInt(convertAmount, 10);
    
    if (isNaN(amount) || amount <= 0) {
      setConvertStatus('Please enter a valid amount.');
      return;
    }
    if (amount > points) {
      setConvertStatus('Insufficient points balance.');
      return;
    }

    try {
      const res = await api.convertPointsToCash(amount);
      const data = await res.json();
      if (res.ok) {
        setConvertStatus(data.message || `Successfully converted ${amount} points to cash.`);
        setConvertAmount('');
        if (reload) await reload();
        // Refresh transactions
        const tRes = await api.getUserTransactions();
        if (tRes.ok) setTransactions(await tRes.json());
      } else {
        setConvertStatus(data.error || 'Failed to convert points.');
      }
    } catch (err) {
      setConvertStatus('An error occurred during conversion.');
    }
  };

  const cashValue = parseInt(convertAmount || '0', 10) * 0.10;
  const cashAfterCommission = cashValue * 0.88;

  if (!user) return <div style={{ textAlign: 'center', padding: '100px' }}>Please log in to view this page.</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '36px', color: 'var(--text-main)', marginBottom: '16px' }}>⭐ Points & Rewards</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '18px' }}>Manage your escrow points, earn rewards, and convert points to cash.</p>
        
        {/* Seasonal / Loyalty Banner */}
        <div style={{ marginTop: '20px', padding: '16px 24px', background: 'linear-gradient(135deg, #6c63ff, #8b84ff)', color: '#fff', borderRadius: '16px', fontWeight: 'bold', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(108, 99, 255, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>🎁</span>
            <span>Earn 50 bonus points for every friend you invite!</span>
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'normal' }}>
            Plus: Earn 50 points on your first swap, and 100 points for every 10 swaps completed!
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        {/* Left Column: Balance & Conversion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '20px', textAlign: 'center' }} className="glass-panel">
              <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '5px' }}>Points Balance</h2>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#f59e0b', margin: '5px 0' }}>{points} <span style={{ fontSize: '16px' }}>pts</span></div>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>~ {(points * 0.10).toFixed(2)} EGP Value</div>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '20px', textAlign: 'center' }} className="glass-panel">
              <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '5px' }}>Cash Wallet</h2>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#10b981', margin: '5px 0' }}>{cashBalance.toFixed(2)} <span style={{ fontSize: '16px' }}>EGP</span></div>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Ready to use or withdraw</div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '30px' }} className="glass-panel">
            <h2 style={{ fontSize: '20px', color: 'var(--text-main)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>💱 Convert Points to Cash</h2>
            <form onSubmit={handleConvert}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: 'var(--text-main)' }}>Points to Convert (1 pt = 0.10 EGP)</label>
                <input 
                  type="number" 
                  min="1" 
                  max={points} 
                  value={convertAmount} 
                  onChange={e => setConvertAmount(e.target.value)} 
                  placeholder="Enter amount..."
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none' }}
                />
              </div>
              
              <div style={{ background: 'rgba(108, 99, 255, 0.05)', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  <span>Gross Value:</span>
                  <span>{cashValue.toFixed(2)} EGP</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#ef4444' }}>
                  <span>Commission (12%):</span>
                  <span>-{(cashValue * 0.12).toFixed(2)} EGP</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: 'var(--text-main)', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                  <span>You Receive:</span>
                  <span style={{ color: '#10b981' }}>{cashAfterCommission.toFixed(2)} EGP</span>
                </div>
              </div>

              <button 
                type="submit" 
                style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'linear-gradient(135deg, #10b981, #34d399)', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                disabled={!convertAmount || convertAmount <= 0}
              >
                Convert Now
              </button>
            </form>
            {convertStatus && (
              <div style={{ marginTop: '16px', padding: '12px', borderRadius: '8px', background: convertStatus.includes('Failed') || convertStatus.includes('error') || convertStatus.includes('Insufficient') || convertStatus.includes('valid') ? '#fef2f2' : '#ecfdf5', color: convertStatus.includes('Failed') || convertStatus.includes('error') || convertStatus.includes('Insufficient') || convertStatus.includes('valid') ? '#ef4444' : '#10b981', textAlign: 'center', fontWeight: 'bold' }}>
                {convertStatus}
              </div>
            )}
          </div>

          <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(52, 211, 153, 0.1))', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '20px', padding: '30px', textAlign: 'center' }} className="glass-panel">
            <h2 style={{ fontSize: '20px', color: '#10b981', marginBottom: '12px' }}>🔗 Invite & Earn</h2>
            <p style={{ color: 'var(--text-main)', marginBottom: '20px' }}>Share your User ID with friends. When they sign up using your code, you both earn 50 points!</p>
            <div style={{ background: '#fff', padding: '12px', borderRadius: '8px', fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e', letterSpacing: '2px', userSelect: 'all', border: '2px dashed #10b981' }}>
              {user.userId}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>Your Referral Code</p>
          </div>

        </div>

        {/* Right Column: Transaction History */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '30px', display: 'flex', flexDirection: 'column', maxHeight: '800px' }} className="glass-panel">
          <h2 style={{ fontSize: '20px', color: 'var(--text-main)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>📜 Transaction History</h2>
          
          <div style={{ overflowY: 'auto', flex: 1, paddingRight: '10px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading history...</div>
            ) : transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No transactions yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {transactions.map((t, idx) => {
                  const isPositive = t.pointsAmount > 0 || t.PointsAmount > 0;
                  const amt = Math.abs(t.pointsAmount || t.PointsAmount || 0);
                  const type = t.transactionType || t.TransactionType;
                  
                  let icon = '💵';
                  if (type === 'earn') icon = '🎉';
                  if (type === 'redeem') icon = '🛒';
                  if (type === 'withdrawal') icon = '💸';

                  return (
                    <div key={t.transactionId || t.TransactionId || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ fontSize: '24px' }}>{icon}</div>
                        <div>
                          <div style={{ fontWeight: 'bold', color: 'var(--text-main)', textTransform: 'capitalize' }}>{type}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {t.transactionNote || t.TransactionNote}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {new Date(t.createdAt || t.CreatedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 'bold', fontSize: '18px', color: isPositive ? '#10b981' : '#ef4444' }}>
                        {isPositive ? '+' : '-'}{amt}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
