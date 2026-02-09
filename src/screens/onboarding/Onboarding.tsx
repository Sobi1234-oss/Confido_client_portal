import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  FlatList, 
  View, 
  Text, 
  Image, 
  Dimensions, 
  TouchableOpacity, 
  SafeAreaView, 
  Platform 
} from 'react-native';
import Images from '../../constants/Images'; // Assuming your Images.ts is here
import { Colors, Typography } from '../../constants/Theme';
const { width, height } = Dimensions.get('window');
const isSmallDevice = height < 700;

// 1. Client Portal Content
const DATA = [
  { 
    id: '1', 
    title: 'Smart Requests', 
    quote: 'Easily manage leave requests, teacher changes, or submit complaints in seconds.', 
    image: Images.slide1 // Ensure these exist in your Images.ts
  },
  { 
    id: '2', 
    title: 'Billing & Ledgers', 
    quote: 'Track your invoices, download receipts, and view your complete account ledger.', 
    image: Images.slide2 
  },
  { 
    id: '3', 
    title: 'Class Insights', 
    quote: 'Monitor attendance summaries, subscription status, and full class history.', 
    image: Images.slide3 
  },
];

const SLIDES = [
  { ...DATA[DATA.length - 1], id: 'cloned-last' }, 
  ...DATA, 
  { ...DATA[0], id: 'cloned-first' }
];

export default function OnboardingScreen({ navigation }: any) {
  const [currentIndex, setCurrentIndex] = useState(1);
  const flatListRef = useRef<FlatList>(null);
  const isJumping = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isJumping.current) {
        flatListRef.current?.scrollToIndex({
          index: currentIndex + 1,
          animated: true,
        });
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handleScroll = (e: any) => {
    const contentOffset = e.nativeEvent.contentOffset.x;
    const preciseIndex = contentOffset / width;

    if (preciseIndex >= SLIDES.length - 1) {
      isJumping.current = true;
      flatListRef.current?.scrollToOffset({ offset: width, animated: false });
      setCurrentIndex(1);
      return;
    }

    if (preciseIndex <= 0) {
      isJumping.current = true;
      flatListRef.current?.scrollToOffset({ offset: width * DATA.length, animated: false });
      setCurrentIndex(DATA.length);
      return;
    }

    isJumping.current = false;
    const newIndex = Math.round(preciseIndex);
    if (newIndex !== currentIndex && newIndex > 0 && newIndex < SLIDES.length - 1) {
      setCurrentIndex(newIndex);
    }
  };

  const handleAction = () => {
    // Navigate to your Signin screen
    navigation.navigate('Signin'); 
  };

  const activeIndicator = (currentIndex - 1 + DATA.length) % DATA.length;

  return (
    <View style={styles.container}>
      <View style={styles.bgContainer}>
        <View style={styles.bgWhite} />
        <View style={styles.bgOrange} />
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        initialScrollIndex={1}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onScrollToIndexFailed={() => {
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({ index: 1, animated: false });
          }, 100);
        }}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <SafeAreaView style={styles.safeArea}>
              
              <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.quote}>{item.quote}</Text>
              </View>

              <View style={styles.imageWrapper}>
                <View style={styles.imageCard}>
                  <Image source={item.image} style={styles.image} resizeMode="cover" />
                </View>
              </View>

              <View style={styles.footerSpacer} />
              
            </SafeAreaView>
          </View>
        )}
      />

      <View style={styles.fixedFooter}>
        <View style={styles.indicatorContainer}>
          {DATA.map((_, i) => (
            <View key={i} style={[styles.dot, activeIndicator === i && styles.activeDot]} />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleAction}>
          <Text style={styles.buttonText}>Access Portal</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgContainer: { ...StyleSheet.absoluteFillObject, zIndex: -1 },
  bgWhite: { flex: 1, backgroundColor: Colors.white }, 
  bgOrange: { flex: 1, backgroundColor: Colors.primaryLight }, 
  
  slide: { width, height },
  safeArea: { flex: 1 },
  
  textContainer: {
    flex: 0.9, 
    justifyContent: 'flex-end', 
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: 25, 
    marginTop: Platform.OS === 'ios' ? 20 : 40,
  },
  title: { 
    fontSize: isSmallDevice ? 28 : 32, 
    color: Colors.textDark, 
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: Typography.fontBold,
  },
  quote: { 
    fontSize: isSmallDevice ? 15 : 17, 
    color: Colors.textDark, 
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: Typography.fontMedium,
  },

  imageWrapper: {
    flex: 2.0, 
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageCard: {
    width: width * 0.82,
    height: '130%', 
    backgroundColor: Colors.cardBg, 
    borderRadius: 30,
    padding: 15,
    shadowColor: Colors.textDark,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 10,
    marginTop: 80,
  },
  image: { width: '100%', height: '100%' },

  footerSpacer: { flex: 1.8 },

  fixedFooter: {
    position: 'absolute',
    bottom: isSmallDevice ? 70 : 100, 
    width: '100%',
    alignItems: 'center',
    zIndex: 10,
  },
  indicatorContainer: { 
    flexDirection: 'row', 
    marginBottom: 25 
  },
  dot: { 
    width: 8, 
    height: 8, 
    borderRadius: 4, 
    backgroundColor: 'rgba(211, 84, 0, 0.2)', 
    marginHorizontal: 5 
  },
  activeDot: { 
    backgroundColor: Colors.primary, 
    width: 24 
  },
  button: { 
    backgroundColor: Colors.primary, 
    borderRadius: 15, 
    paddingHorizontal: 50, 
    paddingVertical: 14,   
    shadowColor: Colors.primaryShadow,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: { 
    color: Colors.white, 
    fontSize: 18,
    fontFamily: Typography.fontBold,
  }
});