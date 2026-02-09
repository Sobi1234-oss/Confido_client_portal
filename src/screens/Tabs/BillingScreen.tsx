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
import { Feather } from '@expo/vector-icons';
import InternalHeader from '../../components/headers/InternalHeader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Responsive Layout Constants
const CONTAINER_PADDING = 16;
const COLUMN_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - (CONTAINER_PADDING * 2) - COLUMN_GAP) / 2;

const billingTabs = [
  {
    title: "Invoice List",
    description: "Manage and view invoices",
    icon: <Feather name="file-text" size={CARD_WIDTH * 0.18} color="#6366F1" />,
    themeColor: "#6366F1",
    routeName: "Invoice" // Matches Stack.Screen name in BillingStack
  },
  {
    title: "Receipts",
    description: "Track payment receipts",
    icon: <Feather name="credit-card" size={CARD_WIDTH * 0.18} color="#10B981" />,
    themeColor: "#10B981",
    routeName: "Receipts" // Matches Stack.Screen name in BillingStack
  },
  {
    title: "Ledger Report",
    description: "Financial ledger reports",
    icon: <Feather name="trending-up" size={CARD_WIDTH * 0.18} color="#F43F5E" />,
    themeColor: "#F43F5E",
    routeName: "Ledger" // Matches Stack.Screen name in BillingStack
  },
];

export default function BillingScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.mainWrapper}>
      <InternalHeader 
        title="Billing Management" 
        onBackPress={() => navigation.goBack()} 
        onSearchPress={() => {}} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {billingTabs.map((tab, index) => (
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
              {/* Icon Circle */}
              <View style={[styles.iconCircle, { backgroundColor: `${tab.themeColor}15` }]}>
                {tab.icon}
              </View>

              {/* Text Elements */}
              <Text style={styles.tabTitle} numberOfLines={1}>
                {tab.title}
              </Text>
              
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
    backgroundColor: '#FFF5EC', // Your theme background
  },
  scrollContent: {
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: 20, 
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
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937', 
    textAlign: 'center',
    marginBottom: 4,
  },
  descriptionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tabDescription: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
});