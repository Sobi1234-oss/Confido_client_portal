import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/Theme';
import { useNavigation } from '@react-navigation/native';

const STATIC_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Payment Received',
    message: 'Your payment for Subscription #101 has been successfully processed.',
    time: '2 mins ago',
    type: 'success',
  },
  {
    id: '2',
    title: 'Class Reminder',
    message: 'Your session with Instructor Sarah starts in 30 minutes.',
    time: '30 mins ago',
    type: 'primary',
  },
  {
    id: '3',
    title: 'New Invoice Generated',
    message: 'Invoice #INV-2024-001 is ready for your review.',
    time: '2 hours ago',
    type: 'pending',
  },
  {
    id: '4',
    title: 'Schedule Updated',
    message: 'The timing for your Biology class has been moved to 4:00 PM.',
    time: '5 hours ago',
    type: 'blue',
  },
  {
    id: '5',
    title: 'Subscription Expiring',
    message: 'Your current plan expires in 3 days. Renew now to avoid interruption.',
    time: '1 day ago',
    type: 'danger',
  },
];

const NotificationScreen = () => {
  const navigation = useNavigation();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return { name: 'check-circle', color: Colors.successText, bg: Colors.successBg };
      case 'pending': return { name: 'exclamation-circle', color: Colors.pendingText, bg: Colors.pendingBg };
      case 'danger': return { name: 'times-circle', color: Colors.dangerText, bg: Colors.logoutBg };
      case 'blue': return { name: 'calendar-alt', color: Colors.blue, bg: '#EEF2FF' };
      default: return { name: 'info-circle', color: Colors.primary, bg: Colors.primaryLight };
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const iconData = getIcon(item.type);

    return (
      <TouchableOpacity style={styles.card} activeOpacity={0.7}>
        <View style={[styles.iconContainer, { backgroundColor: iconData.bg }]}>
          <FontAwesome5 name={iconData.name} size={20} color={iconData.color} />
        </View>
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.time}>{item.time}</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <FontAwesome5 name="arrow-left" size={18} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity><Text style={styles.clearAll}>Clear</Text></TouchableOpacity>
      </View>

      <FlatList
        data={STATIC_NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
  },
  backBtn: { padding: 5 },
  clearAll: {
    color: Colors.primary,
    fontFamily: Typography.fontMedium,
    fontSize: 14,
  },
  listContent: {
    padding: 20,
    paddingBottom: 120, // Bottom margin 100+ as requested
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontFamily: Typography.fontBold,
    color: Colors.textPrimary,
  },
  time: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: Typography.regular,
  },
  message: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily: Typography.regular,
    lineHeight: 18,
  },
});

export default NotificationScreen;