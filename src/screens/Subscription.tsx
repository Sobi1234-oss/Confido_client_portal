import React from 'react';
import { 
  View, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  Text, 
  FlatList, 
  ActivityIndicator,
  RefreshControl,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useClientSubscriptionsQuery } from '../apis/queries';
import { Colors, Typography } from '../constants/Theme';

const SubscriptionItem = ({ item }: { item: any }) => {
  const navigation = useNavigation<any>();

  return (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.8}
      onPress={() => navigation.navigate('SubscriptionDetails', { 
        subscriptionId: item.SUBSCRIPTION_ID 
      })}
    >
      <View style={styles.cardHeader}>
        {/* ID moved to the top start */}
        <View style={styles.idBadge}>
           <Text style={styles.idValue}>ID:  {item.SUBSCRIPTION_ID}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>ACTIVE</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        {/* Student Name now follows the ID */}
        <Text style={styles.studentLabel}>STUDENT</Text>
        <Text style={styles.studentName} numberOfLines={1}>
          {item.student?.trim() || 'No Student'}
        </Text>
        
        <View style={styles.courseWrapper}>
           <MaterialCommunityIcons name="book-open-variant" size={14} color={Colors.textSecondary} />
           <Text style={styles.courseName} numberOfLines={1}>
             {item.course}
           </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.viewDetailText}>View Subscription Details</Text>
        <Feather name="chevron-right" size={18} color={Colors.skyblue} />
      </View>
    </TouchableOpacity>
  );
};

export default function SubscriptionScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useClientSubscriptionsQuery();

  return (
    <SafeAreaView style={styles.safeArea}>
      <InternalHeader title="Subscriptions" onBackPress={() => navigation.goBack()} />
      
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.skyblue} />
        </View>
      ) : (
        <FlatList
          data={data || []}
          keyExtractor={(item) => item.SUBSCRIPTION_ID.toString()}
          renderItem={({ item }) => <SubscriptionItem item={item} />}
          // Added significant paddingBottom to prevent tab bar overlap
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.skyblue} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: 16,
    // Adjust this value based on your Tab Bar height (usually 60-90)
    paddingBottom: Platform.OS === 'ios' ? 100 : 110, 
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E8ED',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  idBadge: {
    backgroundColor: '#fdf2e3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  idValue: {
    fontSize: 14,
    fontFamily: Typography.fontBold,
    color: Colors.primary,
  },
  statusBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontFamily: Typography.fontBold,
    color: '#2E7D32',
  },
  cardBody: {
    marginBottom: 15,
  },
  studentLabel: {
    fontSize: 10,
    fontFamily: Typography.fontBold,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  studentName: {
    fontSize: 20,
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
    marginBottom: 6,
  },
  courseWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseName: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F5',
  },
  viewDetailText: {
    fontSize: 13,
    fontFamily: Typography.fontMedium,
    color: Colors.skyblue,
  },
});