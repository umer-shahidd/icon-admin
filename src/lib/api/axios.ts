import axios from 'axios';

// Production API base URL - hardcoded to ensure it always works
const PRODUCTION_API_BASE_URL = 'https://panel.iconapp.co/api';

// Get the base URL - always defaults to production URL if env var is not set
const getBaseURL = () => {
  try {
    const envURL = import.meta.env.VITE_API_BASE_URL;
    
    // Only use env URL if it's a valid non-empty string
    if (envURL && typeof envURL === 'string' && envURL.trim().length > 0) {
      // Remove trailing slash if present
      let cleanURL = envURL.endsWith('/') ? envURL.slice(0, -1) : envURL.trim();
      
      // Remove any version number from the URL (v1, v2, etc.)
      cleanURL = cleanURL.replace(/\/v\d+$/, '');
      
      return cleanURL;
    }
  } catch (error) {
    // If anything goes wrong reading env var, fallback to production
    console.warn('Error reading VITE_API_BASE_URL, using production URL:', error);
  }
  
  // Always return production API URL as fallback
  return PRODUCTION_API_BASE_URL;
};

// Ensure baseURL is always set - never undefined or empty
const getValidatedBaseURL = (): string => {
  let baseURL = getBaseURL() || PRODUCTION_API_BASE_URL;
  
  // Final validation - ensure baseURL is a valid URL string
  if (!baseURL || typeof baseURL !== 'string' || baseURL.trim().length === 0) {
    console.error('Invalid baseURL, using production API URL');
    baseURL = PRODUCTION_API_BASE_URL;
  }
  
  return baseURL;
};

// Base URL for all endpoints
const baseURL = getValidatedBaseURL();

// Log base URL for debugging
if (typeof window !== 'undefined') {
  console.log('API Base URL configured:', baseURL);
}

// Base API Client - used for all endpoints
const apiClient = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token to requests for base API client
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log the full URL for debugging (always log to help diagnose issues)
    if (typeof window !== 'undefined') {
      const fullURL = config.baseURL 
        ? `${config.baseURL}${config.url}` 
        : config.url || 'unknown';
      console.log('API Request:', config.method?.toUpperCase(), fullURL);
    }
    
    // Validate that baseURL is set correctly
    if (!config.baseURL || config.baseURL.trim().length === 0) {
      console.error('WARNING: baseURL is empty! Using production URL.');
      config.baseURL = PRODUCTION_API_BASE_URL;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


// Response interceptor to handle errors for base API client
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);


// Export API client
export default apiClient;

