import React, { useState, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  RefreshControl 
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import useAuthStore from '../../store/authStore'; 
import HomeHeader from '../../components/headers/HomeHeader';
import ClientProfileOverview from '../../components/HomeComponents/ClientProfileOverview';
import SubscriptionOverview from '../../components/HomeComponents/SubscribtionOverview';
import RequestOverview from '../../components/HomeComponents/RequestOverview';
import { Colors } from '../../constants/Theme';

export default function HomeScreen({ navigation }: any) {
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  // Function to handle the pull-to-refresh action
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // This will refetch all active queries in your app at once
      await queryClient.refetchQueries();
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }, [queryClient]);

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
      {/* Header stays static at the top */}
      <HomeHeader 
        navigation={navigation} 
        onMenuPress={() => navigation.openDrawer()}
        notificationCount={5} 
      />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={[Colors.primary || '#007AFF']} // Android spinner color
            tintColor={Colors.primary || '#007AFF'} // iOS spinner color
          />
        }
      >
        {/* Dashboard Components */}
        <ClientProfileOverview />
        <SubscriptionOverview />
        <RequestOverview />

        {/* Bottom Padding/Content Area */}
        <View style={styles.bottomSection}>
          {/* Optional: You can put your logout button here if you want it at the end of the scroll */}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40, // Adds space at the very bottom so content isn't cut off
  },
  bottomSection: {
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
  },
  logoutButton: {
    backgroundColor: Colors.dangerText,
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});