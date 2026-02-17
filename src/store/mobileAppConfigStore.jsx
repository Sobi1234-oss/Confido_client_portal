import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useMobileAppConfigStore = create(
  persist(
    (set) => ({
      config: null,
      hasHydrated: false, // Track if storage is loaded
      setConfig: (data) => set({ config: data }),
      clearConfig: () => set({ config: null }),
      setHasHydrated: (state) => set({ hasHydrated: state }),
    }),
    {
      name: 'mobile-app-config-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state.setHasHydrated(true);
      },
    }
  )
);

export default useMobileAppConfigStore;