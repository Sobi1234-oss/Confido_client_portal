import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions, 
  Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import InternalHeader from '../../components/headers/InternalHeader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CONTAINER_PADDING = 16;
const COLUMN_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - (CONTAINER_PADDING * 2) - COLUMN_GAP) / 2;

const requestTabs = [
  {
    title: "Leave Applications",
    icon: <FontAwesome5 name="calendar-minus" size={CARD_WIDTH * 0.18} color="#6366F1" />,
    themeColor: "#6366F1",
    routeName: "LeaveApplications" // Matches Stack.Screen name
  },
  {
    title: "Time Change",
    icon: <Feather name="clock" size={CARD_WIDTH * 0.18} color="#10B981" />,
    themeColor: "#10B981",
    routeName: "TimeChange" 
  },
  {
    title: "Teacher Change",
    icon: <Feather name="user" size={CARD_WIDTH * 0.18} color="#F43F5E" />,
    themeColor: "#F43F5E",
    routeName: "TeacherChange"
  },
  {
    title: "Refer Contacts",
    icon: <Feather name="users" size={CARD_WIDTH * 0.18} color="#F59E0B" />,
    themeColor: "#F59E0B",
    routeName: "ReferContacts"
  },
  {
    title: "Complaints",
    icon: <MaterialCommunityIcons name="alert-circle-outline" size={CARD_WIDTH * 0.22} color="#EF4444" />,
    themeColor: "#EF4444",
    routeName: "Complaints"
  },
];

export default function RequestsScreen() {
 const navigation = useNavigation<any>();

  return (
    <View style={styles.mainWrapper}>
      <InternalHeader 
        title="Requests" 
        onBackPress={() => navigation.goBack()} 
        onSearchPress={() => {}} showSearch={false}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Removed the Text sectionHeading here */}
        
        <View style={styles.grid}>
          {requestTabs.map((tab, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => {
                if (tab.routeName) {
                    navigation.navigate(tab.routeName);
                }
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: `${tab.themeColor}15` }]}>
                {tab.icon}
              </View>

              <Text style={styles.tabTitle} numberOfLines={1}>{tab.title}</Text>
              
              <View style={[styles.descriptionBadge, { backgroundColor: `${tab.themeColor}10` }]}>
                
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: {
    flex: 1,
    backgroundColor: '#FFF5EC',
  },
  scrollContent: {
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: 20, // Added padding at the top since heading is removed
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: COLUMN_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 0.85,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#F2F2F7',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  iconCircle: {
    width: CARD_WIDTH * 0.35,
    height: CARD_WIDTH * 0.35,
    borderRadius: (CARD_WIDTH * 0.35) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  tabTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 4,
  },
  descriptionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tabDescription: {
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
  },
});