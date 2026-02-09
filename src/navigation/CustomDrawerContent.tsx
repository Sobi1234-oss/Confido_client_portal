import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { Colors, Typography } from '../constants/Theme';
import useAuthStore from '../store/authStore';
import Icons from '../constants/icons';

const { width } = Dimensions.get('window');

export default function CustomDrawerContent(props: any) {
  const { user, logout } = useAuthStore();
  const insets = useSafeAreaInsets();
  
  const activeRoute = props.state.routes[props.state.index]?.name;
  const displayUserName = user?.first_name || user?.user_name || "Guest User";
  const displayUserEmail = user?.email || "client@portal.com";

  const navigateTo = (screenName: string, params?: object) => {
    props.navigation.navigate('HomeDrawer', { screen: screenName, params });
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.white }}>
      {/* HEADER */}
      <Animated.View 
        entering={FadeInDown.duration(600)} 
        style={[
          styles.profileHeader, 
          { paddingTop: insets.top > 0 ? insets.top + 20 : 40 } 
        ]}
      >
        <TouchableOpacity 
          style={[styles.closeButton, { top: insets.top > 0 ? insets.top : 15 }]} 
          onPress={() => props.navigation.closeDrawer()}
        >
          <Text style={styles.closeIconText}>✕</Text>
        </TouchableOpacity>

        <View style={styles.avatarWrapper}>
          <Image 
            source={require('../assets/images/onboarding/logoicon.png')} 
            style={styles.avatar}
            resizeMode="contain" 
          />
        </View>
        
        <View style={styles.textContainer}>
            <Text style={styles.userName}>{displayUserName}</Text>
            <Text style={styles.userEmail}>{displayUserEmail}</Text>
        </View>
      </Animated.View>

      <DrawerContentScrollView 
        {...props} 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.drawerList}>
          <Animated.View entering={FadeInLeft.delay(200).duration(500)}>
            
            <DrawerItem
              label="Home"
              focused={activeRoute === 'HomeTab'}
              labelStyle={styles.drawerLabel}
              activeTintColor={Colors.primary}
              inactiveTintColor="#666"
              activeBackgroundColor="#FFEBD6" // Stronger active color
              inactiveBackgroundColor="#F8F9FA" // Default background
              pressColor="#FFD4AD" // This is your "Hover/Touch" color
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.home} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('HomeTab')}
            />
            
            <DrawerItem
              label="Requests"
              focused={activeRoute === 'Requests'}
              labelStyle={styles.drawerLabel}
              activeTintColor={Colors.primary}
              inactiveTintColor="#666"
              activeBackgroundColor="#FFEBD6"
              inactiveBackgroundColor="#F8F9FA"
              pressColor="#FFD4AD"
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.request} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('Requests')}
            />

            <DrawerItem
              label="Billing & Payments"
              focused={activeRoute === 'Billing'}
              labelStyle={styles.drawerLabel}
              activeTintColor={Colors.primary}
              inactiveTintColor="#666"
              activeBackgroundColor="#FFEBD6"
              inactiveBackgroundColor="#F8F9FA"
              pressColor="#FFD4AD"
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.billing} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('Billing')}
            />

            <DrawerItem
              label="My Profile"
              focused={activeRoute === 'Profile'}
              labelStyle={styles.drawerLabel}
              activeTintColor={Colors.primary}
              inactiveTintColor="#666"
              activeBackgroundColor="#FFEBD6"
              inactiveBackgroundColor="#F8F9FA"
              pressColor="#FFD4AD"
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.profile} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('Profile')}
            />

            <DrawerItem
              label="My Students"
              labelStyle={styles.drawerLabel}
              inactiveTintColor="#666"
              inactiveBackgroundColor="#F8F9FA"
              pressColor="#FFD4AD"
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.profile} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('HomeTab', { screen: 'StudentList' })}
            />

            <DrawerItem
              label="Subscription"
              labelStyle={styles.drawerLabel}
              inactiveTintColor="#666"
              inactiveBackgroundColor="#F8F9FA"
              pressColor="#FFD4AD"
              style={styles.drawerItemStyle}
              icon={({ color }) => <Image source={Icons.billing} style={[styles.icon, { tintColor: color }]} />}
              onPress={() => navigateTo('HomeTab', { screen: 'Subscription' })}
            />
            
          </Animated.View>
        </View>
      </DrawerContentScrollView>

      {/* FOOTER */}
      <Animated.View 
        entering={FadeInDown.delay(400)} 
        style={[
          styles.footer, 
          { paddingBottom: insets.bottom > 0 ? insets.bottom : 20 } 
        ]}
      >
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={() => logout()}
        >
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { 
    paddingTop: 10, 
    paddingBottom: 20 
  },
  profileHeader: {
    paddingBottom: 30,
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  closeButton: {
    position: 'absolute',
    right: 25,
    zIndex: 10,
    padding: 10,
  },
  closeIconText: {
    fontSize: 22,
    color: Colors.white,
    fontWeight: '300',
  },
  avatarWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.white,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: { width: 55, height: 55 },
  textContainer: { alignItems: 'center' },
  userName: {
    fontFamily: Typography.fontBold,
    fontSize: 20,
    color: Colors.white,
  },
  userEmail: {
    fontFamily: Typography.regular || 'System',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  drawerList: { 
    flex: 1, 
    paddingHorizontal: 12 
  },
  drawerItemStyle: {
    borderRadius: 12,
    marginVertical: 4,
  },
  drawerLabel: {
    fontFamily: Typography.fontBold,
    fontSize: 15,
    marginLeft: 15, // Space between Logo and Text
  },
  icon: { width: 22, height: 22, resizeMode: 'contain' },
  footer: { 
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1, 
    borderTopColor: '#F0F0F0' 
  },
  logoutButton: {
    backgroundColor: '#FFF1F1',
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: { 
    color: '#FF4D4D', 
    fontFamily: Typography.fontBold, 
    fontSize: 16 
  },
});