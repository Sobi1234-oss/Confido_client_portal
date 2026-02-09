import axios from 'axios';
import { getOAuthToken } from './authConfig';

const publicAxios = axios.create({
  baseURL: 'https://erp.fusionlogics.com/ords/p2/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  }
});

publicAxios.interceptors.request.use(
  async (config) => {
    try {
      const token = await getOAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Could not fetch OAuth token for Public Config', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const fetchTenantConfig = async (tenantId) => {
  try {
    const res = await publicAxios.get('/v1/erp_master/tenant_app_configurations', {
      params: { TENANT_ID: tenantId }
    });
    
    // As seen in your Postman screenshot, the data is inside "items"
    const config = res.data?.items?.[0] || null;
    console.log("Fetched Config from API:", config); 
    return config;
  } catch (error) {
    console.error("Config Fetch Error:", error.response?.status || error.message);
    return null;
  }
};