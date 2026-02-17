import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  Text, 
  FlatList, 
  RefreshControl,
  StatusBar,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useClientSubscriptionsQuery } from '../apis/queries';
import { Colors, Typography } from '../constants/Theme';
import { GlobalStyles, scale } from '../constants/GlobalStyles';

// Import your custom loader
import LoaderBar from '../components/LoaderBar';

const SubscriptionItem = ({ item }: { item: any }) => {
  const navigation = useNavigation<any>();
  const [isExpanded, setIsExpanded] = useState(false);

  const courseName = item.course || '';
  const isLongCourse = courseName.length > 50;
  const displayedCourse = isLongCourse && !isExpanded 
    ? `${courseName.substring(0, 50)}...` 
    : courseName;

  return (
    <TouchableOpacity 
      style={GlobalStyles.card} 
      activeOpacity={0.8}
      onPress={() => navigation.navigate('SubscriptionDetails', { 
        subscriptionId: item.SUBSCRIPTION_ID 
      })}
    >
      <View style={GlobalStyles.cardHeader}>
        <View style={GlobalStyles.idBadge}>
           <Text style={GlobalStyles.idValue}>ID: {item.SUBSCRIPTION_ID}</Text>
        </View>
        <View style={[GlobalStyles.statusBadge, { backgroundColor: '#E8F5E9' }]}>
          <Text style={[GlobalStyles.statusText, { color: '#2E7D32' }]}>ACTIVE</Text>
        </View>
      </View>

      <View style={GlobalStyles.cardBody}>
        <Text style={GlobalStyles.label}>STUDENT</Text>
        <Text style={GlobalStyles.mainTitle} numberOfLines={1}>
          {item.student?.trim() || 'No Student'}
        </Text>
        
        <View style={styles.courseWrapper}>
           <MaterialCommunityIcons 
             name="book-open-variant" 
             size={14 * scale} 
             color={Colors.textSecondary} 
             style={{ marginTop: 2 }}
           />
           <View style={{ flex: 1, marginLeft: 6 * scale }}>
              <Text style={GlobalStyles.subTitle}>
                {displayedCourse}
              </Text>
              {isLongCourse && (
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    setIsExpanded(!isExpanded);
                  }}
                  style={styles.seeMoreBtn}
                >
                  <Text style={styles.seeMoreText}>
                    {isExpanded ? 'See Less' : 'See More'}
                  </Text>
                </TouchableOpacity>
              )}
           </View>
        </View>
      </View>

      <View style={GlobalStyles.cardFooter}>
        <Text style={GlobalStyles.footerLinkText}>View Subscription Details</Text>
        <Feather name="chevron-right" size={18 * scale} color={Colors.skyblue} />
      </View>
    </TouchableOpacity>
  );
};

export default function SubscriptionScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useClientSubscriptionsQuery();

  return (
    <SafeAreaView style={GlobalStyles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <InternalHeader title="Subscriptions" onBackPress={() => navigation.goBack()} />
      
      {/* TOP LOADER BAR 
          Pinned to the top so it doesn't disturb the list layout 
      */}
      {isLoading && (
        <View style={styles.loaderWrapper}>
          <LoaderBar />
        </View>
      )}

      <FlatList
        data={data || []}
        keyExtractor={(item) => item.SUBSCRIPTION_ID.toString()}
        renderItem={({ item }) => <SubscriptionItem item={item} />}
        contentContainerStyle={GlobalStyles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={refetch} 
            // Hide native spinner since we have our custom LoaderBar
            tintColor="transparent"
            colors={['transparent']} 
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={GlobalStyles.emptyContainer}>
              <MaterialCommunityIcons 
                name="card-search-outline" 
                size={60 * scale} 
                color={Colors.border} 
              />
              <Text style={GlobalStyles.emptyText}>No subscriptions found.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loaderWrapper: {
    height: 4,
    width: '100%',
    position: 'absolute',
    // Positions it exactly where the list starts below the header
    top: Platform.OS === 'ios' ? 100 : 56, 
    zIndex: 99,
  },
  courseWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  seeMoreBtn: {
    marginTop: 4,
  },
  seeMoreText: {
    fontSize: 12 * scale,
    fontFamily: Typography.fontBold,
    color: Colors.primary,
  },
});