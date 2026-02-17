import axios from 'axios';
import useMobileAppConfigStore from '../store/mobileAppConfigStore';
import { setDynamicBaseUrl } from './axiosInstance';

export const fetchMobileAppConfig = async () => {
  try {
    const res = await axios.get(
      'https://dummy.fusionlogics.com/apps_configurations/confido_mobile_apps_configs.php?id=4'
    );

    const data = res.data;

   
    useMobileAppConfigStore.getState().setConfig(data);

    if (data?.Base_Url) {
      setDynamicBaseUrl(data.Base_Url);
    }

    console.log(' Fetched Mobile App Config:', data);

    return data;
  } catch (error) {
    console.error(' Mobile App Config Fetch Error:', error.message || error);
    return null;
  }
};
