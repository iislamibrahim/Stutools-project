import { useState, useEffect } from 'react';
import { api } from '../api/api';
import styles from './Modal.module.css';
import MockPaymentForm from './MockPaymentForm';

export default function PaymentModal({ swapRequest, onClose, onSuccess }) {
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [error, setError] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);

  const cashAmount = swapRequest.offeredCash || swapRequest.OfferedCash || 0;
  const platformFee = cashAmount * 0.025; // 2.5% fee
  const totalDue = cashAmount + platformFee;

  useEffect(() => {
    let mounted = true;
    async function initPayment() {
      try {
        const res = await api.createPaymentIntent(swapRequest.requestId || swapRequest.RequestId);
        const data = await res.json();
        if (res.ok && mounted) {
          setClientSecret(data.clientSecret);
          setPaymentId(data.paymentId);
        } else if (mounted) {
          setError(data.error || 'Failed to initiate payment.');
        }
      } catch {
        if (mounted) setError('Network error while initializing payment.');
      }
    }
    initPayment();
    return () => { mounted = false; };
  }, [swapRequest]);

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 3000, background: 'rgba(0,0,0,0.6)' }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '450px', padding: '30px', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '24px' }}>Secure Payment 🔒</h2>
          <button className={styles.close} onClick={onClose} style={{ position: 'static' }}>&times;</button>
        </div>

        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b' }}>Item</span>
            <span style={{ fontWeight: 'bold' }}>{swapRequest.toolTitle || swapRequest.ToolTitle}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b' }}>Amount</span>
            <span style={{ fontWeight: 'bold' }}>{cashAmount.toFixed(2)} EGP</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b' }}>Platform Fee (2.5%)</span>
            <span style={{ fontWeight: 'bold' }}>{platformFee.toFixed(2)} EGP</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px' }}>
            <span style={{ fontWeight: 'bold', color: '#1e293b' }}>Total Due</span>
            <span style={{ fontWeight: 'bold', color: '#2da878' }}>{totalDue.toFixed(2)} EGP</span>
          </div>
        </div>

        {error && <div style={{ color: '#ef4444', marginBottom: '16px', fontSize: '14px', textAlign: 'center' }}>{error}</div>}

        {!clientSecret && !error && !paymentResult && (
          <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
            Loading secure payment gateway...
          </div>
        )}

        {clientSecret && !paymentResult && (
          <MockPaymentForm 
            amount={totalDue}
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
        )}
        
        {paymentResult && (
          <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>Payment Successful!</h3>
              <p style={{ color: '#6B7280', fontSize: '14px' }}>Transaction ID: {paymentResult.transactionId}</p>
              <p style={{ color: '#6B7280', fontSize: '14px' }}>Amount paid: {paymentResult.amount} EGP</p>
              <p style={{ color: '#6B7280', fontSize: '14px' }}>Card ending in: {paymentResult.last4}</p>
              <button onClick={() => {
                  onSuccess?.();
                  onClose();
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

        {!paymentResult && (
          <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '12px', borderRadius: '8px', fontSize: '13px', marginTop: '24px', display: 'flex', gap: '8px' }}>
            <div>🛡️</div>
            <div>Your payment will be held securely in escrow and will only be released to the seller once you both confirm the swap is physically completed.</div>
          </div>
        )}
      </div>
    </div>
  );
}
