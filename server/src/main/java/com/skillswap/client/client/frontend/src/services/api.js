import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear local storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const login = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    console.log('API login response:', response);
    return response.data;
  } catch (error) {
    console.error('API login error:', error);
    throw error;
  }
};

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

// Doubt APIs
export const getAllDoubts = async (status = '', course = '') => {
  const params = {};
  if (status) params.status = status;
  if (course) params.course = course;
  
  const response = await api.get('/doubts', { params });
  return response.data;
};

export const getDoubtById = async (id) => {
  const response = await api.get(`/doubts/${id}`);
  return response.data;
};

export const getRecommendedDoubts = async (userId) => {
  const response = await api.get(`/doubts/recommended`, { params: { userId } });
  return response.data;
};

export const createDoubt = async (doubtData, userId) => {
  const response = await api.post(`/doubts`, doubtData, { params: { userId } });
  return response.data;
};

export const upvoteDoubt = async (id) => {
  const response = await api.put(`/doubts/${id}/upvote`);
  return response.data;
};

export const updateDoubtStatus = async (id, status) => {
  const response = await api.put(`/doubts/${id}/status?status=${status}`);
  return response.data;
};

export const deleteDoubt = async (id) => {
  const response = await api.delete(`/doubts/${id}`);
  return response.data;
};

// Answer APIs
export const getAnswers = async (doubtId) => {
  const response = await api.get('/answers', { params: { doubtId } });
  return response.data;
};

export const createAnswer = async (answerData, userId) => {
  const response = await api.post('/answers', answerData, { params: { userId } });
  return response.data;
};

export const uploadAnswerVideo = async ({ doubtId, userId, body, file }) => {
  const form = new FormData();
  form.append('doubtId', doubtId);
  form.append('userId', userId);
  if (body) form.append('body', body);
  form.append('file', file);
  const response = await api.post('/answers/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const upvoteAnswer = async (id) => {
  const response = await api.put(`/answers/${id}/upvote`);
  return response.data;
};

export const updateAnswer = async (id, answerData) => {
  const response = await api.put(`/answers/${id}`, answerData);
  return response.data;
};

export const deleteAnswer = async (id) => {
  const response = await api.delete(`/answers/${id}`);
  return response.data;
};

export default api;
