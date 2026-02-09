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
import { Feather, MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
// 1. Import Reanimated for attractive opening
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16; 
const COLUMN_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - (CONTAINER_PADDING * 2) - COLUMN_GAP) / 2;

interface ActionItem {
  title: string;
  icon: React.ReactNode;
  themeColor: string;
}

const actionItems: ActionItem[] = [
  { title: "Requests", themeColor: "#6366F1", icon: <Feather name="file-text" size={CARD_WIDTH * 0.20} color="#6366F1" /> },
  { title: "Billing", themeColor: "#10B981", icon: <Ionicons name="card-outline" size={CARD_WIDTH * 0.20} color="#10B981" /> },
  { title: "Students", themeColor: "#F43F5E", icon: <Feather name="users" size={CARD_WIDTH * 0.20} color="#F43F5E" /> },
  { title: "Subscription", themeColor: "#F59E0B", icon: <MaterialCommunityIcons name="diamond-stone" size={CARD_WIDTH * 0.24} color="#F59E0B" /> },
  { title: "Attendance", themeColor: "#3B82F6", icon: <FontAwesome5 name="calendar-check" size={CARD_WIDTH * 0.20} color="#3B82F6" /> }
];

const RequestOverview: React.FC = () => {
  const navigation = useNavigation<any>();

  const handlePress = (title: string) => {
    switch (title) {
      case "Requests":
        // FIXED: The name in your TabNavigator is 'Requests'
        navigation.navigate('Requests');
        break;
      case "Billing":
        // FIXED: The name in your TabNavigator is 'Billing'
        navigation.navigate('Billing');
        break;
      case "Students":
        navigation.navigate('StudentList');
        break;
      case "Subscription":
        navigation.navigate('Subscription');
        break;
      default:
        console.log("No route defined for:", title);
        break;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionHeading}>DASHBOARD ACTIONS</Text>
      <View style={styles.grid}>
        {actionItems.map((item, index) => (
          <Animated.View 
            key={index}
            // 2. Adding staggered attractive entry animation
            entering={FadeInDown.delay(index * 100).duration(500)}
          >
            <TouchableOpacity 
              activeOpacity={0.7} 
              style={styles.card}
              onPress={() => handlePress(item.title)}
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: CONTAINER_PADDING, paddingBottom: 30 },
  sectionHeading: { 
    fontSize: 12, 
    fontWeight: '700', 
    color: '#8E8E93', 
    letterSpacing: 1.2, 
    marginTop: 20, 
    marginBottom: 16, 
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
    height: CARD_WIDTH * 0.78, 
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F2F2F7',
    ...Platform.select({
      ios: { 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 }, 
        shadowOpacity: 0.04, 
        shadowRadius: 6 
      },
      android: { elevation: 2 },
    }),
  },
  content: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  iconCircle: {
    width: CARD_WIDTH * 0.38, 
    height: CARD_WIDTH * 0.38,
    borderRadius: (CARD_WIDTH * 0.38) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#6B7280', 
    textAlign: 'center' 
  },
});

export default RequestOverview;