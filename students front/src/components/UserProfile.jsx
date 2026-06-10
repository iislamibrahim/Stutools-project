import { useState, useEffect } from 'react';
import { api } from '../api/api';
import styles from './Modal.module.css';
import { ToolDetailsModal } from './ToolModals';

const getFullImgUrl = (url) => url ? (url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL || 'http://localhost:5032'}${url}`) : null;

export function UserProfileModal({ userId, onClose }) {
  const [profile, setProfile] = useState(null);
  const [tools, setTools] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTool, setSelectedTool] = useState(null);
  
  // Review State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [resUser, resTools, resReviews] = await Promise.all([
          api.getUserById(userId),
          api.getToolsByUser(userId),
          api.getReviewsByUser(userId)
        ]);

        if (resUser.ok) setProfile(await resUser.json());
        if (resTools.ok) setTools(await resTools.json());
        if (resReviews.ok) setReviews(await resReviews.json());
      } catch (err) {
        setError('Failed to load profile.');
      } finally {
        setLoading(false);
      }
    }
    if (userId) fetchData();
  }, [userId]);

  if (!userId) return null;

  const ratingAvg = profile?.ratingAverage || profile?.RatingAverage || 0;
  const ratingPercent = (ratingAvg / 5) * 100;

  const handleSubmitReview = async () => {
    setSubmittingReview(true);
    try {
      const res = await api.createReview({
        reviewedUserId: userId,
        ratingValue,
        reviewComment
      });
      if (res.ok) {
        alert('Review submitted successfully!');
        setShowReviewForm(false);
        setReviewComment('');
        setRatingValue(5);
        // refresh reviews
        const resReviews = await api.getReviewsByUser(userId);
        if (resReviews.ok) setReviews(await resReviews.json());
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit review');
      }
    } catch {
      alert('Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 1000 }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
        <button className={styles.close} onClick={onClose}>&times;</button>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading profile...</div>
        ) : error ? (
          <div className={styles.msgErr}>{error}</div>
        ) : profile ? (
          <div>
            {/* Header Section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: '50%', 
                  background: 'var(--p-gradient)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '32px',
                  fontWeight: 'bold',
                  boxShadow: (profile.accountType || profile.AccountType) === 'premium' ? '0 0 0 4px #f59e0b, 0 8px 24px rgba(245, 158, 11, 0.4)' : '0 8px 24px rgba(123, 97, 255, 0.4)'
                }}>
                  {(profile.fullName || profile.FullName || '?')[0].toUpperCase()}
                </div>
                {(profile.accountType || profile.AccountType) === 'premium' && (
                  <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#f59e0b', borderRadius: '50%', padding: '6px', fontSize: '20px', boxShadow: '0 4px 10px rgba(245, 158, 11, 0.4)' }}>
                    👑
                  </div>
                )}
              </div>
              <div>
                <h2 style={{ 
                  margin: 0, 
                  fontSize: '32px', 
                  fontFamily: "'Outfit', sans-serif", 
                  fontWeight: '800', 
                  letterSpacing: '-0.5px',
                  background: (profile.accountType || profile.AccountType) === 'premium' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #818cf8, #c084fc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {profile.fullName || profile.FullName}
                  {(profile.verificationStatus === 'verified' || profile.VerificationStatus === 'verified') && (
                    <span style={{ fontSize: '20px', color: '#3b82f6', WebkitTextFillColor: '#3b82f6', WebkitBackgroundClip: 'none' }} title="Verified User">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10.5 17.5L5 12L6.41 10.59L10.5 14.67L17.59 7.58L19 9L10.5 17.5Z" fill="currentColor"/>
                      </svg>
                    </span>
                  )}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '6px 12px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <span style={{ color: '#facc15', fontSize: '18px', letterSpacing: '1px', textShadow: '0 0 8px rgba(250,204,21,0.3)' }}>
                      {'★'.repeat(Math.round(ratingAvg))}{'☆'.repeat(5 - Math.round(ratingAvg))}
                    </span>
                    <span style={{ fontWeight: '800', color: 'var(--text-main)', fontSize: '15px' }}>
                      {ratingAvg.toFixed(1)}<span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500' }}>/5</span>
                    </span>
                    <span style={{ fontSize: '12px', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '12px', fontWeight: '700', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                      {ratingPercent.toFixed(0)}%
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#a78bfa', background: 'rgba(139, 92, 246, 0.1)', padding: '6px 14px', borderRadius: '16px', fontWeight: '700', border: '1px solid rgba(139, 92, 246, 0.2)', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '16px' }}>🎓</span> {profile.role || profile.Role}
                  </div>
                </div>
              </div>
            </div>

            {/* Tools Grid */}
            <h3 style={{ marginBottom: '16px', color: 'var(--text-main)', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>Active Listings</h3>
            
            {tools.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>This user has no active listings.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {tools.map(tool => (
                  <div 
                    key={tool.toolId || tool.Id} 
                    className="glass-panel"
                    style={{ padding: '16px', cursor: 'pointer' }}
                    onClick={() => setSelectedTool(tool)}
                  >
                    <div style={{ 
                      height: '120px', 
                      background: tool.imageUrl || tool.ImageUrl ? `url("${getFullImgUrl(tool.imageUrl || tool.ImageUrl)}") center/cover` : 'var(--border)', 
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }} />
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '15px' }}>{tool.title || tool.Title}</h4>
                    <div style={{ color: 'var(--p)', fontWeight: 'bold', fontSize: '14px' }}>
                      {tool.cashPrice ? `EGP ${tool.cashPrice}` : tool.pointValue ? `${tool.pointValue} pts` : 'Free'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reviews Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, color: 'var(--text-main)' }}>User Reviews</h3>
              <button 
                onClick={() => setShowReviewForm(!showReviewForm)}
                style={{ background: '#f8f9fc', color: '#6c63ff', border: '1px solid #e2e8f0', padding: '6px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                {showReviewForm ? 'Cancel' : 'Leave a Review'}
              </button>
            </div>
            
            {showReviewForm && (
              <div style={{ background: '#f8f9fc', padding: '20px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#1e293b' }}>Write a Review</h4>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                  {[1,2,3,4,5].map(star => (
                    <button 
                      key={star} 
                      onClick={() => setRatingValue(star)}
                      style={{ background: 'none', border: 'none', fontSize: '24px', color: ratingValue >= star ? '#facc15' : '#cbd5e1', cursor: 'pointer', padding: 0 }}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea 
                  placeholder="Share your experience working with this student..."
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', minHeight: '80px', marginBottom: '12px', fontFamily: 'inherit', color: '#1e293b', background: '#fff' }}
                />
                <button 
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                  style={{ background: '#6c63ff', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            )}

            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>This user has not received any reviews yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {reviews.map(r => (
                  <div key={r.reviewId || r.ReviewId} style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ fontWeight: 'bold', color: '#1e293b' }}>{r.reviewerFullName || r.ReviewerFullName}</div>
                      <div style={{ color: '#fbbf24', fontSize: '14px' }}>
                        {'★'.repeat(r.ratingValue || r.RatingValue)}{'☆'.repeat(5 - (r.ratingValue || r.RatingValue))}
                      </div>
                    </div>
                    {r.reviewComment || r.ReviewComment ? (
                      <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#475569' }}>"{r.reviewComment || r.ReviewComment}"</p>
                    ) : null}
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {new Date(r.createdAt || r.CreatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {selectedTool && (
        <ToolDetailsModal 
          tool={selectedTool} 
          onClose={() => setSelectedTool(null)} 
          onRequestSwap={() => {
            alert('Please go to the Home page to request swaps or reservations.');
          }}
          onReserve={() => {
            alert('Please go to the Home page to request swaps or reservations.');
          }}
        />
      )}
    </div>
  );
}
