import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8080';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: d => api.post('/api/auth/register', d),
  login:    d => api.post('/api/auth/login', d),
  me:       ()  => api.get('/api/auth/me'),
};

export const productAPI = {
  getAll:  p => api.get('/api/products', { params: p }),
  getById: id => api.get(`/api/products/${id}`),
  create:  d => api.post('/api/products', d),
  update:  (id, d) => api.put(`/api/products/${id}`, d),
  delete:  id => api.delete(`/api/products/${id}`),
};

export const cartAPI = {
  get:    ()   => api.get('/api/cart'),
  add:    d    => api.post('/api/cart/add', d),
  update: (id, d) => api.put(`/api/cart/${id}`, d),
  remove: id   => api.delete(`/api/cart/${id}`),
  clear:  ()   => api.delete('/api/cart'),
};

export const orderAPI = {
  create:    d  => api.post('/api/orders', d),
  getAll:    () => api.get('/api/orders'),
  getById:   id => api.get(`/api/orders/${id}`),
};

export default api;
