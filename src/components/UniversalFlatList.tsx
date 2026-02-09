import React, { useCallback } from 'react';
import { 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  View, 
  Text, 
  RefreshControl,
  Dimensions,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  data: any[];
  renderItem: ({ item }: { item: any }) => React.ReactElement;
  isLoading: boolean;
  isFetchingNextPage?: boolean; // New: Tracks background loading of more data
  onRefresh?: () => void;
  onLoadMore?: () => void;      // New: Function to fetch next page
  emptyMessage?: string;
  emptyIcon?: any; 
}

const UniversalFlatList = ({ 
  data, 
  renderItem, 
  isLoading, 
  isFetchingNextPage,
  onRefresh, 
  onLoadMore,
  emptyMessage,
  emptyIcon = "inbox-outline" 
}: Props) => {
  const insets = useSafeAreaInsets();

  // 1. Loading State (Initial Load only)
  if (isLoading && !data?.length) {
    return (
      <View style={[styles.center, { paddingBottom: insets.bottom }]}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Fetching records...</Text>
      </View>
    );
  }

  // 2. Footer Loader (Shows while fetching more data)
  const renderFooter = () => {
    if (!isFetchingNextPage) return <View style={{ height: 20 }} />;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#6366F1" />
        <Text style={styles.footerText}>Loading more...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        // Optimization: memoize the render wrapper
        renderItem={({ item, index }) => (
           <View style={styles.cardWrapper}>
              {renderItem({ item })}
           </View>
        )}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        contentContainerStyle={[
          styles.listContent, 
          { paddingBottom: insets.bottom + 100 } 
        ]}
        showsVerticalScrollIndicator={false}
        
        // --- PAGINATION PROPS ---
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5} // Trigger when 50% from the bottom
        ListFooterComponent={renderFooter}
        
        // --- PERFORMANCE PROPS ---
        removeClippedSubviews={true} // Unmounts off-screen components
        initialNumToRender={10}      // Render only 10 items initially
        maxToRenderPerBatch={10}     // Amount of items rendered per scroll increment
        windowSize={5}               // Number of items kept in memory
        
        refreshControl={
          onRefresh ? (
            <RefreshControl 
              refreshing={isLoading} 
              onRefresh={onRefresh} 
              tintColor="#6366F1" 
              colors={["#6366F1"]} 
            />
          ) : undefined
        }
        ListEmptyComponent={
          <View style={[styles.emptyContainer, { paddingBottom: insets.bottom }]}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name={emptyIcon} size={48} color="#D1D5DB" />
            </View>
            <Text style={styles.emptyHeading}>No Data Found</Text>
            <Text style={styles.emptyText}>
              {emptyMessage || "There are currently no records available to display."}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5EC',
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#FFF5EC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  listContent: { 
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  cardWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20, 
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  footerText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyContainer: { 
    flex: 1,
    marginTop: SCREEN_HEIGHT * 0.15, 
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4B5563',
    marginBottom: 8,
  },
  emptyText: { 
    color: '#9CA3AF',
    fontSize: 14, 
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default UniversalFlatList;