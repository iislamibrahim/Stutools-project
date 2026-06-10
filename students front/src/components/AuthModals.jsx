import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './Modal.module.css';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';

// Map functionality removed as we now use Academic Location



export function ProfileModal({ onClose, onNavigateWallet, onNavigatePremium }) {
  const { user, points, logout, reload } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  
  const [universityId, setUniversityId] = useState(user?.universityId || '');
  const [facultyName, setFacultyName] = useState(user?.facultyName || '');
  const [locationText, setLocationText] = useState(user?.locationText || '');
  const [locationType, setLocationType] = useState((user?.locationText && !user?.universityId) ? 'custom' : 'academic');
  const [universities, setUniversities] = useState([]);
  const [updatingLoc, setUpdatingLoc] = useState(false);
  const hasLocation = !!(user?.universityId || user?.locationText);
  const [isEditingLoc, setIsEditingLoc] = useState(!hasLocation);

  useEffect(() => {
    const fetchUnis = async () => {
      try {
        const { api } = await import('../api/api');
        const res = await api.getUniversities();
        if (res.ok) setUniversities(await res.json());
      } catch (err) {
        console.error("Failed to load universities");
      }
    };
    fetchUnis();
  }, []);
  
  if (!user) return null;

  const handleIdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setMsg('');
    try {
      // dynamically import api to avoid circular dependency issues if any, or use the global api import
      const { api } = await import('../api/api');
      const res = await api.uploadIdVerification(file);
      if (res.ok) {
        setMsg('ID uploaded successfully. Pending admin approval.');
        setTimeout(() => window.location.reload(), 2000);
      } else {
        const data = await res.json();
        setMsg(data.error || 'Upload failed.');
      }
    } catch (err) {
      setMsg('Error uploading file.');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateLocation = async () => {
    setUpdatingLoc(true);
    try {
      const { api } = await import('../api/api');
      const res = await api.updateMe({ 
        universityId: locationType === 'academic' && universityId ? parseInt(universityId) : null, 
        facultyName: locationType === 'academic' ? facultyName : null,
        locationText: locationType === 'custom' ? locationText : null
      });
      if (res.ok) {
        if (reload) await reload();
        setIsEditingLoc(false);
      } else {
        alert('Failed to update location.');
      }
    } catch {
      alert('Error updating location.');
    } finally {
      setUpdatingLoc(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose} style={{ zIndex: 1000 }}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '550px', width: '90%', maxHeight: '90vh', overflowY: 'auto', textAlign: 'center', padding: '32px 24px' }}>
        <button className={styles.close} onClick={onClose}>×</button>
        <div style={{ position: 'relative', width: '80px', margin: '0 auto 16px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #4fc3f7)', color: '#fff', fontSize: '32px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: (user.accountType || user.AccountType) === 'premium' ? '0 0 0 4px #f59e0b, 0 8px 24px rgba(245, 158, 11, 0.4)' : 'none' }}>
            {(user.fullName || user.FullName || 'S').substring(0, 2).toUpperCase()}
          </div>
          {(user.accountType || user.AccountType) === 'premium' && (
            <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#f59e0b', borderRadius: '50%', padding: '6px', fontSize: '20px', boxShadow: '0 4px 10px rgba(245, 158, 11, 0.4)' }}>
              👑
            </div>
          )}
        </div>
        <h2 style={{ margin: '0 0 4px 0', color: (user.accountType || user.AccountType) === 'premium' ? '#f59e0b' : '#fff' }}>
          {user.fullName || user.FullName}
        </h2>
        <p style={{ color: '#94a3b8', margin: '0 0 16px 0' }}>{user.email || user.Email}</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'linear-gradient(135deg, #f8f9fc, #f1f5f9)', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '28px', fontWeight: '900', color: '#f59e0b', textShadow: '0 2px 4px rgba(245, 158, 11, 0.2)' }}>⭐ {points}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', fontWeight: '600' }}>~ {(points * 0.1).toFixed(0)} EGP</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '800', marginTop: '8px', letterSpacing: '0.5px' }}>Points Balance</div>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #f8f9fc, #f1f5f9)', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '28px', fontWeight: '900', color: '#10b981', textShadow: '0 2px 4px rgba(16, 185, 129, 0.2)' }}>{user.ratingAverage > 0 ? user.ratingAverage.toFixed(1) : 'New'}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', fontWeight: '600' }}>{user.ratingAverage > 0 ? '⭐⭐⭐⭐⭐' : 'No ratings yet'}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '800', marginTop: '8px', letterSpacing: '0.5px' }}>Avg Rating</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          <button 
            onClick={() => { onClose(); onNavigateWallet?.(); }} 
            style={{ flex: 1, padding: '14px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '15px', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)', transition: 'transform 0.2s' }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            💳 Wallet
          </button>
          <button 
            onClick={() => { onClose(); onNavigatePremium?.(); }} 
            style={{ flex: 1, padding: '14px', background: (user.accountType || user.AccountType) === 'premium' ? '#f59e0b' : '#6c63ff', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '15px', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)', transition: 'transform 0.2s' }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            {(user.accountType || user.AccountType) === 'premium' ? '👑 Manage Premium' : '⭐ Upgrade'}
          </button>
        </div>

        <div style={{ textAlign: 'left', marginBottom: '24px', background: '#f8f9fc', padding: '16px', borderRadius: '12px', fontSize: '14px', lineHeight: '1.6', color: '#1a1a2e' }}>
          <div style={{ marginBottom: '8px' }}><strong>Role:</strong> <span style={{ textTransform: 'capitalize' }}>{user.role || user.Role}</span></div>
          <div style={{ marginBottom: '8px' }}><strong>Account Type:</strong> <span style={{ textTransform: 'capitalize' }}>{user.accountType || user.AccountType}</span></div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Verification:</strong>{' '}
            <span style={{ 
              color: user.verificationStatus === 'verified' ? '#2da878' : 
                     user.verificationStatus === 'pending' ? '#f59e0b' : 
                     user.verificationStatus === 'rejected' ? '#e53935' : '#94a3b8',
              fontWeight: 'bold', textTransform: 'capitalize'
            }}>
              {user.verificationStatus || 'unverified'}
              {user.verificationStatus === 'verified' && ' ✔️'}
            </span>
          </div>
          <div><strong>Joined:</strong> {new Date(user.createdAt || user.CreatedAt).toLocaleDateString()}</div>
        </div>

        <div style={{ marginBottom: '24px', textAlign: 'left', background: '#f8f9fc', padding: '16px', borderRadius: '12px', fontSize: '14px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '15px' }}>📍 Your Default Location</div>
            {isEditingLoc ? (
              <div style={{ display: 'flex', gap: '8px', background: '#e2e8f0', padding: '4px', borderRadius: '8px' }}>
                <button 
                  onClick={() => setLocationType('academic')}
                  style={{ background: locationType === 'academic' ? '#6c63ff' : 'transparent', color: locationType === 'academic' ? '#fff' : '#475569', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', boxShadow: locationType === 'academic' ? '0 2px 4px rgba(108,99,255,0.3)' : 'none', transition: 'all 0.2s' }}
                >
                  Academic
                </button>
                <button 
                  onClick={() => setLocationType('custom')}
                  style={{ background: locationType === 'custom' ? '#6c63ff' : 'transparent', color: locationType === 'custom' ? '#fff' : '#475569', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', boxShadow: locationType === 'custom' ? '0 2px 4px rgba(108,99,255,0.3)' : 'none', transition: 'all 0.2s' }}
                >
                  Custom
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsEditingLoc(true)}
                style={{ background: 'transparent', color: '#6c63ff', border: '1px solid #6c63ff', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
              >
                Edit
              </button>
            )}
          </div>
          
          {isEditingLoc ? (
            <>
              <p style={{ color: '#64748b', margin: '0 0 12px 0', fontSize: '13px' }}>
                {locationType === 'academic' 
                  ? 'Set your University and Faculty to get smarter tool recommendations nearby.' 
                  : 'Enter a custom city or area (e.g., "Maadi, Cairo" or "6th of October").'}
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {locationType === 'academic' ? (
                  <>
                    <select 
                      value={universityId} 
                      onChange={e => setUniversityId(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', color: '#1e293b', background: '#fff' }}
                    >
                      <option value="">Select University...</option>
                      {universities.map(u => (
                        <option key={u.universityId} value={u.universityId}>{u.universityName} ({u.city})</option>
                      ))}
                    </select>
                    
                    <input 
                      type="text" 
                      placeholder="Faculty Name (e.g., Engineering)"
                      value={facultyName}
                      onChange={e => setFacultyName(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', color: '#1e293b', background: '#fff' }}
                    />
                  </>
                ) : (
                  <input 
                    type="text" 
                    placeholder="Type your custom location..."
                    value={locationText}
                    onChange={e => setLocationText(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', color: '#1e293b', background: '#fff' }}
                  />
                )}
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                {hasLocation && (
                  <button 
                    onClick={() => {
                      setIsEditingLoc(false);
                      setUniversityId(user?.universityId || '');
                      setFacultyName(user?.facultyName || '');
                      setLocationText(user?.locationText || '');
                    }}
                    disabled={updatingLoc}
                    style={{ flex: 1, padding: '12px', background: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                    Cancel
                  </button>
                )}
                <button 
                  onClick={handleUpdateLocation} 
                  disabled={updatingLoc}
                  style={{ flex: hasLocation ? 1 : '1 1 100%', padding: '12px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {updatingLoc ? 'Saving...' : 'Save Location'}
                </button>
              </div>
            </>
          ) : (
            <div style={{ color: '#334155', fontSize: '15px', fontWeight: '600', padding: '12px', background: '#fff', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px' }}>{user?.universityId ? '🎓' : '🌍'}</span>
              {user?.universityId 
                ? `${user?.universityName || 'University'}${user?.facultyName ? ` - ${user.facultyName}` : ''}` 
                : user?.locationText}
            </div>
          )}
        </div>

        {(!user.verificationStatus || user.verificationStatus === 'unverified' || user.verificationStatus === 'rejected') && (
          <div style={{ marginBottom: '24px', textAlign: 'left', background: '#e0e7ff', padding: '16px', borderRadius: '12px', fontSize: '14px' }}>
            <div style={{ fontWeight: 'bold', color: '#4338ca', marginBottom: '8px' }}>Verify Your Student ID</div>
            <p style={{ color: '#3730a3', margin: '0 0 12px 0', fontSize: '13px' }}>
              Upload your university ID card to get a verified badge, earn 200 bonus points, and unlock swap requests!
            </p>
            <input type="file" accept="image/*" onChange={handleIdUpload} disabled={uploading} style={{ fontSize: '13px' }} />
            {uploading && <span style={{ color: '#4338ca', fontSize: '13px', marginLeft: '8px' }}>Uploading...</span>}
            {msg && <div style={{ color: msg.includes('success') ? '#2da878' : '#e53935', fontSize: '13px', marginTop: '8px' }}>{msg}</div>}
          </div>
        )}

        <button className={styles.fbtn} style={{ background: '#e53935', color: '#fff', width: '100%' }} onClick={() => { logout(); onClose(); }}>
          Log Out
        </button>
      </div>
    </div>
  );
}
