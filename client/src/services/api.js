import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any axios error into { message, fields } so forms can show server validation.
export function parseError(err) {
  const data = err.response?.data;
  const fields = {};
  (data?.details || []).forEach((d) => {
    if (!fields[d.field]) fields[d.field] = d.message;
  });
  return { message: data?.message || err.message || 'Something went wrong', fields };
}

export const authApi = {
  register: (body) => api.post('/auth/register', body).then((r) => r.data),
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const issueApi = {
  list: (params) => api.get('/issues', { params }).then((r) => r.data),
  get: (id) => api.get(`/issues/${id}`).then((r) => r.data.data),
  create: (body) => api.post('/issues', body).then((r) => r.data.data),
  update: (id, body) => api.put(`/issues/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/issues/${id}`).then((r) => r.data),
  upvote: (id) => api.post(`/issues/${id}/upvote`).then((r) => r.data.data),
  stats: () => api.get('/issues/stats').then((r) => r.data.data),
};

export const alertApi = {
  list: (params) => api.get('/alerts', { params }).then((r) => r.data.data),
  create: (body) => api.post('/alerts', body).then((r) => r.data.data),
  update: (id, body) => api.put(`/alerts/${id}`, body).then((r) => r.data.data),
  remove: (id) => api.delete(`/alerts/${id}`).then((r) => r.data),
};

export default api;
