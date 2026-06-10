const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getToken() {
  return localStorage.getItem('st_jwt') || '';
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (headers['Content-Type'] === null) delete headers['Content-Type'];
  
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  return res;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  register: (data) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  sendRegistrationOtp: (email) =>
    request('/api/auth/send-registration-otp', { method: 'POST', body: JSON.stringify({ email }) }),

  forgotPassword: (email) =>
    request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    
  verifyResetToken: (token) =>
    request(`/api/auth/verify-token?token=${token}`),
    
  resetPassword: (token, newPassword) =>
    request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, newPassword }) }),

  // Users
  getMe: () => request('/api/users/me'),
  getUserById: (id) => request(`/api/users/${id}`),
  updateMe: (data) => request('/api/users/me', { method: 'PUT', body: JSON.stringify(data) }),
  updateLocation: (lat, lng) => request('/api/users/me/location', { method: 'PUT', body: JSON.stringify({ locationLat: lat, locationLng: lng }) }),
  changePassword: (data) => request('/api/users/me/password', { method: 'PUT', body: JSON.stringify(data) }),
  deactivateUser: (id) => request(`/api/users/${id}`, { method: 'DELETE' }),
  uploadIdVerification: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/users/me/verify-id', {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': null }
    });
  },
  getPendingVerifications: () => request('/api/admin/verifications'),
  verifyUserStatus: (id, action, reason) => {
    if (action === 'approve') return request(`/api/admin/verifications/${id}/approve`, { method: 'PUT' });
    return request(`/api/admin/verifications/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) });
  },
  getAnalyticsDashboard: () => request('/api/admin/analytics/dashboard'),

  // Admin
  getAdminDashboard: () => request('/api/admin/analytics/dashboard'),
  adminGetUsers: () => request('/api/admin/users'),
  adminCreateUser: (data) => request('/api/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  adminEditUser: (id, data) => request(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminToggleVerifyUser: (id, isVerified) => request(`/api/admin/users/${id}/verify`, { method: 'PUT', body: JSON.stringify({ isVerified }) }),
  adminDeleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  adminResetPasswordUser: (id, newPassword) => request(`/api/admin/users/${id}/reset-password`, { method: 'PUT', body: JSON.stringify({ newPassword }) }),
  adminGetUserActivity: (id) => request(`/api/admin/users/${id}/activity`),
  adminUpdateSubscription: (id, accountType) => request(`/api/admin/users/${id}/subscription`, { method: 'PUT', body: JSON.stringify({ accountType }) }),
  adminGetDashboardStats: () => request('/api/admin/dashboard/stats'),
  adminGetDashboardActivity: () => request('/api/admin/dashboard/activity'),
  adminUpdateUserStatus: (id, isActive) => request(`/api/admin/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ isActive }) }),
  adminToggleTrustedSeller: (id, isActive) => request(`/api/admin/users/${id}/trusted`, { method: 'PUT', body: JSON.stringify({ isActive }) }),
  adminAdjustPoints: (id, amount, reason) => request(`/api/admin/users/${id}/points`, { method: 'PUT', body: JSON.stringify({ amount, reason }) }),
  adminGetTools: (status) => request(status ? `/api/admin/tools?status=${status}` : '/api/admin/tools'),
  adminEditTool: (id, data) => request(`/api/admin/tools/${id}/edit`, { method: 'PUT', body: JSON.stringify(data) }),
  adminOverrideToolStatus: (id, status) => request(`/api/admin/tools/${id}/override-status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminFeatureTool: (id, isFeatured, days) => request(`/api/admin/tools/${id}/feature`, { method: 'PUT', body: JSON.stringify({ isFeatured, days }) }),
  adminGetSwaps: () => request('/api/admin/swaps'),
  adminForceCompleteSwap: (id) => request(`/api/admin/swaps/${id}/force-complete`, { method: 'PUT' }),
  adminForceCancelSwap: (id, reason) => request(`/api/admin/swaps/${id}/force-cancel`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminGetDisputes: () => request('/api/disputes/admin'),
  adminResolveDispute: (id, action, notes, compensation) => request(`/api/disputes/${id}/resolve`, { method: 'PUT', body: JSON.stringify({ action, resolutionNotes: notes, compensationAmount: compensation }) }),
  adminTriggerConfirmSwap: (id, party) => request(`/api/admin/swaps/${id}/trigger-confirm`, { method: 'PUT', body: JSON.stringify({ party }) }),
  adminApproveTool: (id) => request(`/api/admin/tools/${id}/approve`, { method: 'PUT' }),
  adminRejectTool: (id, reason) => request(`/api/admin/tools/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminSuspendTool: (id, reason) => request(`/api/admin/tools/${id}/suspend`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminReinstateTool: (id) => request(`/api/admin/tools/${id}/reinstate`, { method: 'PUT' }),
  adminRemoveTool: (id) => request(`/api/admin/tools/${id}`, { method: 'DELETE' }),
  adminResolveDispute: (id, action, notes, compPoints, penUserId, penPoints) => 
    request(`/api/admin/disputes/${id}/resolve`, { 
      method: 'PUT', 
      body: JSON.stringify({ action, notes, compensationPoints: compPoints, penaltyUserId: penUserId, penaltyPoints: penPoints }) 
    }),
  adminGetSettings: () => request('/api/admin/settings'),
  adminUpdateSettings: (settings) => request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) }),
  adminGetLogs: () => request('/api/admin/logs'),
  adminBroadcast: (message, universityId = null) => request('/api/admin/broadcast', { method: 'POST', body: JSON.stringify({ message, universityId }) }),

  // Tools
  getTools: (filters = {}) => {
    const qs = new URLSearchParams();
    if (filters.pageSize) qs.append('pageSize', filters.pageSize);
    if (filters.categoryId) qs.append('categoryId', filters.categoryId);
    if (filters.status) qs.append('status', filters.status);
    if (filters.condition) qs.append('condition', filters.condition);
    if (filters.universityId) qs.append('universityId', filters.universityId);
    if (filters.locationText) qs.append('locationText', filters.locationText);
    if (filters.lat) qs.append('lat', filters.lat);
    if (filters.lng) qs.append('lng', filters.lng);
    if (filters.radiusKm) qs.append('radiusKm', filters.radiusKm);
    
    return request(`/api/tools?${qs.toString()}`);
  },
  getSmartRecommendations: () => request('/api/matching/smart-picks'),
  getMatchScore: (toolId) => request(`/api/matching/score?toolId=${toolId}`),
  getBatchMatchScores: (toolIds) => request(`/api/matching/scores?toolIds=${toolIds.join(',')}`),
  trackSponsoredClick: (toolId) => request(`/api/tools/sponsor/click/${toolId}`, { method: 'POST' }),
  getToolById: (id) => request(`/api/tools/${id}`),
  getAlternatives: (id) => request(`/api/tools/${id}/alternatives`),
  getMyTools: () => request('/api/tools/my'),
  getToolsByUser: (userId) => request(`/api/tools/user/${userId}`),
  createTool: (data) => request('/api/tools', { method: 'POST', body: JSON.stringify(data) }),
  updateTool: (id, data) => request(`/api/tools/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTool: (id) => request(`/api/tools/${id}`, { method: 'DELETE' }),
  approveTool: (id) => request(`/api/tools/${id}/approve`, { method: 'PUT' }),

  // Tool Requests (I Need Board)
  getToolRequests: () => request('/api/tool-requests'),
  createToolRequest: (data) => request('/api/tool-requests', { method: 'POST', body: JSON.stringify(data) }),
  fulfillToolRequest: (id, toolId) => request(`/api/tool-requests/${id}/fulfill`, { method: 'PUT', body: JSON.stringify({ toolId }) }),

  // Disputes
  reportDispute: (id, reason, evidenceImageUrl) => 
    request('/api/disputes', { method: 'POST', body: JSON.stringify({ RequestId: id, Reason: reason, EvidenceImageUrl: evidenceImageUrl }) }),
  getAdminDisputes: () => request('/api/disputes/admin'),
  resolveDispute: (id, resolution) =>
    request(`/api/disputes/${id}/resolve`, { method: 'PUT', body: JSON.stringify({ Action: resolution, ResolutionNotes: 'Resolved by Admin', CompensationAmount: 0 }) }),

  generateAiDescription: (title, condition) => request('/api/tools/ai/generate-description', { method: 'POST', body: JSON.stringify({ title, condition }) }),
  estimateAiPrice: (categoryId, condition) => request('/api/tools/ai/estimate-price', { method: 'POST', body: JSON.stringify({ categoryId: parseInt(categoryId, 10), condition }) }),

  // Search
  searchTools: (keyword, page = 1, pageSize = 12) =>
    request(`/api/search/tools?keyword=${encodeURIComponent(keyword)}&page=${page}&pageSize=${pageSize}`),

  // Points
  getBalance: () => request('/api/points/balance'),
  getHistory: () => request('/api/points/history'),
  getUserTransactions: () => request('/api/users/me/transactions'),
  convertPointsToCash: (points) => request('/api/users/me/convert-points', { method: 'POST', body: JSON.stringify({ points }) }),

  // Notifications
  getNotifications: (unreadOnly = false) =>
    request(`/api/notifications?unreadOnly=${unreadOnly}`),
  markAllRead: () => request('/api/notifications/read-all', { method: 'PUT' }),
  markRead: (id) => request(`/api/notifications/${id}/read`, { method: 'PUT' }),

  // Featured
  getFeatured: () => request('/api/featured'),
  getMyFeatured: () => request('/api/featured/my'),
  createFeatured: (data) => request('/api/featured', { method: 'POST', body: JSON.stringify(data) }),
  deleteFeatured: (id) => request(`/api/featured/${id}`, { method: 'DELETE' }),

  // Universities
  getUniversities: () => request('/api/universities'),

  // Help & Support
  getHelpArticles: () => request('/api/help/articles'),

  // Subscriptions
  getActiveSubscription: () => request('/api/subscriptions/active'),
  getSubscriptionHistory: () => request('/api/subscriptions/history'),
  subscribe: (data) => request('/api/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
  cancelSubscription: (id) => request(`/api/subscriptions/${id}/cancel`, { method: 'PUT' }),

  // Swap Requests
  getIncoming: () => request('/api/swap-requests/incoming'),
  getOutgoing: () => request('/api/swap-requests/outgoing'),
  getSwapRequestById: (id) => request(`/api/swap-requests/${id}`),
  sendSwapRequest: (data) =>
    request('/api/swap-requests', { method: 'POST', body: JSON.stringify(data) }),
  respondSwap: (id, action) =>
    request(`/api/swap-requests/${id}/respond`, { method: 'PUT', body: JSON.stringify({ action }) }),
  cancelSwapRequest: (id) => request(`/api/swap-requests/${id}/cancel`, { method: 'PUT' }),
  confirmSwapReceipt: (id) => request(`/api/swap-requests/${id}/confirm`, { method: 'PUT' }),

  // Payments (Stripe)
  createPaymentIntent: (swapRequestId) => request('/api/payments/create-intent', { method: 'POST', body: JSON.stringify({ swapRequestId }) }),
  confirmPayment: (paymentId) => request('/api/payments/confirm', { method: 'POST', body: JSON.stringify({ paymentId }) }),
  payCashInPerson: (swapRequestId) => request('/api/payments/cash-in-person', { method: 'POST', body: JSON.stringify({ swapRequestId }) }),
  getPaymentHistory: () => request('/api/payments/history'),
  createPremiumSubscription: () => request('/api/payments/subscriptions/create', { method: 'POST' }),
  createPremiumWithPoints: () => request('/api/payments/subscriptions/points', { method: 'POST' }),
  cancelPremiumSubscription: () => request('/api/payments/subscriptions/cancel', { method: 'DELETE' }),
  createConnectAccount: () => request('/api/payments/connect-onboard', { method: 'POST' }),

  // Wallet
  getWalletDashboard: () => request('/api/wallet'),
  requestWithdrawal: (data) => request('/api/wallet/withdraw', { method: 'POST', body: JSON.stringify(data) }),
  adminGetWithdrawals: () => request('/api/admin/withdrawals'),
  adminProcessWithdrawal: (id) => request(`/api/admin/withdrawals/${id}/process`, { method: 'PUT' }),
  adminRejectWithdrawal: (id, reason) => request(`/api/admin/withdrawals/${id}/reject`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminGetPaymentsTransactions: () => request('/api/admin/payments/transactions'),
  adminRefundPayment: (id, reason) => request(`/api/admin/payments/${id}/refund`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminFreezeWallet: (id, isFrozen) => request(`/api/admin/users/${id}/freeze-wallet`, { method: 'PUT', body: JSON.stringify({ isFrozen }) }),
  adminSetWalletBalance: (id, newBalance) => request(`/api/admin/users/${id}/wallet-balance`, { method: 'PUT', body: JSON.stringify({ newBalance }) }),

  adminGetPointsTransactions: () => request('/api/admin/points/transactions'),

  adminGetReservations: () => request('/api/admin/reservations'),
  adminCancelReservation: (id, reason) => request(`/api/admin/reservations/${id}/cancel`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  adminExtendReservation: (id, days) => request(`/api/admin/reservations/${id}/extend`, { method: 'PUT', body: JSON.stringify({ days }) }),
  adminExpireReservation: (id) => request(`/api/admin/reservations/${id}/expire`, { method: 'PUT' }),

  adminGetNotifications: () => request('/api/admin/notifications'),
  adminBroadcastNotification: (msg, userId) => request('/api/admin/notifications/broadcast', { method: 'POST', body: JSON.stringify({ message: msg, userId }) }),
  adminDeleteNotification: (id) => request(`/api/admin/notifications/${id}`, { method: 'DELETE' }),

  getAdminDashboard: () => request('/api/admin/analytics/dashboard'),

  adminGetSponsoredListings: () => request('/api/admin/featured'),
  adminDeleteSponsoredListing: (id) => request(`/api/admin/featured/${id}`, { method: 'DELETE' }),

  adminGetRequestBoard: () => request('/api/admin/request-board'),
  adminPinRequestPost: (id, isPinned) => request(`/api/admin/request-board/${id}/pin`, { method: 'PUT', body: JSON.stringify({ isPinned }) }),
  adminDeleteRequestPost: (id) => request(`/api/admin/request-board/${id}`, { method: 'DELETE' }),

  // Reservations
  getDashboardReservations: () => request('/api/reservations/dashboard'),
  createReservation: (data) => request('/api/reservations', { method: 'POST', body: JSON.stringify(data) }),
  respondToReservation: (data) => request('/api/reservations/respond', { method: 'POST', body: JSON.stringify(data) }),
  cancelReservation: (id) => request(`/api/reservations/${id}/cancel`, { method: 'POST' }),

  // Messages
  getMessagesByRequestId: (requestId) => request(`/api/messages/request/${requestId}`),
  sendMessage: (data) => request('/api/messages', { method: 'POST', body: JSON.stringify(data) }),
  markMessagesRead: (requestId) => request(`/api/messages/request/${requestId}/read`, { method: 'PUT' }),

  // Reviews
  getReviewsByUser: (userId) => request(`/api/reviews/user/${userId}`),
  createReview: (data) => request('/api/reviews', { method: 'POST', body: JSON.stringify(data) }),

  // Disputes
  reportIssue: (requestId, reason, evidenceImageUrl) => request('/api/disputes', { method: 'POST', body: JSON.stringify({ requestId, reason, evidenceImageUrl }) }),
  getPendingDisputes: () => request('/api/disputes/admin'),
  resolveDispute: (id, resolutionNotes) => request(`/api/disputes/${id}/resolve`, { method: 'PUT', body: JSON.stringify({ resolutionNotes }) }),

  // Uploads
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/upload', {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': null } // Signal to the request helper to omit Content-Type
    });
  }
};
