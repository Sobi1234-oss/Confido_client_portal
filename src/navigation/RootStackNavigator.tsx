import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import WelcomeScreen from '../screens/onboarding/Welcome';
import OnboardingScreen from '../screens/onboarding/Onboarding';
import SignInScreen from '../screens/Auth/Signin';
import useAuthStore from '../store/authStore';
import DrawerNavigator from './DrawerNavigator';
const Stack = createNativeStackNavigator();

export default function RootStackNavigator() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // When authenticated, the ONLY screen in the root is MainTabs.
        // All other screens live inside the HomeStack within those tabs.
       <Stack.Screen name="MainDrawer" component={DrawerNavigator} />
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Signin" component={SignInScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}