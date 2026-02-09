import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert,ScrollView } from 'react-native';
import useAuthStore from '../../store/authStore'; 
import HomeHeader from '../../components/headers/HomeHeader';
import ClientProfileOverview from '../../components/HomeComponents/ClientProfileOverview';
import SubscriptionOverview from '../../components/HomeComponents/SubscribtionOverview';
import RequestOverview from '../../components/HomeComponents/RequestOverview';
import { DrawerNavigationProp } from '@react-navigation/drawer';
// Added { navigation } here to fix the "does not exist" error
export default function HomeScreen({ navigation }: any) {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  
  const handleMenuPress = () => {
    console.log("Menu Pressed");
  };
  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive", 
          onPress: () => logout() 
        }
      ]
    );
  };

  return (
    
    <View style={styles.container}>
      {/* Header stays at the top */}
      <HomeHeader 
        navigation={navigation} 
        onMenuPress={() => navigation.openDrawer()}
        notificationCount={5} 
      />
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 3. Call the Profile Overview Component */}
        <ClientProfileOverview />
        <SubscriptionOverview />
        <RequestOverview/>
        {/* You can add more components here like "Recent Transactions" or "News" */}
      
         {/* Content wrapper to center the logout button and text */}
      <View style={styles.content}>
        

        

        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>

      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5EC',
  },
  content: {
    flex: 1,
    justifyContent: 'center', // Centers content vertically between header and bottom
    alignItems: 'center',
    padding: 20,
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 18,
    color: '#666',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'rgb(76, 76, 76)',
  },
  infoText: {
    textAlign: 'center',
    color: '#888',
    marginBottom: 50,
    lineHeight: 20,
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,marginBottom: 110,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 30, // Extra space at the bottom
  },
});