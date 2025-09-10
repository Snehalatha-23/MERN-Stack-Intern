import axios from 'axios';
import store from '../redux/store';
import { forceLogout } from '../redux/slices/authSlice';
import toast from 'react-hot-toast';

/**
 * API service configuration using Axios
 * Handles authentication, request/response interceptors, and error handling
 */

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timestamp for cache busting
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now(),
      };
    }
    
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, {
        data: config.data,
        params: config.params,
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle common responses and errors
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data,
      });
    }
    
    return response;
  },
  (error) => {
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    }
    
    // Handle different error scenarios
    if (error.response) {
      const { status, data } = error.response;
      
      // Handle 401 Unauthorized errors
      if (status === 401) {
        const token = localStorage.getItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token');
        
        // Only force logout if user was previously authenticated
        if (token) {
          console.log('🔒 Unauthorized access - forcing logout');
          store.dispatch(forceLogout());
          
          // Redirect to login page
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        }
      }
      
      // Handle 403 Forbidden errors
      else if (status === 403) {
        toast.error('Access denied. You don\'t have permission to perform this action.');
      }
      
      // Handle 404 Not Found errors
      else if (status === 404) {
        toast.error('Requested resource not found.');
      }
      
      // Handle 429 Too Many Requests
      else if (status === 429) {
        toast.error('Too many requests. Please try again later.');
      }
      
      // Handle 500 Internal Server Error
      else if (status >= 500) {
        toast.error('Server error. Please try again later.');
      }
      
      // Handle validation errors (400)
      else if (status === 400 && data.errors) {
        const errorMessage = data.errors.map(err => err.msg || err.message).join(', ');
        toast.error(errorMessage);
      }
    } 
    // Handle network errors
    else if (error.request) {
      console.error('Network error:', error.request);
      toast.error('Network error. Please check your internet connection.');
    } 
    // Handle other errors
    else {
      console.error('Request setup error:', error.message);
      toast.error('Something went wrong. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

/**
 * API utility functions for common operations
 */

// Helper function to handle file uploads
export const uploadFile = async (file, onProgress = null) => {
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentage = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentage);
        }
      },
    });
    
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Helper function to download files
export const downloadFile = async (url, filename) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    });
    
    // Create blob link to download
    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = filename;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    window.URL.revokeObjectURL(link.href);
    
    return true;
  } catch (error) {
    console.error('Download error:', error);
    toast.error('Failed to download file');
    throw error;
  }
};

// Helper function to check API health
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    return null;
  }
};

// Helper function to set auth token
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token');
  }
};

// Helper function to clear auth token
export const clearAuthToken = () => {
  delete api.defaults.headers.common['Authorization'];
  localStorage.removeItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token');
  localStorage.removeItem('user_info');
};

// Initialize auth token on app start
const initializeAuth = () => {
  const token = localStorage.getItem(process.env.REACT_APP_TOKEN_KEY || 'mern_intern_token');
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

// Call initialization
initializeAuth();

export default api;