const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

function getAuthHeader() {
  const token = localStorage.getItem('threadswap_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  login: credentials => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: userData => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getProfile: () => request('/auth/profile'),
  updateProfile: data => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Listings
  getListings: params => {
    const query = new URLSearchParams(params).toString();
    return request(`/listings${query ? `?${query}` : ''}`);
  },
  getListingDetails: id => request(`/listings/${id}`),
  createListing: data => request('/listings', { method: 'POST', body: JSON.stringify(data) }),
  updateListing: (id, data) => request(`/listings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteListing: id => request(`/listings/${id}`, { method: 'DELETE' }),

  // Swaps
  createSwap: data => request('/swaps', { method: 'POST', body: JSON.stringify(data) }),
  getMySwaps: () => request('/swaps/my-swaps'),
  getSwapDetails: id => request(`/swaps/${id}`),
  updateSwapStatus: (id, statusData) => request(`/swaps/${id}/status`, { method: 'PUT', body: JSON.stringify(statusData) }),
  confirmAgreement: id => request(`/swaps/${id}/confirm`, { method: 'PUT' }),
  updateCourierTracking: (id, data) => request(`/swaps/${id}/courier`, { method: 'PUT', body: JSON.stringify(data) }),

  // Chat
  getMessages: swapId => request(`/chat/${swapId}`),
  sendMessage: (swapId, data) => request(`/chat/${swapId}`, { method: 'POST', body: JSON.stringify(data) }),

  // Value Calculator
  estimateValue: data => request('/calculator/estimate', { method: 'POST', body: JSON.stringify(data) }),
  compareItems: data => request('/calculator/compare', { method: 'POST', body: JSON.stringify(data) }),
  getFairMatches: params => {
    const query = new URLSearchParams(params).toString();
    return request(`/calculator/fair-matches${query ? `?${query}` : ''}`);
  },

  // Admin
  getAdminKPIs: () => request('/admin/kpis'),
  getAdminUsers: () => request('/admin/users'),
  toggleUserSuspension: userId => request(`/admin/users/${userId}/suspend`, { method: 'PUT' }),
  getAdminDisputes: () => request('/admin/disputes'),
  resolveDispute: (disputeId, data) => request(`/admin/disputes/${disputeId}/resolve`, { method: 'PUT', body: JSON.stringify(data) }),
  flagListing: (listingId, data) => request(`/admin/listings/${listingId}/flag`, { method: 'PUT', body: JSON.stringify(data) }),
  createDispute: data => request('/admin/disputes', { method: 'POST', body: JSON.stringify(data) })
};
