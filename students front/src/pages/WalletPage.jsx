import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import HelpTooltip from '../components/HelpTooltip';

export default function WalletPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Withdrawal Modal State
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [form, setForm] = useState({ amount: '', method: 'vodafone', accountDetails: '', password: '' });
  const [withdrawing, setWithdrawing] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  
  const [filter, setFilter] = useState('all');

  const fetchWallet = async () => {
    setLoading(true);
    try {
      const res = await api.getWalletDashboard();
      if (res.ok) {
        setData(await res.json());
      } else {
        setError('Failed to load wallet data.');
      }
    } catch (err) {
      setError('Error connecting to server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.accountDetails || !form.password) {
      setMsg({ type: 'err', text: 'Please fill all required fields.' });
      return;
    }

    const amt = parseFloat(form.amount);
    if (amt < 50) return setMsg({ type: 'err', text: 'Minimum withdrawal is 50 EGP.' });
    if (amt > data?.cashBalance) return setMsg({ type: 'err', text: 'Insufficient balance.' });

    setWithdrawing(true);
    setMsg({ type: '', text: '' });
    
    try {
      const res = await api.requestWithdrawal({ 
        amount: amt, 
        method: form.method, 
        accountDetails: form.accountDetails, 
        password: form.password 
      });
      
      const resData = await res.json();
      if (res.ok) {
        setMsg({ type: 'ok', text: resData.message || 'Withdrawal requested successfully!' });
        setTimeout(() => {
          setShowWithdraw(false);
          fetchWallet();
        }, 2000);
      } else {
        setMsg({ type: 'err', text: resData.error || 'Failed to request withdrawal.' });
      }
    } catch (err) {
      setMsg({ type: 'err', text: 'Network error.' });
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) return <div className="page-container" style={{ paddingTop: '100px', textAlign: 'center' }}>Loading Wallet...</div>;
  if (error) return <div className="page-container" style={{ paddingTop: '100px', color: 'red', textAlign: 'center' }}>{error}</div>;
  if (!data) return null;

  const filteredHistory = data.history.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'earned' && (t.type === 'earned' || t.type === 'converted_from_points')) return true;
    if (filter === 'withdrawn' && t.type === 'withdrawn') return true;
    if (filter === 'refunded' && t.type === 'refunded') return true;
    return false;
  });

  return (
    <div className="page-container" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '32px' }}>My Wallet 💰</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage your earnings and request withdrawals safely.</p>
          </div>
          <button 
            className="btn-primary" 
            onClick={() => {
              if (data.cashBalance < 50) {
                alert('You need at least 50 EGP in your Available Balance to request a withdrawal. You can convert your Points to Cash in the Points tab!');
              } else {
                setShowWithdraw(true);
              }
            }}
            style={{ 
              padding: '12px 24px', 
              fontSize: '16px', 
              borderRadius: '12px',
              opacity: data.cashBalance < 50 ? 0.6 : 1,
              cursor: data.cashBalance < 50 ? 'not-allowed' : 'pointer'
            }}
          >
            Withdraw Cash
          </button>
        </div>

        {msg.text && (
          <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '12px', fontSize: '15px', background: msg.type === 'ok' ? 'rgba(45,168,120,0.1)' : 'rgba(229,57,53,0.1)', color: msg.type === 'ok' ? '#2da878' : '#e53935' }}>
            {msg.text}
          </div>
        )}

        {/* Balance Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '40px' }}>
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderTop: '4px solid #2da878' }}>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Available Balance
              <HelpTooltip text="Funds that have been released from escrow after a successful swap and are ready to be withdrawn." />
            </div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#2da878', margin: '12px 0' }}>{data.cashBalance.toFixed(2)} EGP</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Ready for withdrawal</div>
          </div>
          
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderTop: '4px solid #fbc02d' }}>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Points Balance
              <HelpTooltip text="Points earned from lending tools. You can use them to borrow tools or convert them to cash." />
            </div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#fbc02d', margin: '12px 0' }}>⭐ {data.pointsBalance.toFixed(0)}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>~ {(data.pointsBalance * 0.1).toFixed(2)} EGP Value</div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderTop: '4px solid var(--p)' }}>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Total Earned</div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--p)', margin: '12px 0' }}>{data.totalEarned.toFixed(2)} EGP</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>All time earnings</div>
          </div>

          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderTop: '4px solid #e53935' }}>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Total Withdrawn</div>
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#e53935', margin: '12px 0' }}>{data.totalWithdrawn.toFixed(2)} EGP</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Successfully processed</div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ margin: 0 }}>Transaction History</h2>
            <select 
              value={filter} 
              onChange={e => setFilter(e.target.value)}
              style={{ background: 'var(--bg)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '8px 16px', borderRadius: '8px' }}
            >
              <option value="all">All Transactions</option>
              <option value="earned">Earned & Converted</option>
              <option value="withdrawn">Withdrawn</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No transactions found.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '12px' }}>Date</th>
                    <th style={{ padding: '12px' }}>Type</th>
                    <th style={{ padding: '12px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map(t => (
                    <tr key={t.transactionId} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '16px 12px', color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleString()}</td>
                      <td style={{ padding: '16px 12px', textTransform: 'capitalize' }}>
                        {t.type.replace('_', ' ')}
                      </td>
                      <td style={{ padding: '16px 12px', fontWeight: 'bold', color: t.amount > 0 ? '#2da878' : '#e53935' }}>
                        {t.amount > 0 ? '+' : ''}{t.amount.toFixed(2)} EGP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Withdrawal Modal */}
      {showWithdraw && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '32px', position: 'relative' }}>
            <button 
              onClick={() => setShowWithdraw(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '24px', cursor: 'pointer' }}
            >
              &times;
            </button>
            <h2 style={{ margin: '0 0 8px 0' }}>Request Withdrawal</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>Minimum 50 EGP. Processing takes up to 24 hours.</p>
            
            <form onSubmit={handleWithdraw}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Amount (EGP)</label>
                <input 
                  type="number" 
                  min="50" 
                  max={Math.max(50, data.cashBalance)}
                  step="1"
                  required
                  value={form.amount} 
                  onChange={e => setForm({...form, amount: e.target.value})} 
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-main)' }} 
                  placeholder="e.g. 100"
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Withdrawal Method</label>
                <select 
                  value={form.method} 
                  onChange={e => setForm({...form, method: e.target.value})} 
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-main)' }}
                >
                  <option value="vodafone">Vodafone Cash</option>
                  <option value="instapay">Instapay</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="fawry">Fawry</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                  {form.method === 'vodafone' ? 'Vodafone Cash Number' : 
                   form.method === 'instapay' ? 'Instapay Address (IPA)' : 
                   form.method === 'bank' ? 'Bank Account IBAN' : 'Fawry Number'}
                </label>
                <input 
                  type="text" 
                  required
                  value={form.accountDetails} 
                  onChange={e => setForm({...form, accountDetails: e.target.value})} 
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-main)' }} 
                  placeholder="Enter details"
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Confirm Password</label>
                <input 
                  type="password" 
                  required
                  value={form.password} 
                  onChange={e => setForm({...form, password: e.target.value})} 
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-main)' }} 
                  placeholder="Enter your account password"
                />
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                disabled={withdrawing}
                style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '8px' }}
              >
                {withdrawing ? 'Processing...' : 'Confirm Withdrawal'}
              </button>

              {msg.text && (
                <div style={{ marginTop: '16px', padding: '12px', borderRadius: '8px', fontSize: '14px', textAlign: 'center', background: msg.type === 'ok' ? 'rgba(45,168,120,0.1)' : 'rgba(229,57,53,0.1)', color: msg.type === 'ok' ? '#2da878' : '#e53935' }}>
                  {msg.text}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
