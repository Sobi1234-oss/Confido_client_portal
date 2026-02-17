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
  const circleSize = isSmallDevice ? 52 : 58;

  const bottomSpace =
    Platform.OS === 'ios'
      ? insets.bottom
      : insets.bottom > 0
      ? insets.bottom
      : 8;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#ff7300',
        tabBarInactiveTintColor: '#A0A0A0',
        tabBarShowLabel: true,

        tabBarLabelStyle: {
          fontSize: isSmallDevice ? 10 : 11,
          fontWeight: '700',
          marginBottom: 4,
        },

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 65 + bottomSpace,
          paddingBottom: bottomSpace,
          paddingTop: 8,
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
        },

        tabBarIcon: ({ color, focused }) => {
          let iconSource;

          if (route.name === 'HomeTab') iconSource = Icons.home;
          else if (route.name === 'Requests') iconSource = Icons.request;
          else if (route.name === 'Billing') iconSource = Icons.billing;
          else if (route.name === 'Profile') iconSource = Icons.profile;

          return (
            <View
              style={[
                styles.circle,
                {
                  width: circleSize,
                  height: circleSize,
                  borderRadius: circleSize / 2,
                  transform: [{ translateY: focused ? -6 : -3 }],
                  borderColor: focused ? '#ff730030' : '#F0F0F0',
                },
              ]}
            >
              <Image
                source={iconSource}
                style={{
                  width: isSmallDevice ? 22 : 24,
                  height: isSmallDevice ? 22 : 24,
                  tintColor: color,
                }}
                resizeMode="contain"
              />
            </View>
          );
        },
      })}
    >
      {/* HOME */}
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ tabBarLabel: 'Home' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('HomeTab', {
              screen: 'HomeMain',
            });
          },
        })}
      />

      {/* REQUESTS */}
      <Tab.Screen
        name="Requests"
        component={RequestsStack}
        options={{ tabBarLabel: 'Requests' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('Requests', {
              screen: 'RequestsMain',
            });
          },
        })}
      />

      {/* BILLING */}
      <Tab.Screen
        name="Billing"
        component={BillingStack}
        options={{ tabBarLabel: 'Billing' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('Billing', {
              screen: 'BillingMain',
            });
          },
        })}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('Profile');
          },
        })}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  circle: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginTop: -24,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    borderWidth: 1.5,
  },
});
