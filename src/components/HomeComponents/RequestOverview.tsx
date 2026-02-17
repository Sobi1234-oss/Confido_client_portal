import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  ScrollView
} from 'react-native';
import { Feather, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16; 
const COLUMN_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - (CONTAINER_PADDING * 2) - COLUMN_GAP) / 2;

interface ActionItem {
  title: string;
  icon: React.ReactNode;
  themeColor: string;
  routeName: string;
  stackName: string;
}

// Group 1: The Main Business Tabs
const MAIN_TABS: ActionItem[] = [
  { 
    title: "Requests", 
    themeColor: "#6366F1", 
    routeName: "RequestsMain", 
    stackName: "Requests", 
    icon: <Feather name="file-text" size={CARD_WIDTH * 0.22} color="#6366F1" /> 
  },
  { 
    title: "Billing", 
    themeColor: "#10B981", 
    routeName: "BillingMain", 
    stackName: "Billing", 
    icon: <Ionicons name="card-outline" size={CARD_WIDTH * 0.22} color="#10B981" /> 
  },
];

// Group 2: Quick Actions (Removed Ledger and Receipts)
const QUICK_ACTIONS: ActionItem[] = [
  { 
    title: "Leave Request", 
    themeColor: "#8B5CF6", 
    routeName: "LeaveApplications", 
    stackName: "Requests", 
    icon: <MaterialCommunityIcons name="calendar-remove" size={CARD_WIDTH * 0.20} color="#8B5CF6" /> 
  },
  { 
    title: "Change Time", 
    themeColor: "#EC4899", 
    routeName: "TimeChange", 
    stackName: "Requests", 
    icon: <Feather name="clock" size={CARD_WIDTH * 0.20} color="#EC4899" /> 
  },
  { 
    title: "Change Teacher", 
    themeColor: "#F43F5E", 
    routeName: "TeacherChange", 
    stackName: "Requests", 
    icon: <Ionicons name="person-add-outline" size={CARD_WIDTH * 0.20} color="#F43F5E" /> 
  },
  { 
    title: "Invoices", 
    themeColor: "#06B6D4", 
    routeName: "Invoice", 
    stackName: "Billing", 
    icon: <Ionicons name="document-text-outline" size={CARD_WIDTH * 0.20} color="#06B6D4" /> 
  },
  { 
    title: "Students", 
    themeColor: "#F59E0B", 
    routeName: "StudentList", 
    stackName: "HomeTab", 
    icon: <Feather name="users" size={CARD_WIDTH * 0.20} color="#F59E0B" /> 
  },
  { 
    title: "Subscription", 
    themeColor: "#10B981", 
    routeName: "Subscription", 
    stackName: "HomeTab", 
    icon: <MaterialCommunityIcons name="diamond-stone" size={CARD_WIDTH * 0.24} color="#10B981" /> 
  },
];

const RequestOverview: React.FC = () => {
  const navigation = useNavigation<any>();

  const handlePress = (item: ActionItem) => {
    navigation.navigate(item.stackName, {
      screen: item.routeName
    });
  };

  const renderSection = (title: string, data: ActionItem[], delayOffset: number) => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeading}>{title}</Text>
      <View style={styles.grid}>
        {data.map((item, index) => (
          <Animated.View 
            key={item.title}
            entering={FadeInDown.delay((index + delayOffset) * 100).duration(500)}
          >
            <TouchableOpacity 
              activeOpacity={0.7} 
              style={styles.card}
              onPress={() => handlePress(item)}
            >
              <View style={styles.content}>
                <View style={[styles.iconCircle, { backgroundColor: `${item.themeColor}15` }]}>
                  {item.icon}
                </View>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView 
      contentContainerStyle={styles.container} 
      showsVerticalScrollIndicator={false}
    >
      {/* Group 1: Main Business Hub */}
      {renderSection("Main Requests & Billing", MAIN_TABS, 0)}
      
      {/* Group 2: All Other Links */}
      {renderSection("Quick Actions", QUICK_ACTIONS, 2)}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { 
    paddingHorizontal: CONTAINER_PADDING, 
    paddingBottom: 0 // Room for tab bar/notifications
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeading: { 
    fontSize: 12, 
    fontWeight: '800', 
    color: '#8E8E93', 
    letterSpacing: 1.1, 
    marginTop: 22, 
    marginBottom: 14, 
    textTransform: 'uppercase' 
  },
  grid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'flex-start', 
    gap: COLUMN_GAP 
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 0.75, 
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F2F2F7',
    ...Platform.select({
      ios: { 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 4 }, 
        shadowOpacity: 0.05, 
        shadowRadius: 8 
      },
      android: { elevation: 3 },
    }),
  },
  content: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    width: '100%' 
  },
  iconCircle: {
    width: CARD_WIDTH * 0.38, 
    height: CARD_WIDTH * 0.38,
    borderRadius: (CARD_WIDTH * 0.38) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#374151', 
    textAlign: 'center' 
  },
});

export default RequestOverview;