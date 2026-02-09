import axios from 'axios';
import { getOAuthToken } from './authConfig';

const axiosInstance = axios.create({
  baseURL: 'https://erp.fusionlogics.com/ords/p2/api/v1/confido_client_portal',
  timeout: 15000,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});


axiosInstance.interceptors.request.use(
  async (config) => {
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