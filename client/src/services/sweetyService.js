import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data.user;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data.data.user;
  },
  async logout() {
    await api.post('/auth/logout');
  },
  async getCurrentUser() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
};

export const readingService = {
  async list(params = {}) {
    const { data } = await api.get('/readings', { params });
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/readings/${id}`);
    return data.data.reading;
  },
  async create(payload) {
    const { data } = await api.post('/readings', payload);
    return data.data.reading;
  },
  async update(id, payload) {
    const { data } = await api.put(`/readings/${id}`, payload);
    return data.data.reading;
  },
  async remove(id) {
    const { data } = await api.delete(`/readings/${id}`);
    return data.data;
  },
};

export const reportService = {
  async getDaily(date) {
    const { data } = await api.get('/reports/daily', { params: date ? { date } : {} });
    return data.data;
  },
  async getMonthToDate(date) {
    const { data } = await api.get('/reports/month-to-date', { params: date ? { date } : {} });
    return data.data;
  },
  async getMonthly(date) {
    const { data } = await api.get('/reports/monthly', { params: date ? { date } : {} });
    return data.data;
  },
  async getTrend(date) {
    const { data } = await api.get('/reports/trend', { params: date ? { date } : {} });
    return data.data;
  },
};
