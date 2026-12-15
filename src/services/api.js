const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('skillswap_jwt');
  const demoUser = localStorage.getItem('skillswap_demo_user') || 'aman';

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : { 'x-demo-user': demoUser }),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  auth: {
    register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
    updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
    demoMembers: () => request('/auth/demo-members'),
  },
  skills: {
    list: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/skills${qs ? `?${qs}` : ''}`);
    },
    create: (payload) => request('/skills', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request(`/skills/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/skills/${id}`, { method: 'DELETE' }),
  },
  wallet: {
    summary: () => request('/wallet'),
  },
  bookings: {
    slots: (skillId) => request(`/bookings/slots/${skillId}`),
    create: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
    cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
    complete: (id) => request(`/bookings/${id}/complete`, { method: 'POST' }),
    learnerSessions: () => request('/bookings/learner'),
    mentorSessions: () => request('/bookings/mentor'),
  },
  reviews: {
    submit: (payload) => request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
    list: (skillId) => request(`/reviews/${skillId}`),
  },
  notifications: {
    list: () => request('/notifications'),
    markRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  },
};
