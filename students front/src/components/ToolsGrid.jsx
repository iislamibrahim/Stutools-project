import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { ToolDetailsModal, SwapRequestModal, SuccessModal, EditToolModal, ReservationModal } from './ToolModals';
import { UserProfileModal } from './UserProfile';
import styles from './ToolsGrid.module.css';

function condClass(c) {
  if (!c) return styles.cp;
  const lc = c.toLowerCase();
  if (lc === 'new') return styles.cn;
  if (lc === 'good') return styles.cg;
  if (lc === 'fair') return styles.cf;
  return styles.cp;
}

function ToolCard({ tool, onClick, onClickProfile }) {
  const title = tool.title || tool.Title || 'Untitled';
  const desc = tool.description || tool.Description || '';
  const cond = tool.itemCondition || tool.ItemCondition || tool.condition || '';
  const price = tool.cashPrice || tool.CashPrice || 0;
  const pts = tool.pointValue || tool.PointValue || 0;
  const loc = tool.locationText || tool.LocationText || 'On Campus';
  const imageUrl = tool.imageUrl || tool.ImageUrl;
  const owner = tool.ownerFullName || tool.OwnerFullName || tool.ownerName || tool.OwnerName || 'A Student';
  const status = tool.availabilityStatus || tool.AvailabilityStatus || 'available';
  const ownerAccountType = tool.ownerAccountType || tool.OwnerAccountType;
  const isPremiumOwner = ownerAccountType === 'premium';
  
  const isFree = !((tool.acceptsCash || tool.AcceptsCash) || (tool.acceptsPoints || tool.AcceptsPoints) || (tool.acceptsItemSwap || tool.AcceptsItemSwap));
  const priceBadges = [];
  if (isFree) {
    priceBadges.push(
      <span key="free" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)' }}>
        🎁 Free
      </span>
    );
  } else {
    if (tool.acceptsCash || tool.AcceptsCash) {
      priceBadges.push(
        <span key="cash" style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '10px', opacity: 0.8 }}>EGP</span> {price}
        </span>
      );
    }
    if (tool.acceptsPoints || tool.AcceptsPoints) {
      priceBadges.push(
        <span key="pts" style={{ background: '#f3e8ff', color: '#6b21a8', border: '1px solid #e9d5ff', padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
          ⭐ {pts} pts
        </span>
      );
    }
    if (tool.acceptsItemSwap || tool.AcceptsItemSwap) {
      priceBadges.push(
        <span key="swap" style={{ background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a', padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
          🔄 Swap
        </span>
      );
    }
  }
  
  if (tool.matchScore) {
    const sc = tool.matchScore.overallScore || tool.matchScore.OverallScore;
    let bg = '#10b981'; // Green for high
    if (sc < 75) bg = '#f59e0b'; // Orange for medium
    if (sc < 50) bg = '#ef4444'; // Red for low
    priceBadges.push(
      <span key="matchScore" style={{ background: bg, color: '#fff', border: `1px solid ${bg}`, padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: `0 2px 8px ${bg}40` }}>
        ✨ {sc}% Match
      </span>
    );
  }
  
  // Verification Badge
  let badge = tool.ownerVerificationBadge || tool.OwnerVerificationBadge || 'Unverified';
  if (badge === 'Unverified' && (tool.ownerVerificationStatus === 'verified' || tool.OwnerVerificationStatus === 'verified')) {
      badge = 'VerifiedStudent';
  }
  let badgeUI = null;
  if (badge === 'VerifiedStudent') {
    badgeUI = <span style={{ marginLeft: '4px', background: '#3b82f6', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '12px', fontWeight: 'bold' }}>✔️ Student</span>;
  } else if (badge === 'VerifiedGraduate') {
    badgeUI = <span style={{ marginLeft: '4px', background: '#64748b', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '12px', fontWeight: 'bold' }}>✔️ Graduate</span>;
  } else if (badge === 'Unverified') {
    badgeUI = <span style={{ marginLeft: '4px', background: '#f59e0b', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '12px', fontWeight: 'bold' }}>Unverified</span>;
  }

  return (
    <div className={styles.card} onClick={onClick} style={{ cursor: 'pointer', border: isPremiumOwner ? '2px solid #f59e0b' : '' }}>
      {imageUrl && (
        <div className={styles.imageContainer}>
          <img src={imageUrl.startsWith('http') ? imageUrl : `http://localhost:5000${imageUrl}`} alt={title} className={styles.image} />
        </div>
      )}
      {!imageUrl && (
        <div className={styles.imageContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #e2e5f5, #f0f2fa)' }}>
          <span style={{ fontSize: '40px', opacity: 0.5 }}>🛠️</span>
        </div>
      )}
      <div className={styles.content}>
        <div className={styles.top}>
          <div className={styles.cardTitle}>
            {title}
            {tool.approvalStatus === 'pending' || tool.ApprovalStatus === 'pending' ? <span style={{ background: '#f59e0b', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px', verticalAlign: 'middle' }}>PENDING</span> : null}
            {tool.approvalStatus === 'rejected' || tool.ApprovalStatus === 'rejected' ? <span style={{ background: '#ef4444', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px', verticalAlign: 'middle' }}>REJECTED</span> : null}
            {tool.approvalStatus === 'suspended' || tool.ApprovalStatus === 'suspended' ? <span style={{ background: '#6b7280', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', marginLeft: '6px', verticalAlign: 'middle' }}>SUSPENDED</span> : null}
          </div>
          <span className={`${styles.cond} ${condClass(cond)}`}>{cond || 'N/A'}</span>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '16px', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span 
            onClick={(e) => { e.stopPropagation(); if (onClickProfile) onClickProfile(); }} 
            style={{ cursor: 'pointer', transition: 'var(--transition)', display: 'flex', alignItems: 'center' }}
            onMouseOver={(e) => e.currentTarget.style.color = '#1e293b'}
            onMouseOut={(e) => e.currentTarget.style.color = '#64748b'}
          >
            <span style={{ color: '#94a3b8', marginRight: '4px' }}>By</span> <strong style={{ color: '#334155' }}>{owner}</strong> {badgeUI} {isPremiumOwner && <span title="Premium Member" style={{ marginLeft: '4px' }}>👑</span>}
          </span>
          <span style={{ color: status === 'available' ? '#10b981' : (status === 'swapped' ? '#ef4444' : '#f59e0b'), fontWeight: '800', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '0.5px' }}>
            {status.replace('_', ' ')}
          </span>
        </div>

        <div className={styles.footer} style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '16px', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
            {priceBadges}
          </div>
          <span className={styles.loc}>
            📍 {loc}
            {tool.distance !== undefined && tool.distance !== null && (
              <span style={{ marginLeft: '6px', fontSize: '11px', background: '#e0e7ff', color: '#6c63ff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                {tool.distance.toFixed(1)} km
              </span>
            )}
            {(tool.Distance !== undefined && tool.Distance !== null) && (
              <span style={{ marginLeft: '6px', fontSize: '11px', background: '#e0e7ff', color: '#6c63ff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                {tool.Distance.toFixed(1)} km
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ToolsGrid({ searchQuery, selectedCategory, onClearCategory, homeMode = false, onViewAll }) {
  const [tools, setTools] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedSwapTool, setSelectedSwapTool] = useState(null);
  const [selectedReserveTool, setSelectedReserveTool] = useState(null);
  const [selectedEditTool, setSelectedEditTool] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [sortByMatch, setSortByMatch] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  
  const [searchLat, setSearchLat] = useState(null);
  const [searchLng, setSearchLng] = useState(null);
  const [searchRadius, setSearchRadius] = useState(10); // Default 10km
  
  const { user } = useAuth();
  const isPremium = user?.accountType === 'premium';
  const [featuredListings, setFeaturedListings] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    window.handleOpenReservationModal = (tool) => {
      setSelectedTool(null);
      setSelectedReserveTool(tool);
    };

    async function fetchFeatured() {
      try {
        const r = await api.getFeatured();
        if (r.ok) {
          const data = await r.json();
          // Map featured response to tool objects
          const tools = data.map(f => f.tool || f.Tool).filter(Boolean);
          setFeaturedListings(tools);
        }
      } catch {}
    }
    async function fetchRecommendations() {
      if (!user) return;
      try {
        const r = await api.getSmartRecommendations();
        if (r.ok) setRecommendations(await r.json());
      } catch {}
    }
    fetchFeatured();
    fetchRecommendations();
  }, [user]);

  const handleDeleteTool = async (toolId) => {
    if (!window.confirm('Are you sure you want to delete this tool?')) return;
    try {
      const r = await api.deleteTool(toolId);
      if (r.ok) {
        setTools(prev => prev.filter(t => (t.toolId || t.Id) !== toolId));
        setSelectedTool(null);
      } else {
        alert('Failed to delete tool.');
      }
    } catch {
      alert('Error occurred while deleting.');
    }
  };

  const fetchTools = useCallback(async (reset = false) => {
    const nextPage = reset ? 1 : page;
    setSearching(true);
    try {
      setError(null);
      if (reset) setLoading(true);
      const filters = { pageSize: 50 };
      // API expects categoryId as int, not string. We rely on frontend filtering below.
      if (locationFilter.trim()) filters.locationText = locationFilter.trim();
      if (freeOnly) filters.status = 'free_item';
      if (searchLat && searchLng) {
        filters.lat = searchLat;
        filters.lng = searchLng;
        filters.radiusKm = searchRadius;
      }

      const r = await api.getTools(filters);
      if (!r.ok) throw new Error('API error');
      const d = await r.json();
      let items = d.data || d.items || d.tools || d.Data || (Array.isArray(d) ? d : []);
      
      if (selectedCategory) {
          items = items.filter(t => (t.categoryName || t.CategoryName) === selectedCategory);
      }
      if (searchQuery) {
          const lowerQ = searchQuery.toLowerCase();
          items = items.filter(t => (t.title || t.Title || '').toLowerCase().includes(lowerQ));
      }
      
      // Fetch Match Scores if user is logged in
      if (user && items.length > 0) {
        const ids = items.map(i => i.toolId || i.Id);
        try {
          const mres = await api.getBatchMatchScores(ids);
          if (mres.ok) {
            const scores = await mres.json();
            items = items.map(t => {
               const sid = t.toolId || t.Id;
               const scoreObj = scores.find(x => (x.toolId || x.ToolId) === sid);
               if (scoreObj) t.matchScore = scoreObj;
               return t;
            });
          }
        } catch(e) {}
      }

      if (sortByMatch) {
          items.sort((a, b) => {
              const scoreA = a.matchScore?.overallScore || a.matchScore?.OverallScore || 0;
              const scoreB = b.matchScore?.overallScore || b.matchScore?.OverallScore || 0;
              return scoreB - scoreA;
          });
      }

      setTools(prev => reset ? items : [...prev, ...items]);
      setPage(nextPage + 1);
      setHasMore(false); // Disable pagination since we fetch all matching via API for simplicity
    } catch {
      setError('Could not load tools. Make sure the API server is running at http://localhost:5000');
    } finally { 
      setLoading(false); 
      setSearching(false);
    }
  }, [page, searchQuery, selectedCategory, locationFilter, freeOnly, searchLat, searchLng, searchRadius, sortByMatch, user]);

  useEffect(() => {
    fetchTools(true);
  }, [fetchTools]);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSearchLat(pos.coords.latitude);
          setSearchLng(pos.coords.longitude);
        },
        (err) => alert('Unable to retrieve your location: ' + err.message)
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  return (
    <section className={styles.section} id="tools-sec">
      <p className={styles.badge}>BROWSE TOOLS</p>
      <h2 className={styles.title}>Latest Tools</h2>
      <p className={styles.sub}>Discover high-quality tools and resources shared by your fellow students.</p>

      <div style={{ 
        display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center', justifyContent: 'center', 
        marginBottom: '40px', padding: '20px 32px', 
        background: 'rgba(255, 255, 255, 0.8)', 
        borderRadius: '20px', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(255,255,255,0.4)', transition: 'all 0.3s ease'
      }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>📍</span>
          <input 
              placeholder="Enter city or campus..." 
              value={locationFilter} 
              onChange={(e) => setLocationFilter(e.target.value)}
              style={{ 
                padding: '12px 16px 12px 46px', borderRadius: '12px', border: '2px solid transparent', 
                outline: 'none', width: '280px', fontSize: '15px', background: '#f1f3f9',
                color: '#1a1a2e', transition: 'all 0.3s ease', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
              }}
              onFocus={(e) => {
                e.target.style.background = '#fff';
                e.target.style.borderColor = '#6c63ff';
                e.target.style.boxShadow = '0 0 0 4px rgba(108, 99, 255, 0.15)';
              }}
              onBlur={(e) => {
                e.target.style.background = '#f1f3f9';
                e.target.style.borderColor = 'transparent';
                e.target.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,0.02)';
              }}
          />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: '700', color: '#1a1a2e', fontSize: '15px', userSelect: 'none' }}>
            <div style={{ position: 'relative', width: '48px', height: '26px', background: freeOnly ? '#10b981' : '#d1d5eb', borderRadius: '30px', transition: 'background 0.3s' }}>
                <div style={{ position: 'absolute', top: '3px', left: freeOnly ? '25px' : '3px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
            </div>
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} style={{ display: 'none' }} />
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>🎁 Free Items Only</span>
        </label>
        
        {user && (
          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: '700', color: '#1a1a2e', fontSize: '15px', userSelect: 'none', marginLeft: '12px' }}>
              <div style={{ position: 'relative', width: '48px', height: '26px', background: sortByMatch ? '#6c63ff' : '#d1d5eb', borderRadius: '30px', transition: 'background 0.3s' }}>
                  <div style={{ position: 'absolute', top: '3px', left: sortByMatch ? '25px' : '3px', width: '20px', height: '20px', background: '#fff', borderRadius: '50%', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
              </div>
              <input type="checkbox" checked={sortByMatch} onChange={(e) => setSortByMatch(e.target.checked)} style={{ display: 'none' }} />
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>✨ Sort by Match Score</span>
          </label>
        )}

        {selectedCategory && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(108, 99, 255, 0.1)', padding: '8px 16px', borderRadius: '12px', border: '1px solid rgba(108, 99, 255, 0.2)' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#6c63ff' }}>In: {selectedCategory}</span>
                <button 
                  onClick={onClearCategory}
                  style={{ 
                    padding: '6px 12px', background: '#fff', 
                    color: '#e53935', border: '1px solid rgba(229, 57, 53, 0.2)', borderRadius: '8px', cursor: 'pointer',
                    fontWeight: '700', fontSize: '12px', transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#ef4444'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'rgba(229, 57, 53, 0.2)'; }}
                >
                  ✖ Clear
                </button>
            </div>
        )}
      </div>



      {/* FEATURED DEALS SECTION */}
      {featuredListings.length > 0 && (
        <div style={{ marginBottom: '60px', position: 'relative' }}>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '20px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔥 Featured Deals
          </h3>
          
          <div style={{ 
            position: 'relative',
            filter: !isPremium ? 'blur(4px) grayscale(50%)' : 'none',
            pointerEvents: !isPremium ? 'none' : 'auto',
            userSelect: !isPremium ? 'none' : 'auto'
          }}>
            <div className={styles.grid}>
              {featuredListings.slice(0, 4).map((t, i) => (
                <ToolCard 
                  key={t.id || t.Id || t.toolId || `f${i}`} 
                  tool={t} 
                  onClick={() => {
                    api.trackSponsoredClick(t.toolId || t.Id).catch(() => {});
                    setSelectedTool(t);
                  }} 
                  onClickProfile={() => setSelectedProfileId(t.ownerUserId || t.OwnerUserId)}
                />
              ))}
            </div>
          </div>

          {!isPremium && (
            <div style={{
              position: 'absolute', top: '50px', left: 0, right: 0, bottom: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(255,255,255,0.7)',  borderRadius: '16px', zIndex: 10
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '24px', color: '#1a1a2e' }}>Premium Feature Locked</h3>
              <p style={{ margin: '0 0 24px 0', color: '#5a6080', fontWeight: '500' }}>Upgrade to Premium to access exclusive featured deals.</p>
              <button 
                onClick={() => { document.querySelector('nav button:first-of-type')?.click(); /* Assuming click to trigger upgrade or navigate */ }}
                style={{ padding: '14px 32px', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)' }}
              >
                Unlock Premium Now
              </button>
            </div>
          )}
        </div>
      )}

      {/* AI SMART MATCHING SECTION */}
      {user && recommendations.length > 0 && (
        <div style={{ marginBottom: '60px' }}>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '20px', color: '#6c63ff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ✨ Smart Picks for You
          </h3>
          <div className={styles.grid}>
            {recommendations.map((t, i) => {
              const item = t.tool || t.Tool || t;
              const matchScore = t.matchScore || t.MatchScore;
              return (
              <ToolCard 
                key={item.id || item.Id || item.toolId || `r${i}`} 
                tool={{...item, matchScore}} 
                onClick={() => setSelectedTool(item)} 
                onClickProfile={() => setSelectedProfileId(item.ownerUserId || item.OwnerUserId)}
              />
            )})}
          </div>
        </div>
      )}

      <div>
        {(loading || searching) && (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            <p>{searching ? 'Searching…' : 'Loading tools…'}</p>
          </div>
        )}
        {!loading && !searching && error && <p className={styles.empty}>⚠️ {error}</p>}
        {!loading && !searching && !error && tools.length === 0 && (
          <p className={styles.empty}>No tools found for this selection.</p>
        )}
        {!loading && !searching && Object.entries(tools.reduce((acc, t) => {
          const cat = t.categoryName || t.CategoryName || 'General';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(t);
          return acc;
        }, {}))
        .filter(([cat]) => !selectedCategory || cat === selectedCategory)
        .map(([cat, catTools]) => (
          <div key={cat} style={{ marginBottom: '40px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e5f5', paddingBottom: '10px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.5rem', color: '#1a1a2e', margin: 0 }}>
                {cat} <span style={{ fontSize: '1rem', color: '#6c63ff', fontWeight: 'normal' }}>({catTools.length})</span>
              </h3>
              {homeMode && catTools.length > 4 && (
                <button 
                  onClick={() => onViewAll && onViewAll(cat)}
                  style={{ background: 'none', border: 'none', color: '#6c63ff', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                >
                  Show All ➔
                </button>
              )}
            </div>
            <div className={styles.grid}>
              {(homeMode ? catTools.slice(0, 4) : catTools).map((t, i) => (
                <ToolCard 
                  key={t.id || t.Id || t.toolId || i} 
                  tool={t} 
                  onClick={() => setSelectedTool(t)} 
                  onClickProfile={() => setSelectedProfileId(t.ownerUserId || t.OwnerUserId)}
                />
              ))}
            </div>
          </div>
        ))}
        
        {homeMode && !loading && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
            <button 
              onClick={() => onViewAll && onViewAll()} 
              style={{
                padding: '16px 40px', background: 'linear-gradient(135deg, #6c63ff, #5a52d5)',
                color: '#fff', border: 'none', borderRadius: '30px', fontSize: '16px', fontWeight: 'bold',
                cursor: 'pointer', boxShadow: '0 4px 15px rgba(108, 99, 255, 0.4)', transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(108, 99, 255, 0.6)'; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(108, 99, 255, 0.4)'; }}
            >
              View All Tools ➔
            </button>
          </div>
        )}
      </div>

      {!homeMode && !loading && !searching && hasMore && (
        <div className={styles.center}>
          <button className={styles.loadMore} onClick={() => fetchTools(false, '')}>
            Load More Tools
          </button>
        </div>
      )}

      {selectedTool && (
        <ToolDetailsModal 
          tool={selectedTool} 
          onClose={() => setSelectedTool(null)} 
          onRequestSwap={() => {
            setSelectedSwapTool(selectedTool);
            setSelectedTool(null);
          }}
          onReserve={() => {
            setSelectedReserveTool(selectedTool);
            setSelectedTool(null);
          }}
          onEdit={() => {
            setSelectedEditTool(selectedTool);
            setSelectedTool(null);
          }}
          onDelete={() => handleDeleteTool(selectedTool.toolId || selectedTool.Id)}
          onSelectAlternative={(alt) => setSelectedTool(alt)}
        />
      )}

      {selectedEditTool && (
        <EditToolModal
          tool={selectedEditTool}
          onClose={() => setSelectedEditTool(null)}
          onSuccess={() => {
            alert('Your listing changes have been submitted and are pending admin approval.');
            setSelectedEditTool(null);
            fetchTools(true, searchQuery, selectedCategory);
          }}
        />
      )}

      {selectedReserveTool && (
        <ReservationModal 
          tool={selectedReserveTool}
          onClose={() => setSelectedReserveTool(null)}
          onSuccess={() => {
            setSelectedReserveTool(null);
            fetchTools(true, searchQuery, selectedCategory);
          }}
        />
      )}

      {selectedSwapTool && (
        <SwapRequestModal 
          tool={selectedSwapTool}
          onClose={() => setSelectedSwapTool(null)}
          onSuccess={() => {
            setSelectedSwapTool(null);
            setShowSuccess(true);
          }}
        />
      )}
      
      {showSuccess && (
        <SuccessModal
          title="Swap Request Sent!"
          message="Your request has been successfully delivered. The owner will review it and get back to you soon."
          onClose={() => setShowSuccess(false)}
        />
      )}

      {selectedProfileId && (
        <UserProfileModal 
          userId={selectedProfileId} 
          onClose={() => setSelectedProfileId(null)} 
        />
      )}
    </section>
  );
}
