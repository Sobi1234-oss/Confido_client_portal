import axios from 'axios';

const CLIENT_ID = '2G940n29cPbNnkx4nqT0tw..';
const CLIENT_SECRET = 'WUyz9_wQ6OU-jFPhPSZltg..';
const TOKEN_URL = 'https://erp.fusionlogics.com/ords/p2/api/oauth/token';

let accessToken = null;
let tokenExpiry = null;
let tokenPromise = null; 

export const getOAuthToken = async () => {

  if (accessToken && Date.now() < (tokenExpiry - 30000)) {
    return accessToken;
  }


  if (tokenPromise) {
    return tokenPromise;
  }

  tokenPromise = (async () => {
    try {
      const authHeader = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);
      const res = await axios.post(
        TOKEN_URL,
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      accessToken = res.data.access_token;
      tokenExpiry = Date.now() + (res.data.expires_in * 1000);
      return accessToken;
    } finally {
      tokenPromise = null; 
    }
  })();

  return tokenPromise;
};