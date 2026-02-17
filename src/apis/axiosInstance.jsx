import axios from 'axios';
import { getOAuthToken } from './authConfig';

// 1. Initialize with an empty or placeholder baseURL
const axiosInstance = axios.create({
  baseURL: '', 
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

/**
 * PRODUCTION HELPER:
 * Call this function immediately after fetching your Mobile App Config API.
 */
export const setDynamicBaseUrl = (url) => {
  if (url) {
    
    axiosInstance.defaults.baseURL = url;
    console.log(`🚀 Axios Base URL dynamically set to: ${url}`);
  }
};

// Request Interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    // If baseURL is still empty, we can prevent the request or log a warning
    if (!config.baseURL) {
      console.warn('⚠️ API request made before Base URL was initialized.');
    }

    try {
      const token = await getOAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Could not fetch OAuth token for request', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Unauthorized! Potential expired token.');
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;