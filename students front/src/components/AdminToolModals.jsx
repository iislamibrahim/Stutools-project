import { useState } from 'react';
import { api } from '../api/api';

export function ManageToolModal({ tool, onClose, onRefresh }) {
  const [activeTab, setActiveTab] = useState('review'); // review, info, status, danger
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  
  // Info Form
  const [form, setForm] = useState({
    title: tool.title,
    description: tool.description || '',
    categoryId: tool.categoryId || '',
    cashPrice: tool.cashPrice || 0,
    itemCondition: tool.itemCondition || 'Good'
  });

  // Status Form
  const [status, setStatus] = useState(tool.approvalStatus);

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.adminEditTool(tool.toolId, form);
      setMsg('Listing details updated successfully.');
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOverrideStatus = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.adminOverrideToolStatus(tool.toolId, status);
      setMsg(`Status manually overridden to ${status}.`);
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFeature = async (isFeatured) => {
    if (!window.confirm(`Feature this tool for 7 days?`)) return;
    try {
      await api.adminFeatureTool(tool.toolId, isFeatured, 7);
      alert(isFeatured ? 'Tool featured successfully!' : 'Feature removed.');
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`PERMANENTLY DELETE tool "${tool.title}"? This cannot be undone.`)) return;
    try {
      await api.adminRemoveTool(tool.toolId);
      alert('Tool deleted.');
      onClose();
      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Manage Listing: {tool.title}</h2>
            <p className="text-sm text-gray-500">Owner: {tool.ownerName}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex border-b">
          <button onClick={() => setActiveTab('review')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'review' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Full Review</button>
          <button onClick={() => setActiveTab('info')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Edit Details</button>
          <button onClick={() => setActiveTab('status')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'status' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Status & Features</button>
          <button onClick={() => setActiveTab('danger')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'danger' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}>Danger Zone</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          {msg && <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg text-sm font-bold">{msg}</div>}
          
          {activeTab === 'review' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border shadow-sm">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4 text-lg">General Information</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                  <div><span className="text-gray-500 block">Title:</span> <span className="font-semibold">{tool.title}</span></div>
                  <div><span className="text-gray-500 block">Category:</span> <span className="font-semibold">{tool.facultyName || 'General'}</span></div>
                  <div className="col-span-2"><span className="text-gray-500 block">Description:</span> <span className="font-semibold">{tool.description || 'No description provided'}</span></div>
                  <div><span className="text-gray-500 block">Condition:</span> <span className="font-semibold">{tool.itemCondition}</span></div>
                  <div><span className="text-gray-500 block">Condition Notes:</span> <span className="font-semibold">{tool.conditionNotes || 'N/A'}</span></div>
                  <div><span className="text-gray-500 block">Quantity:</span> <span className="font-semibold">{tool.quantity || 1}</span></div>
                  <div><span className="text-gray-500 block">Created At:</span> <span className="font-semibold">{new Date(tool.createdAt).toLocaleString()}</span></div>
                  <div><span className="text-gray-500 block">Available Until:</span> <span className="font-semibold">{tool.availableUntil ? new Date(tool.availableUntil).toLocaleDateString() : 'Indefinitely'}</span></div>
                  <div className="col-span-2"><span className="text-gray-500 block">Location:</span> <span className="font-semibold">{tool.locationText || 'Not specified'}</span></div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border shadow-sm">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4 text-lg">Payment & Exchange</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 block mb-1">Accepted Methods:</span>
                    <div className="flex gap-2 flex-wrap">
                      {tool.acceptsCash && <span className="px-2 py-1 bg-green-100 text-green-800 rounded-md font-semibold">Cash (EGP {tool.cashPrice})</span>}
                      {tool.acceptsPoints && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md font-semibold">Points ({tool.pointValue})</span>}
                      {tool.acceptsItemSwap && <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-md font-semibold">Item Swap</span>}
                      {tool.acceptsCard && <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-md font-semibold">Card</span>}
                    </div>
                  </div>
                  {tool.acceptsItemSwap && (
                    <div><span className="text-gray-500 block">Looking to swap for:</span> <span className="font-semibold">{tool.swapFor || 'Open to offers'}</span></div>
                  )}
                </div>
              </div>
              
              <div className="bg-white p-5 rounded-xl border shadow-sm">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4 text-lg">Images</h3>
                {tool.imageUrl ? (
                  <img src={tool.imageUrl.startsWith('http') ? tool.imageUrl : `http://localhost:5000${tool.imageUrl}`} alt="Tool" className="max-h-64 rounded-lg object-contain mx-auto" />
                ) : (
                  <p className="text-gray-500 italic">No image provided.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <form onSubmit={handleUpdateInfo} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" className="w-full border rounded-lg px-3 py-2" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="w-full border rounded-lg px-3 py-2 h-24" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cash Price (EGP)</label>
                  <input type="number" className="w-full border rounded-lg px-3 py-2" value={form.cashPrice} onChange={e => setForm({...form, cashPrice: parseFloat(e.target.value)})} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                  <select className="w-full border rounded-lg px-3 py-2" value={form.itemCondition} onChange={e => setForm({...form, itemCondition: e.target.value})}>
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'status' && (
            <div className="space-y-6">
              <form onSubmit={handleOverrideStatus} className="bg-white p-4 rounded-xl border">
                <h4 className="font-bold text-gray-800 mb-2">Override Listing Status</h4>
                <div className="flex gap-4">
                  <select className="flex-1 border rounded-lg px-3 py-2" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="suspended">Suspended</option>
                  </select>
                  <button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold text-sm">Force Status</button>
                </div>
              </form>

              <div className="bg-white p-4 rounded-xl border">
                <h4 className="font-bold text-gray-800 mb-2">Promotional Features</h4>
                <p className="text-sm text-gray-600 mb-4">Feature this item on the homepage and sponsor slots for 7 days.</p>
                <div className="flex gap-4">
                  <button onClick={() => handleFeature(true)} className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold py-2 px-4 rounded-lg text-sm">Add Feature Flag</button>
                  <button onClick={() => handleFeature(false)} className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg text-sm">Remove Feature Flag</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                <h4 className="font-bold text-red-800 mb-1">Delete Listing</h4>
                <p className="text-sm text-red-600 mb-3">Permanently deletes the tool from the database. This cannot be undone.</p>
                <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg text-sm">Permanently Delete Listing</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
