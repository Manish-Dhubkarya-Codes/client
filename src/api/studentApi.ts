import axios from 'axios';
import { EncryptedPayload } from '../utils/crypto';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Auth ─────────────────────────────────────────────────────────────────────

// emailHash and passwordHash are already SHA-256 hashed by the caller
export const loginApi = async (emailHash: string, passwordHash: string) => {
  const response = await api.post('/login', { emailHash, passwordHash });
  return response.data;
};

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export const registerStudentApi = async (payload: EncryptedPayload) => {
  const response = await api.post('/register', payload);
  return response.data;
};

export const getAllStudentsApi = async () => {
  const response = await api.get('/students');
  return response.data;
};

export const updateStudentApi = async (id: string, payload: EncryptedPayload) => {
  const response = await api.put(`/student/${id}`, payload);
  return response.data;
};

export const deleteStudentApi = async (id: string) => {
  const response = await api.delete(`/student/${id}`);
  return response.data;
};
