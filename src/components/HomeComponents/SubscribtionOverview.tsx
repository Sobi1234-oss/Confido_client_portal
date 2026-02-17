import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome5 } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useClientSubscriptionsQuery } from '../../apis/queries';
import LoaderBar from '../LoaderBar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_MARGIN = 20; 
const CARD_WIDTH = SCREEN_WIDTH - (CARD_MARGIN * 2);
const SNAP_INTERVAL = SCREEN_WIDTH; 

const SubscriptionOverview: React.FC = () => {
  const navigation = useNavigation<any>();
  const { data, isLoading, isError } = useClientSubscriptionsQuery();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const dummyData = [
    { SUBSCRIPTION_ID: "...", course: "Loading...", teacher: "...", session: "00/00" },
  ];

  const rawData = Array.isArray(data) ? data : (data?.items || []);
  
  // Decide what to show. If loading, we can show a placeholder or empty state
  const subscriptions = isError || (rawData.length === 0 && !isLoading) ? dummyData : rawData;
  const displayList = subscriptions.slice(0, 5);

  const updateIndex = (index: number) => {
    if (index !== activeIndex) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setActiveIndex(index);
    }
  };

  useEffect(() => {
    if (displayList.length <= 1 || isLoading) return;
    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % displayList.length;
      scrollRef.current?.scrollTo({ x: nextIndex * SNAP_INTERVAL, animated: true });
      updateIndex(nextIndex);
    }, 7000);
    return () => clearInterval(interval);
  }, [activeIndex, displayList.length, isLoading]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / SNAP_INTERVAL);
    updateIndex(index);
  };

  return (
    <View style={styles.wrapper}>
      {/* HEADER IS ALWAYS VISIBLE NOW */}
      <View style={styles.header}>
        <Text style={styles.headerLabel}>Active Subscription</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Subscription')}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentWrapper}>
        {/* LOADER BAR SHOWS ON TOP OF CONTENT AREA DURING FETCH */}
        {isLoading && (
          <View style={styles.absoluteLoader}>
            <LoaderBar height={3} />
          </View>
        )}

        {/* If loading, we show an empty placeholder card or just the loader.
           By checking !isLoading here, we ensure the cards only pop in when ready.
        */}
        {!isLoading ? (
          <>
            <ScrollView
              ref={scrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              snapToAlignment="center"
              snapToInterval={SNAP_INTERVAL}
              decelerationRate="fast"
            >
              {displayList.map((item: any, index: number) => (
                <Animated.View 
                  key={item.SUBSCRIPTION_ID || index} 
                  entering={FadeInRight.delay(index * 100).duration(400)}
                  style={styles.slide}
                >
                  <TouchableOpacity 
                    activeOpacity={0.8} 
                    style={styles.card}
                    onPress={() => navigation.navigate('SubscriptionDetails', { subscriptionId: item.SUBSCRIPTION_ID })}
                  >
                    <View style={styles.cardInner}>
                      <View style={styles.logoContainer}>
                        <View style={styles.iconCircle}>
                          <FontAwesome5 name="book-open" size={SCREEN_WIDTH * 0.058} color="#FF6D42" />
                        </View>
                      </View>

                      <View style={styles.contentContainer}>
                        <Text style={styles.idText}>SUBSCRIPTION #{item.SUBSCRIPTION_ID}</Text>
                        <Text style={styles.courseTitle} numberOfLines={1}>{item.course}</Text>
                        
                        <View style={styles.detailsRow}>
                          <View style={styles.flexShrink}>
                            <Text style={styles.detailLabel}>Instructor</Text>
                            <Text style={styles.detailValue} numberOfLines={1}>{item.teacher}</Text>
                          </View>
                          <View style={styles.separator} />
                          <View>
                            <Text style={styles.detailLabel}>Sessions</Text>
                            <Text style={styles.detailValue}>{item.session}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </ScrollView>

            <View style={styles.pagination}>
              {displayList.map((_: any, i: any) => (
                <View 
                  key={i} 
                  style={[styles.dot, activeIndex === i ? styles.activeDot : null]} 
                />
              ))}
            </View>
          </>
        ) : (
          /* SKELETON PLACEHOLDER: Keeps the section height stable while loading */
          <View style={styles.placeholderCard}>
             <Text style={styles.placeholderText}>Syncing Subscriptions...</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 12,
  },
  contentWrapper: {
    minHeight: 160, // Ensure height is consistent during load
    justifyContent: 'center',
  },
  absoluteLoader: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    marginBottom: 15,
    alignItems: 'center',
  },
  headerLabel: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  viewAll: {
    color: '#FF6D42',
    fontSize: 13,
    fontWeight: '600',
  },
  slide: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#ff7842', 
    borderRadius: 24,
    padding: 24,
    // ... shadows
  },
  placeholderCard: {
    width: CARD_WIDTH,
    height: 130,
    backgroundColor: '#F2F2F7',
    borderRadius: 24,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  placeholderText: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '600',
  },
  // ... rest of your styles
  cardInner: { flexDirection: 'row', alignItems: 'center' },
  logoContainer: { marginRight: 18 },
  iconCircle: {
    width: SCREEN_WIDTH * 0.145, 
    height: SCREEN_WIDTH * 0.145,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  idText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 10, fontWeight: '700', marginBottom: 4 },
  courseTitle: { color: '#FFFFFF', fontSize: SCREEN_WIDTH * 0.048, fontWeight: '800', marginBottom: 10 },
  detailsRow: { flexDirection: 'row', alignItems: 'center' },
  detailLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 9, fontWeight: '600', textTransform: 'uppercase', marginBottom: 1 },
  detailValue: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  separator: { width: 1, height: 15, backgroundColor: 'rgba(255, 255, 255, 0.3)', marginHorizontal: 12 },
  pagination: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D1D6', marginHorizontal: 4 },
  activeDot: { width: 18, backgroundColor: '#FF6D42' },
});

export default SubscriptionOverview;