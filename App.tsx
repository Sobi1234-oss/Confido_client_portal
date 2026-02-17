import React, { useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {OfflineBanner} from './src/components/modals/OfflineNotice';
import RootStackNavigator from './src/navigation/RootStackNavigator';
import { AppInitializer } from './AppInitializer';
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function App() {
  const [fontsLoaded] = useFonts({
    'Raleway-Regular': require('./src/assets/fonts/Raleway-Regular.ttf'),
    'Raleway-Medium': require('./src/assets/fonts/Raleway-Medium.ttf'),
    'Raleway-SemiBold': require('./src/assets/fonts/Raleway-SemiBold.ttf'),
    'Raleway-Bold': require('./src/assets/fonts/Raleway-Bold.ttf'),
  });
  
  const onReady = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AppInitializer>
      <NavigationContainer onReady={onReady}>
        <RootStackNavigator />
      </NavigationContainer>
      </AppInitializer>
      <OfflineBanner/>
    </QueryClientProvider>
  );
}
