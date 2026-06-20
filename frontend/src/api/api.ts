const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

import axios from 'axios';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to dynamically inject the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to format error payloads
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || 'Something went wrong. Please try again.';
    const errors = error.response?.data?.errors || [];
    
    // Create standard error object
    const formattedError = new Error(message) as any;
    formattedError.status = error.response?.status;
    formattedError.errors = errors;
    
    return Promise.reject(formattedError);
  }
);

export default api;
export { API_URL };
