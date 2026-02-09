import React from 'react';
import { Image, View, StyleSheet, Platform, Dimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeStack from './HomeStack';
import RequestsStack from './RequestsStack';
import BillingStack from './BillingStack';
import ProfileScreen from '../screens/Tabs/ProfileScreen';
import Icons from '../constants/icons'; 

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const insets = useSafeAreaInsets();
  
  const isSmallDevice = width < 375;
  // INCREASED: Larger circle size for better visibility
  const circleSize = isSmallDevice ? 50 : 58;

  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({ 
        headerShown: false,
        tabBarActiveTintColor: '#ff7300', 
        tabBarInactiveTintColor: '#A0A0A0',
        tabBarShowLabel: true,
        
        tabBarItemStyle: {
          // Increased height to allow the circle to sit higher
          height: 75,
          justifyContent: 'center',
        },

        tabBarLabelStyle: {
          fontSize: isSmallDevice ? 10 : 11,
          fontWeight: '700',
          // Space between the lifted circle and the text
          marginTop: 12, 
          marginBottom: Platform.OS === 'ios' ? 0 : 8, 
        },

        tabBarStyle: {
           backgroundColor: '#FFFFFF',
           // INCREASED: Taller bar to support the larger lifted circles
           height: Platform.OS === 'ios' ? 85 + insets.bottom : 100, 
           position: 'absolute',
           borderTopWidth: 0,
           elevation: 25,
           shadowColor: '#000',
           shadowOffset: { width: 0, height: -4 },
           shadowOpacity: 0.1,
           shadowRadius: 12,
           paddingBottom: Platform.OS === 'ios' ? insets.bottom : 15,
        },

        tabBarIcon: ({ color }) => {
          let iconSource;
          if (route.name === 'HomeTab') iconSource = Icons.home;
          else if (route.name === 'Requests') iconSource = Icons.request;
          else if (route.name === 'Billing') iconSource = Icons.billing;
          else if (route.name === 'Profile') iconSource = Icons.profile;

          return (
            <View style={[
              styles.circle, 
              { 
                width: circleSize, 
                height: circleSize, 
                borderRadius: circleSize / 2,
              } 
            ]}>
              <Image 
                source={iconSource} 
                style={{ 
                   width: isSmallDevice ? 22 : 25, 
                   height: isSmallDevice ? 22 : 25, 
                   tintColor: color 
                }} 
                resizeMode="contain" 
              />
            </View>
          );
        }
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStack} 
        options={{ tabBarLabel: 'Home' }} 
      />
      <Tab.Screen name="Requests" component={RequestsStack} />
      <Tab.Screen name="Billing" component={BillingStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5, 
    marginTop: -15, 
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
});