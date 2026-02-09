import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Colors, Typography } from '../constants/Theme';
import InternalHeader from '../components/headers/InternalHeader';
import SubscriptionInfoTab from '../components/subscriptiontabs/SubscriptionInfoTab';
import AttendanceSummaryTab from '../components/subscriptiontabs/AttendanceSummaryTab';
import ClassHistoryTab from '../components/subscriptiontabs/ClassHistoryTab';

type ParamList = {
  SubscriptionDetail: { subscriptionId: number; id?: number };
};

export default function SubscriptionDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<ParamList, 'SubscriptionDetail'>>();
  const subscriptionId = route.params?.subscriptionId || route.params?.id || 0;

  const [activeTab, setActiveTab] = useState<'Details' | 'Attendance' | 'History'>('Details');
  
  const formatDateForAPI = (date: Date) => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const d = date.getDate().toString().padStart(2, '0');
    const m = months[date.getMonth()];
    const y = date.getFullYear();
    return `${d}-${m}-${y}`;
  };


  const [dates, setDates] = useState({ 
    from: '01-JAN-2024', 
    to: formatDateForAPI(new Date()) 
  });

  const handleDateChange = (type: 'from' | 'to', value: string) => {
    setDates(prev => ({ ...prev, [type]: value }));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <InternalHeader title="Subscription Detail" onBackPress={() => navigation.goBack()} />
      
      <View style={styles.tabBar}>
        {(['Details', 'Attendance', 'History'] as const).map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'Details' && (
          <SubscriptionInfoTab subscriptionId={subscriptionId} />
        )}
        {activeTab === 'Attendance' && (
          <AttendanceSummaryTab 
            subscriptionId={subscriptionId} 
            dates={dates} 
            onDateChange={handleDateChange} 
          />
        )}
        {activeTab === 'History' && (
          <ClassHistoryTab 
            subscriptionId={subscriptionId} 
            dates={dates} 
            onDateChange={handleDateChange} 
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  contentContainer: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',marginTop:10
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  activeTabItem: { borderBottomWidth: 3, borderBottomColor: Colors.primary },
  tabText: { fontFamily: Typography.fontMedium, color: '#999', fontSize: 14 },
  activeTabText: { color: Colors.primary, fontFamily: Typography.fontBold },
});