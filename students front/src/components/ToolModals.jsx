import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import styles from './Modal.module.css';
import ToolFormWizard from './ToolFormWizard';
import PaymentModal from './PaymentModal';
import HelpTooltip from './HelpTooltip';

const getFullImgUrl = (url) => url ? (url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL || 'http://localhost:5032'}${url}`) : null;

const CATEGORIES = [
  { id: 1, name: 'Engineering Tools' },
  { id: 2, name: 'Arts Tools' },
  { id: 3, name: 'Dentistry Tools' },
  { id: 4, name: 'Medical Tools' },
  { id: 5, name: 'Applied Arts Tools' },
  { id: 6, name: 'Architecture Tools' },
  { id: 7, name: 'Pharmacy Tools' },
  { id: 8, name: 'Computer Science' },
  { id: 9, name: 'Textbooks' },
  { id: 10, name: 'Stationery' },
];

export function CreateToolModal({ onClose, onSuccess }) {
  return <ToolFormWizard isEdit={false} onClose={onClose} onSuccess={onSuccess} />;
}

export function EditToolModal({ tool, onClose, onSuccess }) {
  return <ToolFormWizard initialData={tool} isEdit={true} onClose={onClose} onSuccess={onSuccess} />;
}

export function ToolDetailsModal({ tool, onClose, onRequestSwap, onEdit, onDelete, onReserve, onSelectAlternative }) {
  const { user } = useAuth();
  if (!tool) return null;
  
  const mainImage = tool.imageUrl || tool.ImageUrl;
  const additionalImages = tool.additionalImages || tool.AdditionalImages || [];
  const allImages = mainImage ? [mainImage, ...additionalImages] : additionalImages;
  const [selectedImage, setSelectedImage] = useState(allImages[0] || null);
  const [alternatives, setAlternatives] = useState([]);
  const [altsLoading, setAltsLoading] = useState(false);

  useEffect(() => {
    if (tool && (tool.toolId || tool.Id)) {
      setAltsLoading(true);
      api.getAlternatives(tool.toolId || tool.Id)
        .then(res => res.json())
        .then(data => setAlternatives(data || []))
        .catch(() => {})
        .finally(() => setAltsLoading(false));
    }
  }, [tool]);
  
  const isPremium = user?.accountType === 'premium' || user?.AccountType === 'premium';

  const title = tool.title || tool.Title || 'Untitled';
  const desc = tool.description || tool.Description || 'No description provided.';
  const cond = tool.itemCondition || tool.ItemCondition || 'N/A';
  const price = tool.cashPrice || tool.CashPrice;
  const pts = tool.pointValue || tool.PointValue;
  const loc = tool.locationText || tool.LocationText || 'Unspecified location';
  const status = tool.availabilityStatus || tool.AvailabilityStatus || 'available';
  const ownerId = tool.ownerUserId || tool.OwnerUserId;
  const isOwner = user && (user.userId === ownerId || user.role === 'admin' || user.Role === 'admin');
  const owner = tool.ownerFullName || tool.OwnerFullName || tool.ownerName || tool.OwnerName || 'A Student';
  const ownerEmail = tool.ownerEmail || tool.OwnerEmail;
  const ownerPhone = tool.ownerPhoneNumber || tool.OwnerPhoneNumber;
  const cat = tool.categoryName || tool.CategoryName || 'General';
  
  const priceStr = price ? `EGP ${price}` : pts ? `${pts} pts (~ ${(pts * 0.1).toFixed(0)} EGP)` : 'Free / Swap Only';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '850px', width: '90%' }}>
        <button className={styles.close} onClick={onClose}>&times;</button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <span style={{ background: '#e2e5f5', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', color: '#6c63ff', marginRight: '8px' }}>{cat}</span>
            <span style={{ background: status === 'available' ? '#e6f4ea' : '#fce8e6', color: status === 'available' ? '#137333' : '#c5221f', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>{status}</span>
          </div>
          <div style={{ fontWeight: 'bold', fontSize: '20px', color: '#10b981' }}>{priceStr}</div>
        </div>

        <h2 style={{ marginBottom: '8px' }}>{title}</h2>
        <p className={styles.sub} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          Offered by <strong>{isOwner ? 'You' : owner}</strong>
          {(() => {
            let badge = tool.ownerVerificationBadge || tool.OwnerVerificationBadge || 'Unverified';
            if (badge === 'Unverified' && (tool.ownerVerificationStatus === 'verified' || tool.OwnerVerificationStatus === 'verified')) {
                badge = 'VerifiedStudent';
            }
            if (isOwner || badge === 'Unverified') return null;
            return (
              <span style={{ 
                background: badge === 'VerifiedStudent' ? '#3b82f6' : badge === 'VerifiedGraduate' ? '#64748b' : '#f59e0b', 
                color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '12px', fontWeight: 'bold' 
              }}>
                {badge === 'VerifiedStudent' ? '✔️ Student' : badge === 'VerifiedGraduate' ? '✔️ Graduate' : 'Unverified'}
              </span>
            );
          })()}
          <span>• 📍 {loc}</span>
        </p>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {ownerEmail && (
            <a href={`mailto:${ownerEmail}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#e8f4ff', color: '#1976d2', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', textDecoration: 'none', fontWeight: '600' }}>
              ✉️ {ownerEmail}
            </a>
          )}
          {ownerPhone && (
            <a href={`tel:${ownerPhone}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#e8fff5', color: '#2da878', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', textDecoration: 'none', fontWeight: '600' }}>
              📞 {ownerPhone}
            </a>
          )}
        </div>

        <div style={{ background: '#f8f9fc', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
          
          {allImages.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ width: '100%', height: '400px', background: '#e2e8f0', borderRadius: '16px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <img src={getFullImgUrl(selectedImage)} alt="Selected Tool" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              {allImages.length > 1 && (
                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {allImages.map((img, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedImage(img)}
                      style={{ 
                        minWidth: '80px', height: '80px', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', 
                        border: selectedImage === img ? '3px solid #6c63ff' : '3px solid transparent',
                        transition: 'border 0.2s'
                      }}
                    >
                      <img src={getFullImgUrl(img)} alt={`Thumbnail ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <h4 style={{ margin: '0 0 8px 0', color: '#1a1a2e' }}>Description</h4>
          <div style={{ margin: 0, color: '#5a6080', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {desc.split(/(\*\*.*?\*\*)/g).map((part, idx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={idx}>{part.slice(2, -2)}</strong>;
              }
              return part;
            })}
          </div>
        </div>

        {tool.approvalStatus === 'rejected' && tool.rejectionReason && (
          <div style={{ background: '#fef2f2', border: '1px solid #f87171', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#b91c1c' }}>Listing Rejected</h4>
            <p style={{ margin: 0, color: '#991b1b', lineHeight: 1.5 }}><strong>Reason:</strong> {tool.rejectionReason}</p>
          </div>
        )}

        {/* Intelligent Alternatives */}
        {alternatives.length > 0 && (
          <div style={{ marginBottom: '24px', paddingTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <h4 style={{ margin: '0 0 24px 0', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '22px', fontWeight: '800', letterSpacing: '0.5px' }}>
              ✨ <span style={{ background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Intelligent Matches</span>
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
              {alternatives.map((alt, idx) => {
                const altMainImg = alt.imageUrl || alt.ImageUrl;
                const altTitle = alt.title || alt.Title || 'Untitled';
                const altCond = alt.itemCondition || alt.ItemCondition || '';
                const altPrice = alt.cashPrice ? `EGP ${alt.cashPrice}` : alt.pointValue ? `${alt.pointValue} pts` : 'Swap / Free';
                
                return (
                  <div 
                    key={idx}
                    onClick={() => { if (onSelectAlternative) onSelectAlternative(alt); }}
                    style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '20px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', flexDirection: 'column', backdropFilter: 'blur(10px)' }}
                    onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.4)'; e.currentTarget.style.border = '1px solid rgba(245, 158, 11, 0.6)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.1)'; }}
                  >
                    <div style={{ width: '100%', height: '180px', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                      {altMainImg ? <img src={getFullImgUrl(altMainImg)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="alt tool" /> : <span style={{ fontSize: '40px', opacity: 0.5 }}>🛠️</span>}
                      <div style={{ position: 'absolute', bottom: '12px', right: '12px', background: 'rgba(16, 185, 129, 0.95)', color: '#fff', padding: '6px 14px', borderRadius: '16px', fontSize: '14px', fontWeight: 'bold', backdropFilter: 'blur(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                        {altPrice}
                      </div>
                    </div>
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h5 style={{ margin: '0 0 12px 0', fontSize: '17px', color: '#e2e8f0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: '1.5' }}>{altTitle}</h5>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#cbd5e1', background: 'rgba(255, 255, 255, 0.12)', padding: '6px 12px', borderRadius: '14px', alignSelf: 'flex-start', marginTop: 'auto', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {altCond.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ flex: 1, background: '#f8f9fc', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#a0a8c8', textTransform: 'uppercase', fontWeight: 'bold' }}>Condition</div>
            <div style={{ fontWeight: '600', color: '#1a1a2e', marginTop: '4px' }}>{cond.replace('_', ' ')}</div>
          </div>
          {tool.createdAt && (
            <div style={{ flex: 1, background: '#f8f9fc', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#a0a8c8', textTransform: 'uppercase', fontWeight: 'bold' }}>Listed On</div>
              <div style={{ fontWeight: '600', color: '#1a1a2e', marginTop: '4px' }}>{new Date(tool.createdAt).toLocaleDateString()}</div>
            </div>
          )}
        </div>

        {isOwner ? (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className={styles.fbtn} style={{ flex: 1, background: '#fbc02d', color: '#1a1a2e' }} onClick={onEdit}>Edit Tool</button>
            <button className={styles.fbtn} style={{ flex: 1, background: '#e53935' }} onClick={onDelete}>Delete Tool</button>
            <button 
              className={styles.fbtn} 
              style={{ flex: '1 1 100%', background: isPremium ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : '#e2e8f0', color: isPremium ? '#fff' : '#94a3b8', cursor: isPremium ? 'pointer' : 'not-allowed' }}
              onClick={async () => {
                if (!isPremium) return;
                try {
                  const r = await api.createFeatured({ toolId: tool.toolId || tool.Id });
                  if (r.ok) alert('Tool boosted successfully!');
                  else alert('Failed to boost tool.');
                } catch { alert('Network error'); }
              }}
            >
              {isPremium ? '🚀 Boost Listing' : '🔒 Boost Listing (Premium)'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
            <button 
              className={styles.fbtn} 
              style={{ background: user?.verificationStatus === 'verified' ? '#6c63ff' : '#e2e8f0', color: user?.verificationStatus === 'verified' ? '#fff' : '#94a3b8', cursor: user?.verificationStatus === 'verified' ? 'pointer' : 'not-allowed' }}
              onClick={() => {
                if (user?.verificationStatus !== 'verified') {
                  alert('You must verify your University ID before you can request swaps.');
                  return;
                }
                onRequestSwap();
              }}
              title={user?.verificationStatus !== 'verified' ? 'Verify your ID to request a swap' : ''}
            >
              {user?.verificationStatus === 'verified' ? 'Request Swap' : '🔒 Verify ID to Swap'}
            </button>
            <button 
              className={styles.fbtn} 
              style={{ background: isPremium ? '#f59e0b' : '#e2e8f0', color: isPremium ? '#fff' : '#94a3b8', cursor: isPremium ? 'pointer' : 'not-allowed' }}
              onClick={() => {
                if (!isPremium) {
                  alert('Upgrade to Premium to reserve tools');
                  return;
                }
                if (onReserve) {
                  onReserve(tool);
                } else if (window.handleOpenReservationModal) {
                  window.handleOpenReservationModal(tool);
                } else {
                  alert('Reservation system is temporarily unavailable.');
                }
              }}
              title={!isPremium ? "Upgrade to Premium to reserve tools" : "Reserve this tool"}
            >
              {isPremium ? '📅 Reserve Tool' : '🔒 Reserve Tool (Premium)'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SwapRequestModal({ tool, onClose, onSuccess }) {
  const acceptsCash = tool.acceptsCash || tool.AcceptsCash;
  const acceptsPoints = tool.acceptsPoints || tool.AcceptsPoints;
  const acceptsItemSwap = tool.acceptsItemSwap || tool.AcceptsItemSwap;
  const isFree = !acceptsCash && !acceptsPoints && !acceptsItemSwap;

  const price = tool.cashPrice || tool.CashPrice || 0;
  const pts = tool.pointValue || tool.PointValue || 0;

  // Set default method
  let initialMethod = 'free';
  if (acceptsCash) initialMethod = 'cash';
  else if (acceptsPoints) initialMethod = 'points';
  else if (acceptsItemSwap) initialMethod = 'swap';
  
  const [paymentMethod, setPaymentMethod] = useState(initialMethod);
  const [requestMessage, setRequestMessage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [matchScore, setMatchScore] = useState(null);
  const [scoreLoading, setScoreLoading] = useState(true);

  useEffect(() => {
    async function fetchScore() {
      try {
        const r = await api.getMatchScore(tool.toolId || tool.Id);
        if (r.ok) setMatchScore(await r.json());
      } catch (e) {} finally { setScoreLoading(false); }
    }
    fetchScore();
  }, [tool]);

  const handleImageDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleImageSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (paymentMethod === 'swap' && !requestMessage.trim()) {
         setError('Please specify what item you are offering in the message.');
         setLoading(false);
         return;
      }

      const payload = {
        ToolId: tool.toolId || tool.Id,
        OfferedPoints: paymentMethod === 'points' ? pts : 0,
        OfferedCash: paymentMethod === 'cash' ? price : 0,
        RequestMessage: requestMessage,
        OfferedItemImageUrl: null
      };

      if (paymentMethod === 'swap' && imageFile) {
        const uploadRes = await api.uploadImage(imageFile);
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          payload.OfferedItemImageUrl = uploadData.url;
        } else {
          throw new Error('Image upload failed.');
        }
      }

      const r = await api.sendSwapRequest(payload);
      const data = await r.json();

      if (r.ok) {
        onSuccess?.();
        onClose();
      } else {
        setError(data.error || 'Failed to send swap request.');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
        <button className={styles.close} onClick={onClose}>&times;</button>
        <h2>Request a Swap</h2>
        <p className={styles.sub}>Choose how you want to pay for <strong>{tool.title || tool.Title}</strong></p>

        {scoreLoading ? (
          <div style={{ padding: '10px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>Calculating match score...</div>
        ) : matchScore ? (
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ fontWeight: 'bold', color: '#1a1a2e', fontSize: '16px' }}>✨ {matchScore.overallScore}% Match Score</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', background: matchScore.fairnessScore >= 75 ? '#dcfce7' : matchScore.fairnessScore >= 50 ? '#fef3c7' : '#fee2e2', color: matchScore.fairnessScore >= 75 ? '#166534' : matchScore.fairnessScore >= 50 ? '#92400e' : '#991b1b', padding: '4px 8px', borderRadius: '6px' }}>{matchScore.fairnessLabel}</div>
            </div>
            
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <div style={{ flex: 1, background: '#fff', padding: '8px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Location</div>
                <div style={{ fontWeight: 'bold', color: '#3b82f6' }}>{matchScore.locationScore}%</div>
              </div>
              <div style={{ flex: 1, background: '#fff', padding: '8px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Fairness</div>
                <div style={{ fontWeight: 'bold', color: '#10b981' }}>{matchScore.fairnessScore}%</div>
              </div>
              <div style={{ flex: 1, background: '#fff', padding: '8px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Trust</div>
                <div style={{ fontWeight: 'bold', color: '#8b5cf6' }}>{matchScore.trustScore}%</div>
              </div>
              <div style={{ flex: 1, background: '#fff', padding: '8px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Compat.</div>
                <div style={{ fontWeight: 'bold', color: '#f59e0b' }}>{matchScore.compatibilityScore}%</div>
              </div>
            </div>

            {matchScore.fairnessScore < 50 && matchScore.priceDifference && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', padding: '12px', borderRadius: '8px', fontSize: '13px', color: '#92400e', marginBottom: '8px' }}>
                <strong>💡 Suggestion:</strong> This swap is considered uneven. Consider offering a top-up of <strong>~{Math.round(matchScore.priceDifference * 10)} points</strong> to make the deal fair for the owner.
              </div>
            )}
            {matchScore.fairnessScore >= 50 && matchScore.recommendation && (
              <div style={{ fontSize: '13px', color: '#475569', fontStyle: 'italic' }}>
                {matchScore.recommendation}
              </div>
            )}
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            {isFree && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', border: paymentMethod === 'free' ? '2px solid #10b981' : '1px solid var(--border)', background: paymentMethod === 'free' ? '#f0fdf4' : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="paymentMethod" value="free" checked={paymentMethod === 'free'} onChange={() => setPaymentMethod('free')} style={{ display: 'none' }} />
                <span style={{ fontSize: '24px' }}>🎁</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#166534' }}>Free</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Request for free!</div>
                </div>
              </label>
            )}

            {acceptsCash && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', border: paymentMethod === 'cash' ? '2px solid #10b981' : '1px solid var(--border)', background: paymentMethod === 'cash' ? '#f0fdf4' : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="paymentMethod" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} style={{ display: 'none' }} />
                <span style={{ fontSize: '24px' }}>💵</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#166534' }}>Pay with Cash</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>EGP {price}</div>
                </div>
              </label>
            )}

            {acceptsPoints && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', border: paymentMethod === 'points' ? '2px solid #a855f7' : '1px solid var(--border)', background: paymentMethod === 'points' ? '#faf5ff' : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="paymentMethod" value="points" checked={paymentMethod === 'points'} onChange={() => setPaymentMethod('points')} style={{ display: 'none' }} />
                <span style={{ fontSize: '24px' }}>⭐</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#6b21a8', display: 'flex', alignItems: 'center' }}>
                    Pay with Points
                    <HelpTooltip text="Points are held securely in escrow and released to the owner only when both parties physically confirm the swap." />
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{pts} pts</div>
                </div>
              </label>
            )}

            {acceptsItemSwap && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', borderRadius: '12px', border: paymentMethod === 'swap' ? '2px solid #f59e0b' : '1px solid var(--border)', background: paymentMethod === 'swap' ? '#fffbeb' : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="paymentMethod" value="swap" checked={paymentMethod === 'swap'} onChange={() => setPaymentMethod('swap')} style={{ display: 'none' }} />
                <span style={{ fontSize: '24px' }}>🔄</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#b45309' }}>Item Swap</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Owner wants: {tool.swapFor || tool.SwapFor || 'Any equivalent item'}</div>
                </div>
              </label>
            )}
          </div>

          <div className={styles.fg}>
            <label>{paymentMethod === 'swap' ? 'What item are you offering? *' : 'Message (Optional)'}</label>
            <textarea 
              rows={3}
              value={requestMessage} 
              onChange={(e) => setRequestMessage(e.target.value)} 
              placeholder={paymentMethod === 'swap' ? "I have a pristine Stethoscope I can trade..." : "Hi, I'm interested..."} 
            />
          </div>

          {paymentMethod === 'swap' && (
            <div className={styles.fg}>
              <label>Photo of the Item you are Offering *</label>
              <div 
                onDragOver={(e) => e.preventDefault()} 
                onDrop={handleImageDrop}
                style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '20px', textAlign: 'center', cursor: 'pointer', background: preview ? 'var(--bg-body)' : 'var(--bg-card)', transition: 'background 0.3s' }}
                onClick={() => document.getElementById('swap-item-upload').click()}
              >
                {preview ? (
                  <img src={preview} alt="Preview" style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }} />
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>📷</div>
                    <div>Click to upload or drag & drop</div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>PNG, JPG up to 5MB</div>
                  </div>
                )}
                <input 
                  id="swap-item-upload"
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageSelect} 
                  style={{ display: 'none' }} 
                />
              </div>
            </div>
          )}

          {error && <div className={styles.msgErr}>{error}</div>}

          <button className={styles.fbtn} type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function SuccessModal({ title, message, onClose }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: '60px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ color: '#1a1a2e', marginBottom: '12px' }}>{title}</h2>
        <p style={{ color: '#5a6080', marginBottom: '32px', lineHeight: '1.6' }}>{message}</p>
        <button 
          onClick={onClose}
          className={styles.fbtn}
          style={{ padding: '12px 32px', width: 'auto', display: 'inline-block' }}
        >
          Done
        </button>
      </div>
    </div>
  );
}

export function MySwapsModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('incoming');
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatRequestId, setChatRequestId] = useState(null);
  const [paymentSwap, setPaymentSwap] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [reportDisputeData, setReportDisputeData] = useState(null);
  const { reload } = useAuth();

  const fetchSwaps = useCallback(async () => {
    setLoading(true);
    try {
      const [rI, rO] = await Promise.all([api.getIncoming(), api.getOutgoing()]);
      if (rI.ok) setIncoming(await rI.json());
      if (rO.ok) setOutgoing(await rO.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSwaps(); }, [fetchSwaps]);

  const handleRespond = async (id, action) => {
    try {
      const r = await api.respondSwap(id, action);
      if (r.ok) {
        fetchSwaps();
      } else {
        const d = await r.json();
        alert('Failed to respond: ' + (d.error || JSON.stringify(d)));
      }
    } catch (e) {
      alert('Error occurred: ' + e.message);
    }
  };

  const handleCashPayment = async (requestId) => {
    if (window.confirm("Are you sure you want to pay in cash? You should only do this when meeting the owner in person. The owner will need to confirm they received the cash before the swap is completed.")) {
      try {
        const res = await api.payCashInPerson(requestId);
        if (res.ok) {
          alert('Cash payment registered! Please meet the owner to hand over the cash, then hit Confirm Receipt.');
          fetchSwaps();
          if (reload) reload();
        } else {
          const data = await res.json();
          alert(data.error || 'Failed to register cash payment.');
        }
      } catch {
        alert('Error registering cash payment.');
      }
    }
  };

  const handleConfirmReceipt = async (id, isOwner) => {
    const msg = isOwner 
      ? "Are you sure you received the physical item? (Points and secure payments are held in escrow and will automatically be released to your wallet once you confirm.)"
      : "Are you sure you received the tool?";
    
    if (!window.confirm(msg)) return;

    try {
      const r = await api.confirmSwapReceipt(id);
      if (r.ok) {
        fetchSwaps();
        if (reload) reload();
      } else {
        const d = await r.json();
        alert('Failed to confirm receipt: ' + (d.error || JSON.stringify(d)));
      }
    } catch (e) {
      alert('Error occurred: ' + e.message);
    }
  };

  const handleCancel = async (id) => {
    try {
      const r = await api.cancelSwapRequest(id);
      if (r.ok) fetchSwaps();
      else alert('Failed to cancel request.');
    } catch {
      alert('Error occurred.');
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 1000, background: 'rgba(15, 23, 42, 0.4)', }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', padding: '30px', background: 'linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', borderRadius: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '800', background: 'linear-gradient(135deg, #1e293b, #334155)', WebkitBackgroundClip: 'text', color: 'transparent' }}>My Swaps</h2>
          <button className={styles.close} onClick={onClose} style={{ position: 'static' }}>&times;</button>
        </div>
        
        <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '12px', padding: '4px', marginBottom: '24px' }}>
          <button 
            style={{ flex: 1, padding: '10px', background: activeTab === 'incoming' ? '#fff' : 'transparent', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', color: activeTab === 'incoming' ? '#6c63ff' : '#64748b', boxShadow: activeTab === 'incoming' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.2s' }}
            onClick={() => setActiveTab('incoming')}
          >
            Incoming ({incoming.length})
          </button>
          <button 
            style={{ flex: 1, padding: '10px', background: activeTab === 'outgoing' ? '#fff' : 'transparent', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', color: activeTab === 'outgoing' ? '#6c63ff' : '#64748b', boxShadow: activeTab === 'outgoing' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none', transition: 'all 0.2s' }}
            onClick={() => setActiveTab('outgoing')}
          >
            Outgoing ({outgoing.length})
          </button>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading swaps...</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeTab === 'incoming' && (
              incoming.length === 0 ? <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No incoming requests yet.</p> :
              incoming.map(s => {
                const isAccepted = s.requestStatus === 'accepted';
                const isCompleted = s.requestStatus === 'completed';
                const statusColor = isAccepted ? '#10b981' : isCompleted ? '#6c63ff' : '#f59e0b';
                
                return (
                  <div key={s.requestId || s.RequestId} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderLeft: `4px solid ${statusColor}`, padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)', transition: 'transform 0.2s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, color: '#0f172a', fontSize: '16px' }}>{s.toolTitle || s.ToolTitle || 'Tool'}</h4>
                      <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: statusColor, background: `${statusColor}15`, padding: '4px 10px', borderRadius: '20px', letterSpacing: '0.5px' }}>
                        {s.requestStatus || s.RequestStatus}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Requester</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{s.requesterFullName || s.RequesterFullName || 'Unknown'}</div>
                      </div>
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Offered</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                          {(s.offeredPoints || s.OfferedPoints) > 0 && (s.offeredCash || s.OfferedCash) > 0 
                            ? `${s.offeredPoints || s.OfferedPoints} pts | EGP ${s.offeredCash || s.OfferedCash}`
                            : (s.offeredPoints || s.OfferedPoints) > 0 
                              ? `${s.offeredPoints || s.OfferedPoints} pts`
                              : (s.offeredCash || s.OfferedCash) > 0
                                ? `EGP ${s.offeredCash || s.OfferedCash}`
                                : 'Item Swap'}
                        </div>
                      </div>
                    </div>
                    {(s.requestMessage || s.offeredItemImageUrl || s.OfferedItemImageUrl) && (
                      <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '10px', fontSize: '13px', color: '#475569', fontStyle: 'italic', borderLeft: '2px solid #cbd5e1', marginBottom: '12px' }}>
                        {s.requestMessage && <div>"{s.requestMessage || s.RequestMessage}"</div>}
                        {(s.offeredItemImageUrl || s.OfferedItemImageUrl) && (
                          <div style={{ marginTop: '8px' }}>
                            <a href={getFullImgUrl(s.offeredItemImageUrl || s.OfferedItemImageUrl)} target="_blank" rel="noreferrer">
                              <img src={getFullImgUrl(s.offeredItemImageUrl || s.OfferedItemImageUrl)} alt="Offered Item" style={{ maxHeight: '100px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                    {isCompleted && (s.offeredPoints || s.OfferedPoints) > 0 && (
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', padding: '8px', background: '#f8fafc', borderRadius: '8px' }}>
                        <em>ℹ️ Platform fee (2.5% or 1% Premium) applies after 3 completed swaps.</em>
                      </div>
                    )}
                    
                    {isAccepted && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px', padding: '16px', background: 'linear-gradient(145deg, #ffffff, #f8fafc)', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.ownerConfirmed || s.OwnerConfirmed ? 'linear-gradient(135deg, #10b981, #059669)' : '#f1f5f9', color: s.ownerConfirmed || s.OwnerConfirmed ? '#fff' : '#94a3b8', boxShadow: s.ownerConfirmed || s.OwnerConfirmed ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.05)', transition: 'all 0.3s ease', fontSize: '16px' }}>
                            {s.ownerConfirmed || s.OwnerConfirmed ? '✓' : '1'}
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: s.ownerConfirmed || s.OwnerConfirmed ? '#059669' : '#64748b', display: 'flex', alignItems: 'center' }}>
                            Your Confirmation
                            <HelpTooltip text="Both parties must physically meet and confirm receipt here to release the escrow payment." />
                          </span>
                        </div>
                        <div style={{ height: '3px', flex: 0.5, background: (s.ownerConfirmed || s.OwnerConfirmed) && (s.requesterConfirmed || s.RequesterConfirmed) ? '#10b981' : '#e2e8f0', borderRadius: '2px', transition: 'all 0.3s' }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.requesterConfirmed || s.RequesterConfirmed ? 'linear-gradient(135deg, #10b981, #059669)' : '#f1f5f9', color: s.requesterConfirmed || s.RequesterConfirmed ? '#fff' : '#94a3b8', boxShadow: s.requesterConfirmed || s.RequesterConfirmed ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.05)', transition: 'all 0.3s ease', fontSize: '16px' }}>
                            {s.requesterConfirmed || s.RequesterConfirmed ? '✓' : '2'}
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: s.requesterConfirmed || s.RequesterConfirmed ? '#059669' : '#64748b' }}>Requester</span>
                        </div>
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                      {(s.requestStatus === 'pending' || s.RequestStatus === 'pending') && (
                        <>
                          <button style={{ flex: 1, padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' }} onClick={() => handleRespond(s.requestId || s.RequestId, 'accept')}>Accept</button>
                          <button style={{ flex: 1, padding: '12px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => handleRespond(s.requestId || s.RequestId, 'decline')}>Decline</button>
                        </>
                      )}
                      {(s.requestStatus === 'accepted' || s.RequestStatus === 'accepted') && (
                        <>
                          <button style={{ flex: 1, padding: '14px', background: s.ownerConfirmed || s.OwnerConfirmed ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '14px', cursor: s.ownerConfirmed || s.OwnerConfirmed ? 'default' : 'pointer', transition: 'all 0.3s ease', boxShadow: s.ownerConfirmed || s.OwnerConfirmed ? '0 6px 16px rgba(16, 185, 129, 0.3)' : '0 6px 16px rgba(99, 102, 241, 0.3)' }} onClick={() => handleConfirmReceipt(s.requestId || s.RequestId, true)} disabled={s.ownerConfirmed || s.OwnerConfirmed}>
                            {s.ownerConfirmed || s.OwnerConfirmed ? '✓ Confirmed by You' : '🛡️ Confirm Receipt'}
                          </button>
                          <button style={{ flex: 1, padding: '12px', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setChatRequestId({ requestId: s.requestId || s.RequestId, receiverUserId: s.requesterUserId || s.RequesterUserId })}>💬 Open Chat</button>
                        </>
                      )}
                      {(s.requestStatus === 'completed' || s.RequestStatus === 'completed') && (
                        <>
                          <button style={{ flex: 1, padding: '12px', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setChatRequestId({ requestId: s.requestId || s.RequestId, receiverUserId: s.requesterUserId || s.RequesterUserId })}>💬 Open Chat</button>
                          <button style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)' }} onClick={() => setReviewData({ targetUserId: s.requesterUserId || s.RequesterUserId, requestId: s.requestId || s.RequestId })}>⭐ Rate Student</button>
                          <button style={{ flex: 0.5, padding: '12px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setReportDisputeData({ requestId: s.requestId || s.RequestId })}>🚩 Report</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {activeTab === 'outgoing' && (
              outgoing.length === 0 ? <p style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>No outgoing requests yet.</p> :
              outgoing.map(s => {
                const isAccepted = s.requestStatus === 'accepted';
                const isCompleted = s.requestStatus === 'completed';
                const statusColor = isAccepted ? '#10b981' : isCompleted ? '#6c63ff' : '#f59e0b';
                
                return (
                  <div key={s.requestId || s.RequestId} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderLeft: `4px solid ${statusColor}`, padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.02)', transition: 'transform 0.2s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, color: '#0f172a', fontSize: '16px' }}>{s.toolTitle || s.ToolTitle || 'Tool'}</h4>
                      <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: statusColor, background: `${statusColor}15`, padding: '4px 10px', borderRadius: '20px', letterSpacing: '0.5px' }}>
                        {s.requestStatus || s.RequestStatus}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Owner</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{s.ownerFullName || s.OwnerFullName || 'Unknown'}</div>
                      </div>
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>Offered</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                          {(s.offeredPoints || s.OfferedPoints) > 0 && (s.offeredCash || s.OfferedCash) > 0 
                            ? `${s.offeredPoints || s.OfferedPoints} pts | EGP ${s.offeredCash || s.OfferedCash}`
                            : (s.offeredPoints || s.OfferedPoints) > 0 
                              ? `${s.offeredPoints || s.OfferedPoints} pts`
                              : (s.offeredCash || s.OfferedCash) > 0
                                ? `EGP ${s.offeredCash || s.OfferedCash}`
                                : 'Item Swap'}
                        </div>
                      </div>
                    </div>
                    {(s.requestMessage || s.offeredItemImageUrl || s.OfferedItemImageUrl) && (
                      <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '10px', fontSize: '13px', color: '#475569', fontStyle: 'italic', borderLeft: '2px solid #cbd5e1' }}>
                        {s.requestMessage && <div>"{s.requestMessage || s.RequestMessage}"</div>}
                        {(s.offeredItemImageUrl || s.OfferedItemImageUrl) && (
                          <div style={{ marginTop: '8px' }}>
                            <a href={s.offeredItemImageUrl || s.OfferedItemImageUrl} target="_blank" rel="noreferrer">
                              <img src={s.offeredItemImageUrl || s.OfferedItemImageUrl} alt="Offered Item" style={{ maxHeight: '100px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {isAccepted && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px', padding: '16px', background: 'linear-gradient(145deg, #ffffff, #f8fafc)', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.ownerConfirmed || s.OwnerConfirmed ? 'linear-gradient(135deg, #10b981, #059669)' : '#f1f5f9', color: s.ownerConfirmed || s.OwnerConfirmed ? '#fff' : '#94a3b8', boxShadow: s.ownerConfirmed || s.OwnerConfirmed ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.05)', transition: 'all 0.3s ease', fontSize: '16px' }}>
                            {s.ownerConfirmed || s.OwnerConfirmed ? '✓' : '1'}
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: s.ownerConfirmed || s.OwnerConfirmed ? '#059669' : '#64748b' }}>Owner</span>
                        </div>
                        <div style={{ height: '3px', flex: 0.5, background: (s.ownerConfirmed || s.OwnerConfirmed) && (s.requesterConfirmed || s.RequesterConfirmed) ? '#10b981' : '#e2e8f0', borderRadius: '2px', transition: 'all 0.3s' }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.requesterConfirmed || s.RequesterConfirmed ? 'linear-gradient(135deg, #10b981, #059669)' : '#f1f5f9', color: s.requesterConfirmed || s.RequesterConfirmed ? '#fff' : '#94a3b8', boxShadow: s.requesterConfirmed || s.RequesterConfirmed ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'inset 0 2px 4px rgba(0,0,0,0.05)', transition: 'all 0.3s ease', fontSize: '16px' }}>
                            {s.requesterConfirmed || s.RequesterConfirmed ? '✓' : '2'}
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: '700', color: s.requesterConfirmed || s.RequesterConfirmed ? '#059669' : '#64748b', display: 'flex', alignItems: 'center' }}>
                            Your Confirmation
                            <HelpTooltip text="Both parties must physically meet and confirm receipt here to release the escrow payment." />
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                      {(s.requestStatus === 'pending' || s.RequestStatus === 'pending') && (
                        <button style={{ padding: '12px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => handleCancel(s.requestId || s.RequestId)}>Cancel Request</button>
                      )}
                      {(s.requestStatus === 'accepted' || s.RequestStatus === 'accepted') && (
                        <>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <button style={{ flex: 1, padding: '14px', background: s.requesterConfirmed || s.RequesterConfirmed ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '14px', cursor: s.requesterConfirmed || s.RequesterConfirmed ? 'default' : 'pointer', transition: 'all 0.3s ease', boxShadow: s.requesterConfirmed || s.RequesterConfirmed ? '0 6px 16px rgba(16, 185, 129, 0.3)' : '0 6px 16px rgba(99, 102, 241, 0.3)' }} onClick={() => handleConfirmReceipt(s.requestId || s.RequestId, false)} disabled={s.requesterConfirmed || s.RequesterConfirmed}>
                              {s.requesterConfirmed || s.RequesterConfirmed ? '✓ Confirmed by You' : '🛡️ Confirm Receipt'}
                            </button>
                            <button style={{ flex: 1, padding: '12px', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setChatRequestId({ requestId: s.requestId || s.RequestId, receiverUserId: s.ownerUserId || s.OwnerUserId })}>💬 Open Chat</button>
                          </div>
                          {(s.offeredCash > 0 || s.OfferedCash > 0) && (s.isPaid || s.IsPaid) && (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: '#f0fdf4', color: '#166534', borderRadius: '10px', border: '1px solid #bbf7d0', fontWeight: '700', fontSize: '14px' }}>
                              ✅ Paid via {(s.paymentMethod || s.PaymentMethod) === 'cash_in_person' ? 'Cash' : 'Secure Escrow'}
                            </div>
                          )}
                          {(s.offeredCash > 0 || s.OfferedCash > 0) && !(s.isPaid || s.IsPaid) && (
                            <div style={{ display: 'flex', gap: '12px' }}>
                              <button style={{ flex: 1, padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' }} onClick={() => setPaymentSwap(s)}>💳 Pay Securely</button>
                              <button style={{ flex: 1, padding: '12px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)' }} onClick={() => handleCashPayment(s.requestId || s.RequestId)}>💵 Pay in Cash</button>
                            </div>
                          )}
                        </>
                      )}
                      {(s.requestStatus === 'completed' || s.RequestStatus === 'completed') && (
                        <>
                          <button style={{ flex: 1, padding: '12px', background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setChatRequestId({ requestId: s.requestId || s.RequestId, receiverUserId: s.ownerUserId || s.OwnerUserId })}>💬 Open Chat</button>
                          <button style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)' }} onClick={() => setReviewData({ targetUserId: s.ownerUserId || s.OwnerUserId, requestId: s.requestId || s.RequestId })}>⭐ Rate Student</button>
                          <button style={{ flex: 0.5, padding: '12px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setReportDisputeData({ requestId: s.requestId || s.RequestId })}>🚩 Report</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
      {chatRequestId && <ChatModal requestId={chatRequestId.requestId} receiverUserId={chatRequestId.receiverUserId} onClose={() => setChatRequestId(null)} />}
      {paymentSwap && <PaymentModal swapRequest={paymentSwap} onClose={() => setPaymentSwap(null)} onSuccess={() => { alert('Payment Secured in Escrow!'); fetchSwaps(); }} />}
      {reviewData && <ReviewModal targetUserId={reviewData.targetUserId} requestId={reviewData.requestId} onClose={() => setReviewData(null)} />}
      {reportDisputeData && <ReportIssueModal requestId={reportDisputeData.requestId} onClose={() => { setReportDisputeData(null); fetchSwaps(); }} />}
    </div>
  );
}

// -----------------------------------------------------------------------------
// CHAT MODAL
// -----------------------------------------------------------------------------
export function ChatModal({ requestId, receiverUserId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();

  const fetchMessages = useCallback(async () => {
    try {
      const r = await api.getMessagesByRequestId(requestId);
      if (r.ok) {
        setMessages(await r.json());
        api.markMessagesRead(requestId);
      }
    } catch (e) { console.error(e); }
  }, [requestId]);

  useEffect(() => {
    fetchMessages();
    const int = setInterval(fetchMessages, 3000);
    return () => clearInterval(int);
  }, [fetchMessages]);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() && !imageFile) return;
    try {
      setUploading(true);
      let imageUrl = null;
      if (imageFile) {
        const uploadRes = await api.uploadImage(imageFile);
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }

      const r = await api.sendMessage({ requestId, receiverUserId, messageBody: newMessage, imageUrl });
      if (r.ok) {
        setNewMessage('');
        setImageFile(null);
        setPreview(null);
        fetchMessages();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 2000, background: 'rgba(15, 23, 42, 0.4)', }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ width: '450px', height: '600px', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', background: '#fff', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #6c63ff 0%, #4fc3f7 100%)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', color: '#fff', fontWeight: '700' }}>Live Chat</h2>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>Secure swap communication</div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', transition: 'all 0.2s' }}>&times;</button>
        </div>

        {/* Messages Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>👋</div>
              <p style={{ fontSize: '14px' }}>Say hello to start chatting!</p>
            </div>
          ) : messages.map(m => {
            const isMe = m.senderUserId === user?.userId || m.SenderUserId === user?.userId;
            return (
              <div key={m.messageId || m.MessageId} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                <div style={{ 
                  background: isMe ? 'linear-gradient(135deg, #6c63ff, #8b84ff)' : '#e2e8f0', 
                  color: isMe ? '#ffffff' : '#0f172a', 
                  padding: '12px 16px', 
                  borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  fontSize: '16px',
                  fontWeight: '500',
                  lineHeight: '1.6'
                }}>
                  {(m.imageUrl || m.ImageUrl) && (
                    <div style={{ marginBottom: m.messageBody || m.MessageBody ? '12px' : '0' }}>
                      <a href={getFullImgUrl(m.imageUrl || m.ImageUrl)} target="_blank" rel="noreferrer">
                        <img src={getFullImgUrl(m.imageUrl || m.ImageUrl)} alt="Attachment" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', border: isMe ? '1px solid rgba(255,255,255,0.3)' : '1px solid #e2e8f0' }} />
                      </a>
                    </div>
                  )}
                  {m.messageBody || m.MessageBody}
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px', fontWeight: '500' }}>
                  {new Date(m.sentAt || m.SentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        <div style={{ background: '#fff', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column' }}>
          {preview && (
            <div style={{ padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src={preview} alt="Preview" style={{ height: '60px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              <button onClick={() => { setImageFile(null); setPreview(null); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>✕ Remove</button>
            </div>
          )}
          <div style={{ padding: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', background: '#f1f5f9', color: '#64748b', transition: 'all 0.2s', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '18px' }}>📷</span>
              <input type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
            </label>
            <input 
              style={{ flex: 1, padding: '14px 20px', borderRadius: '30px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#0f172a', outline: 'none', fontSize: '16px', fontWeight: '500', transition: 'border-color 0.2s' }} 
              value={newMessage} 
              onChange={e => setNewMessage(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && handleSend()} 
              placeholder="Type your message..." 
              onFocus={e => e.target.style.borderColor = '#6c63ff'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              disabled={uploading}
            />
            <button 
              style={{ width: '48px', height: '48px', borderRadius: '50%', background: (newMessage.trim() || imageFile) ? '#6c63ff' : '#cbd5e1', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: (newMessage.trim() || imageFile) && !uploading ? 'pointer' : 'not-allowed', transition: 'all 0.2s', boxShadow: (newMessage.trim() || imageFile) ? '0 4px 12px rgba(108, 99, 255, 0.3)' : 'none' }} 
              onClick={handleSend}
              disabled={(!newMessage.trim() && !imageFile) || uploading}
            >
              {uploading ? '⏳' : '➤'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// REVIEW MODAL
// -----------------------------------------------------------------------------
export function ReviewModal({ targetUserId, requestId, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const submit = async () => {
    try {
      const r = await api.createReview({ requestId, reviewedUserId: targetUserId, ratingValue: rating, reviewComment: comment });
      if (r.ok) {
        alert('Review submitted successfully!');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        alert('Failed to submit review.');
      }
    } catch {}
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 2000, background: 'rgba(15, 23, 42, 0.4)', }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ width: '420px', padding: '32px', borderRadius: '24px', background: '#fff', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>⭐</div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', color: '#1e293b' }}>Leave a Review</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>How was your swap experience?</p>
        </div>
        
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', fontSize: '42px', cursor: 'pointer' }}>
            {[1,2,3,4,5].map(star => {
              const isActive = star <= (hoverRating || rating);
              return (
                <span 
                  key={star} 
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  style={{ 
                    color: isActive ? '#fbbf24' : '#e2e8f0', 
                    transition: 'all 0.2s ease',
                    textShadow: isActive ? '0 4px 12px rgba(251, 191, 36, 0.4)' : 'none',
                    transform: isActive ? 'scale(1.15)' : 'scale(1)'
                  }}
                >
                  ★
                </span>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <textarea 
            style={{ width: '100%', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0', background: '#f8fafc', resize: 'vertical', minHeight: '100px', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'inherit' }} 
            value={comment} 
            onChange={e => setComment(e.target.value)} 
            placeholder="Share your thoughts about the exchange..." 
            onFocus={e => e.target.style.borderColor = '#fbbf24'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ flex: 1, padding: '14px', borderRadius: '12px', background: '#f1f5f9', color: '#64748b', border: 'none', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onClick={onClose}>Cancel</button>
          <button style={{ flex: 2, padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', border: 'none', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }} onClick={submit}>Submit Review</button>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// REPORT ISSUE MODAL
// -----------------------------------------------------------------------------
export function ReportIssueModal({ requestId, onClose }) {
  const [reason, setReason] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return alert('Please enter a reason.');
    setLoading(true);
    try {
      let evidenceImageUrl = null;
      if (file) {
        const { api } = await import('../api/api');
        const r = await api.uploadImage(file);
        if (r.ok) {
          const data = await r.json();
          evidenceImageUrl = data.url;
        } else {
          return alert('Failed to upload evidence image.');
        }
      }

      const r = await api.reportIssue(requestId, reason, evidenceImageUrl);
      if (r.ok) {
        alert('Dispute reported successfully. An administrator will review it.');
        onClose();
      } else {
        const data = await r.json();
        alert('Failed: ' + (data.error || 'Unknown error'));
      }
    } catch {
      alert('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 3000, background: 'rgba(15, 23, 42, 0.6)' }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', padding: '24px' }}>
        <h2 style={{ margin: '0 0 16px 0', color: '#ef4444' }}>🚩 Report an Issue</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
          If there was a problem with this swap, please describe it below. The swap will be frozen until an admin reviews it.
        </p>
        <form onSubmit={handleSubmit}>
          <textarea
            required
            placeholder="Describe what went wrong..."
            value={reason}
            onChange={e => setReason(e.target.value)}
            style={{ width: '100%', height: '100px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '16px', resize: 'vertical', color: '#1e293b', fontFamily: 'inherit' }}
          />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#64748b', marginBottom: '4px', fontWeight: 'bold' }}>Evidence Image (Optional)</label>
            <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} style={{ fontSize: '13px' }} />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: '12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReservationModal({ tool, onClose, onSuccess }) {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const pointsHeld = 100;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert("Please select both start and end dates.");
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.createReservation({
        ToolId: tool.toolId || tool.Id,
        StartDate: new Date(startDate).toISOString(),
        EndDate: new Date(endDate).toISOString(),
        Notes: notes
      });
      if (res.ok) {
        alert("Reservation requested successfully!");
        onSuccess();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to request reservation.");
      }
    } catch (e) {
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + 7);
  const maxDate = maxDateObj.toISOString().split('T')[0];

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 1200 }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', borderTop: '4px solid #f59e0b' }}>
        <h2 style={{ marginBottom: '16px', color: '#f59e0b' }}>Reserve Tool</h2>
        <div style={{ marginBottom: '16px', fontSize: '14px', color: '#64748b' }}>
          Requesting to reserve <strong>{tool.title || tool.Title}</strong> from {tool.ownerFullName || tool.ownerName || 'the owner'}.
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#64748b', marginBottom: '4px', fontWeight: 'bold' }}>Reserve From</label>
            <input type="date" required min={today} max={maxDate} value={startDate} onChange={e => setStartDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', color: 'var(--text-main)', outline: 'none' }} />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#64748b', marginBottom: '4px', fontWeight: 'bold' }}>Reserve Until (Max 7 Days)</label>
            <input type="date" required min={startDate || today} max={maxDate} value={endDate} onChange={e => setEndDate(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', color: 'var(--text-main)', outline: 'none' }} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#64748b', marginBottom: '4px', fontWeight: 'bold' }}>Message to Owner (Optional)</label>
            <textarea placeholder="Any notes for the pickup?" value={notes} onChange={e => setNotes(e.target.value)} style={{ width: '100%', height: '80px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)', color: 'var(--text-main)', resize: 'vertical', outline: 'none' }} />
          </div>
          <div style={{ padding: '12px', background: '#fffbeb', borderRadius: '8px', marginBottom: '20px', border: '1px solid #fde68a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', color: '#b45309', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                Points to Hold
                <HelpTooltip text="Points are held in escrow to guarantee your reservation. They will be deducted if you cancel late or fail to show up." />
              </span>
              <span style={{ fontSize: '16px', color: '#b45309', fontWeight: '900' }}>{pointsHeld} pts</span>
            </div>
            <div style={{ fontSize: '11px', color: '#d97706', marginTop: '4px' }}>These points will be held until the reservation is complete, declined, or cancelled.</div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: '12px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              {loading ? 'Reserving...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
