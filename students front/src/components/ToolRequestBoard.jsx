import { useState, useEffect } from 'react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import styles from './ToolsGrid.module.css'; // Reuse styles

export default function ToolRequestBoard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newReq, setNewReq] = useState({ itemName: '', categoryId: 1, maxPoints: 100, urgency: 'medium' });
  const [fulfillingId, setFulfillingId] = useState(null);
  const [offerToolId, setOfferToolId] = useState('');
  const [myTools, setMyTools] = useState([]);
  const { user } = useAuth();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const r = await api.getToolRequests();
      if (r.ok) setRequests(await r.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const fetchMyTools = async () => {
    if (!user) return;
    try {
      const r = await api.getMyTools();
      if (r.ok) setMyTools(await r.json());
    } catch {}
  };

  useEffect(() => {
    fetchRequests();
    fetchMyTools();
  }, [user]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newReq.itemName.trim()) return alert('Item name is required');
    try {
      const r = await api.createToolRequest(newReq);
      if (r.ok) {
        setShowModal(false);
        setNewReq({ itemName: '', categoryId: 1, maxPoints: 100, urgency: 'medium' });
        fetchRequests();
      } else {
        const d = await r.json();
        alert('Failed to post request: ' + (d.error || 'Unknown error'));
      }
    } catch { alert('Network error'); }
  };

  const handleFulfill = async (e) => {
    e.preventDefault();
    if (!offerToolId) return alert('Select a tool to offer');
    try {
      const r = await api.fulfillToolRequest(fulfillingId, parseInt(offerToolId, 10));
      if (r.ok) {
        alert('Tool offered successfully! The requester will be notified.');
        setFulfillingId(null);
        setOfferToolId('');
        fetchRequests();
      } else {
        const d = await r.json();
        alert('Failed: ' + (d.error || 'Unknown error'));
      }
    } catch { alert('Network error'); }
  };

  return (
    <div style={{ padding: '60px 20px', maxWidth: '1200px', margin: '0 auto', minHeight: '80vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h2 style={{ fontSize: '36px', color: '#1a1a2e', margin: '0 0 10px 0' }}>📋 "I Need" Request Board</h2>
          <p style={{ color: '#5a6080', margin: 0 }}>Can't find what you need? Post a request here and let others offer it to you.</p>
        </div>
        {user && (
          <button 
            onClick={() => setShowModal(true)}
            style={{ padding: '12px 24px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(108, 99, 255, 0.3)', fontSize: '16px' }}
          >
            + Post a Request
          </button>
        )}
      </div>

      {loading ? <p>Loading requests...</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {requests.length === 0 ? <p style={{ color: '#64748b' }}>No requests found. Be the first to post!</p> : requests.map((req) => (
            <div key={req.requestId || req.RequestId} style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.02)', position: 'relative' }}>
              {req.isPinned && (
                <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#f59e0b', color: '#fff', padding: '4px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)' }}>
                  📌 Pinned (Premium)
                </div>
              )}
              <div style={{ display: 'inline-block', background: '#e0e7ff', color: '#4338ca', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', marginBottom: '12px' }}>
                {req.categoryName || req.CategoryName}
              </div>
              <h3 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>{req.itemName || req.ItemName}</h3>
              <p style={{ margin: '0 0 16px 0', color: '#64748b', fontSize: '14px', lineHeight: '1.5' }}>
                Willing to pay up to <strong>{req.maxPoints || req.MaxPoints} pts</strong> • Urgency: <strong>{req.urgency || req.Urgency}</strong>
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                  By <strong>{req.requesterFullName || req.RequesterFullName}</strong>
                </div>
                {req.status === 'open' || req.Status === 'open' ? (
                  user && (req.requesterUserId || req.RequesterUserId) !== user.userId ? (
                    <button 
                      onClick={() => setFulfillingId(req.requestId || req.RequestId)}
                      style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                    >
                      Offer Tool
                    </button>
                  ) : (
                    <span style={{ fontSize: '13px', color: '#10b981', fontWeight: 'bold' }}>OPEN</span>
                  )
                ) : (
                  <span style={{ fontSize: '13px', color: '#f59e0b', fontWeight: 'bold' }}>FULFILLED</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* POST REQUEST MODAL */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)',  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowModal(false)}>
          <div style={{ background: '#fff', width: '400px', padding: '32px', borderRadius: '24px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 20px 0' }}>Post a Request</h3>
            <form onSubmit={handlePost}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>Item Name</label>
                <input required placeholder="E.g., Need a Physics 101 textbook" value={newReq.itemName} onChange={e => setNewReq({...newReq, itemName: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>Category</label>
                <select value={newReq.categoryId} onChange={e => setNewReq({...newReq, categoryId: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <option value={1}>Engineering Tools</option>
                  <option value={2}>Arts Tools</option>
                  <option value={3}>Medical Tools</option>
                  <option value={4}>Textbooks</option>
                  <option value={5}>Stationery</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px', display: 'flex', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>Max Points Willing to Pay</label>
                  <input type="number" required min="0" value={newReq.maxPoints} onChange={e => setNewReq({...newReq, maxPoints: parseFloat(e.target.value)})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>Urgency</label>
                  <select value={newReq.urgency} onChange={e => setNewReq({...newReq, urgency: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Post Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULFILL REQUEST MODAL */}
      {fulfillingId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.6)',  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setFulfillingId(null)}>
          <div style={{ background: '#fff', width: '400px', padding: '32px', borderRadius: '24px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 20px 0' }}>Offer a Tool</h3>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>Select one of your available tools to offer to the requester.</p>
            <form onSubmit={handleFulfill}>
              <div style={{ marginBottom: '24px' }}>
                <select required value={offerToolId} onChange={e => setOfferToolId(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <option value="">-- Select a Tool --</option>
                  {myTools.filter(t => t.availabilityStatus === 'available').map(t => (
                    <option key={t.toolId || t.Id} value={t.toolId || t.Id}>{t.title || t.Title}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setFulfillingId(null)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Offer Tool</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
