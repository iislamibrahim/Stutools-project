import React, { useState } from 'react';

// DEMO MODE: This is a mock payment form for graduation project demonstration.
// In production, replace with Stripe Elements or Paymob SDK.
// Test cards: 4242424242424242 (success), 4000000000000002 (declined)
const MockPaymentForm = ({ amount, onSuccess, onError, type = 'swap' }) => {
    const [loading, setLoading] = useState(false);
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [error, setError] = useState(null);

    const formatCardNumber = (value) => {
        return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
    };

    const formatExpiry = (value) => {
        return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        // Mock validation
        if (cardNumber.replace(/\s/g, '').length < 16) {
            setError('Please enter a valid 16-digit card number');
            return;
        }
        if (expiry.length < 5) {
            setError('Please enter a valid expiry date');
            return;
        }
        if (cvv.length < 3) {
            setError('Please enter a valid CVV');
            return;
        }

        // Simulate declined card
        if (cardNumber.replace(/\s/g, '') === '4000000000000002') {
            setError('Your card was declined. Please try another card.');
            return;
        }

        setLoading(true);

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock success
        const mockResult = {
            transactionId: 'MOCK_' + Date.now(),
            amount: amount,
            status: 'succeeded',
            last4: cardNumber.replace(/\s/g, '').slice(-4)
        };

        setLoading(false);
        onSuccess(mockResult);
    };

    return (
        <form onSubmit={handleSubmit}>

            {/* Demo notice */}
            <div style={{
                background: '#F0EFFE',
                border: '1px solid #6C63FF',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#6C63FF'
            }}>
                Demo Mode — Use any 16-digit number. Use 4000000000000002 to test a declined card.
            </div>

            {/* Card number */}
            <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>
                    Card Number
                </label>
                <input
                    type="text"
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength={19}
                    style={{
                        width: '100%',
                        padding: '12px 14px',
                        border: '1px solid #E5E7EB',
                        borderRadius: '10px',
                        fontSize: '15px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#111827',
                        background: '#ffffff'
                    }}
                />
            </div>

            {/* Expiry and CVV */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>
                        Expiry Date
                    </label>
                    <input
                        type="text"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={e => setExpiry(formatExpiry(e.target.value))}
                        maxLength={5}
                        style={{
                            width: '100%',
                            padding: '12px 14px',
                            border: '1px solid #E5E7EB',
                            borderRadius: '10px',
                            fontSize: '15px',
                            outline: 'none',
                            boxSizing: 'border-box',
                            color: '#111827',
                            background: '#ffffff'
                        }}
                    />
                </div>
                <div>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>
                        CVV
                    </label>
                    <input
                        type="text"
                        placeholder="123"
                        value={cvv}
                        onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        maxLength={3}
                        style={{
                            width: '100%',
                            padding: '12px 14px',
                            border: '1px solid #E5E7EB',
                            borderRadius: '10px',
                            fontSize: '15px',
                            outline: 'none',
                            boxSizing: 'border-box',
                            color: '#111827',
                            background: '#ffffff'
                        }}
                    />
                </div>
            </div>

            {/* Error message */}
            {error && (
                <div style={{
                    background: '#FEE2E2',
                    color: '#991B1B',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    marginBottom: '14px'
                }}>
                    {error}
                </div>
            )}

            {/* Amount summary */}
            <div style={{
                background: '#F9FAFB',
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '13px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#6B7280' }}>
                    <span>Item price</span>
                    <span>{(amount / 1.025).toFixed(2)} EGP</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#6B7280' }}>
                    <span>Platform fee (2.5%)</span>
                    <span>{(amount * 0.025).toFixed(2)} EGP</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#111827', borderTop: '1px solid #E5E7EB', paddingTop: '8px', marginTop: '4px' }}>
                    <span>Total</span>
                    <span>{amount} EGP</span>
                </div>
            </div>

            {/* Submit button */}
            <button
                type="submit"
                disabled={loading}
                style={{
                    width: '100%',
                    padding: '14px',
                    background: loading ? '#9CA3AF' : '#6C63FF',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                }}
            >
                {loading ? (
                    <>
                        <span style={{
                            width: '16px', height: '16px',
                            border: '2px solid rgba(255,255,255,0.3)',
                            borderTop: '2px solid white',
                            borderRadius: '50%',
                            animation: 'spin 0.8s linear infinite',
                            display: 'inline-block'
                        }}/>
                        Processing...
                    </>
                ) : `Pay ${amount} EGP`}
            </button>

            <p style={{ textAlign: 'center', fontSize: '12px', color: '#9CA3AF', marginTop: '12px' }}>
                🔒 Demo payment — no real charges
            </p>

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </form>
    );
};

export default MockPaymentForm;
