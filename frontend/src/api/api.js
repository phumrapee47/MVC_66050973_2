import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Citizens API
export const citizensAPI = {
  getAll: () => api.get('/citizens'),
  getWithStatus: () => api.get('/citizens/status'),
  getByType: (type) => api.get(`/citizens/type/${type}`),
  getById: (id) => api.get(`/citizens/${id}`),
  register: (data) => api.post('/citizens/register', data)
};

// Shelters API
export const sheltersAPI = {
  getAll: () => api.get('/shelters'),
  getById: (id) => api.get(`/shelters/${id}`),
  getOccupancy: (id) => api.get(`/shelters/${id}/occupancy`),
  add: (data) => api.post('/shelters/add', data)
};

// Assignments API
export const assignmentsAPI = {
  getAll: () => api.get('/assignments'),
  getReport: () => api.get('/assignments/report'),
  getUnassigned: () => api.get('/assignments/unassigned'),
  getAssigned: () => api.get('/assignments/assigned'),
  assign: (data) => api.post('/assignments/assign', data)
};

export default api;
