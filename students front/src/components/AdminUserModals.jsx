import { useState, useEffect } from 'react';
import { api } from '../api/api';

export function ManageUserModal({ user, onClose, onRefresh }) {
  const [activeTab, setActiveTab] = useState('info'); // info, activity, danger
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  
  // Info Form
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    accountType: user.accountType
  });

  // Activity
  const [activity, setActivity] = useState(null);

  useEffect(() => {
    if (activeTab === 'activity' && !activity) {
      api.adminGetUserActivity(user.userId)
         .then(setActivity)
         .catch(err => console.error(err));
    }
  }, [activeTab, user.userId, activity]);

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.adminEditUser(user.userId, {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        role: form.role
      });
      if (form.accountType !== user.accountType) {
        await api.adminUpdateUserSubscription(user.userId, form.accountType);
      }
      setMsg('User info updated successfully.');
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!window.confirm(`Reset password for ${user.email}?`)) return;
    try {
      const res = await api.adminResetPasswordUser(user.userId, 'TempPass123!');
      alert(`Password reset successfully. Temporary password: ${res.temporaryPassword}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`PERMANENTLY DELETE user ${user.email}? This cannot be undone.`)) return;
    try {
      const r = await api.adminDeleteUser(user.userId);
      if (!r.ok) {
          const errData = await r.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to delete user due to server error');
      }
      alert('User deleted.');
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
            <h2 className="text-xl font-bold text-gray-900">Manage User: {user.firstName} {user.lastName}</h2>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex border-b">
          <button onClick={() => setActiveTab('info')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Profile & Role</button>
          <button onClick={() => setActiveTab('activity')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'activity' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Activity History</button>
          <button onClick={() => setActiveTab('danger')} className={`flex-1 py-3 text-sm font-bold ${activeTab === 'danger' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500'}`}>Danger Zone</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          {activeTab === 'info' && (
            <form onSubmit={handleUpdateInfo} className="space-y-4">
              {msg && <div className="p-3 bg-green-100 text-green-800 rounded-lg text-sm font-bold">{msg}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input type="text" className="w-full border rounded-lg px-3 py-2" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input type="text" className="w-full border rounded-lg px-3 py-2" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" className="w-full border rounded-lg px-3 py-2" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">System Role</label>
                  <select className="w-full border rounded-lg px-3 py-2" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                    <option value="student">Student</option>
                    <option value="administrator">Administrator</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Type</label>
                <select className="w-full border rounded-lg px-3 py-2" value={form.accountType} onChange={e => setForm({...form, accountType: e.target.value})}>
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div className="pt-4">
                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-6">
              {!activity ? <p className="text-gray-500">Loading activity...</p> : (
                <>
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 border-b pb-1">Recent Swap Requests</h4>
                    {activity.swaps.length === 0 ? <p className="text-sm text-gray-500">No swaps found.</p> : (
                      <ul className="space-y-2 text-sm">
                        {activity.swaps.map(s => <li key={s.requestId} className="bg-white p-2 rounded shadow-sm border">Tool: <strong>{s.title}</strong> - Status: {s.requestStatus}</li>)}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 border-b pb-1">Points Transactions</h4>
                    {activity.points.length === 0 ? <p className="text-sm text-gray-500">No transactions.</p> : (
                      <ul className="space-y-2 text-sm">
                        {activity.points.map(p => <li key={p.transactionId} className="bg-white p-2 rounded shadow-sm border flex justify-between"><span>{p.transactionType}: {p.transactionNote}</span> <strong className={p.pointsAmount >= 0 ? 'text-green-600' : 'text-red-600'}>{p.pointsAmount > 0 ? '+' : ''}{p.pointsAmount}</strong></li>)}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2 border-b pb-1">Complaints Involved In</h4>
                    {activity.complaints.length === 0 ? <p className="text-sm text-gray-500">No complaints.</p> : (
                      <ul className="space-y-2 text-sm">
                        {activity.complaints.map(c => <li key={c.complaintId} className="bg-white p-2 rounded shadow-sm border">Type: {c.complaintType} - Status: {c.status}</li>)}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                <h4 className="font-bold text-red-800 mb-1">Reset Password</h4>
                <p className="text-sm text-red-600 mb-3">Generates a new temporary password for the user and resets their current one.</p>
                <button onClick={handleResetPassword} className="bg-red-100 hover:bg-red-200 text-red-800 font-bold py-2 px-4 rounded-lg text-sm border border-red-300">Force Reset Password</button>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
                <h4 className="font-bold text-yellow-800 mb-1">Wallet Management</h4>
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-sm text-yellow-700 mb-1">Freeze or unfreeze wallet. A frozen wallet cannot withdraw or make purchases.</p>
                    <button onClick={async () => {
                      try {
                        const confirm = window.confirm(`Toggle wallet freeze for ${user.email}?`);
                        if (!confirm) return;
                        // For toggling, we'd need to know current state, but let's just prompt to freeze or unfreeze
                        const isFrozen = window.confirm('Press OK to FREEZE, Cancel to UNFREEZE');
                        await api.adminFreezeWallet(user.userId, isFrozen);
                        alert(`Wallet is now ${isFrozen ? 'FROZEN' : 'ACTIVE'}.`);
                      } catch (err) { alert(err.message); }
                    }} className="bg-yellow-200 hover:bg-yellow-300 text-yellow-800 font-bold py-2 px-4 rounded-lg text-sm border border-yellow-400">Toggle Freeze Status</button>
                  </div>
                  <div className="pt-2 border-t border-yellow-200">
                    <p className="text-sm text-yellow-700 mb-1">Manually adjust cash balance.</p>
                    <button onClick={async () => {
                      try {
                        const bal = window.prompt(`Enter new total cash balance in EGP for ${user.email}:`);
                        if (!bal) return;
                        await api.adminSetWalletBalance(user.userId, parseFloat(bal));
                        alert(`Wallet balance updated to ${bal} EGP.`);
                      } catch (err) { alert(err.message); }
                    }} className="bg-yellow-200 hover:bg-yellow-300 text-yellow-800 font-bold py-2 px-4 rounded-lg text-sm border border-yellow-400">Set Cash Balance</button>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
                <h4 className="font-bold text-red-800 mb-1">Delete Account</h4>
                <p className="text-sm text-red-600 mb-3">Permanently deletes the user account and all associated data. This action is irreversible.</p>
                <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg text-sm">Permanently Delete User</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
