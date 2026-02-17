import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import CustomDrawerContent from './CustomDrawerContent';
import Icons from '../constants/icons';
import { Image } from 'react-native';

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveBackgroundColor: '#FFF0E6',
        drawerActiveTintColor: '#ff7300',
        drawerInactiveTintColor: '#444',
        drawerLabelStyle: {
          fontWeight: '700',
          fontSize: 15,
        },
        drawerItemStyle: {
          borderRadius: 10,
          marginVertical: 5,
        },
      }}
    >
      <Drawer.Screen 
        name="HomeDrawer" 
        component={TabNavigator} 
        options={{ 
          drawerLabel: 'Dashboard',
          drawerIcon: ({ color }) => (
            <Image source={Icons.home} style={{ width: 20, height: 20, tintColor: color }} />
          )
        }} 
      />
    </Drawer.Navigator>
  );
}