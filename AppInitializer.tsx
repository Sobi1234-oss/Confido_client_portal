import { useEffect } from 'react';
import useMobileAppConfigStore from './src/store/mobileAppConfigStore';
import { setDynamicBaseUrl } from './src/apis/axiosInstance';

export const AppInitializer = ({ children }: { children: React.ReactNode }) => {
  const config = useMobileAppConfigStore((state) => state.config);
  const hasHydrated = useMobileAppConfigStore((state) => state.hasHydrated);

  useEffect(() => {
    if (hasHydrated && config?.Base_Url) {
      console.log("🚀 Re-initializing Base URL:", config.Base_Url);
      setDynamicBaseUrl(config.Base_Url);
    }
  }, [hasHydrated, config]);

  if (!hasHydrated) return null; // Or a splash screen

  return <>{children}</>;
};