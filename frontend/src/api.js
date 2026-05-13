import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const api = axios.create({ baseURL: API_URL });

export const getStudents = (params) =>
  api.get('/students', { params }).then((r) => r.data);
export const getStudent = (id) => api.get(`/students/${id}`).then((r) => r.data);
export const createStudent = (data) => api.post('/students', data).then((r) => r.data);
export const updateStudent = (id, data) =>
  api.put(`/students/${id}`, data).then((r) => r.data);
export const deleteStudent = (id) =>
  api.delete(`/students/${id}`).then((r) => r.data);

export default api;
