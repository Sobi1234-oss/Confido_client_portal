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
import Images from '../../constants/Images';
import { Colors } from '../../constants/Theme';
import { welcomeStyles } from "./OnboardingStyle";
import OnboardingButton from '../../components/buttons/onboardingButton';
import useMobileAppConfigStore from '../../store/mobileAppConfigStore';


const { width } = Dimensions.get('window');


export default function OnboardingScreen({ navigation }: any) {
  const [currentIndex, setCurrentIndex] = useState(1);
  const flatListRef = useRef<FlatList>(null);
  const isJumping = useRef(false);
  const config = useMobileAppConfigStore((state) => state.config);


  useEffect(() => {
    console.log('Onboarding Screen Config:', config?.site_name || 'Still Null');
  }, [config]);

  
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isJumping.current) {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const STATIC_DATA = [
    { id: '1', title: 'Smart Requests', quote: 'Easily manage leave requests, teacher changes, or submit complaints in seconds.', image: Images.slide1 },
    { id: '2', title: 'Billing & Ledgers', quote: 'Track your invoices, download receipts, and view your complete account ledger.', image: Images.slide2 },
    { id: '3', title: 'Class Insights', quote: 'Monitor attendance summaries, subscription status, and full class history.', image: Images.slide3 },
  ];

  const DATA = config?.onboarding_screen_data?.length
    ? config.onboarding_screen_data.map((item: any, index: number) => ({
      id: String(index + 1),
      title: item.title,
      quote: item.subtitle,
      image: STATIC_DATA[index]?.image || Images.slide1, // keep your static images
    }))
    : STATIC_DATA;


  const SLIDES = [
    { ...DATA[DATA.length - 1], id: 'cloned-last' },
    ...DATA,
    { ...DATA[0], id: 'cloned-first' },
  ];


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

  const activeIndicator = (currentIndex - 1 + DATA.length) % DATA.length;

  return (
    <View style={localStyles.container}>
      {/* Local Background Styling */}
      <View style={localStyles.bgContainer}>
        <View style={localStyles.bgWhite} />
        <View style={localStyles.bgOrange} />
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
          <View style={welcomeStyles.slide}>
            <SafeAreaView style={welcomeStyles.safeArea}>
              <View style={welcomeStyles.textContainer}>
                <Text style={welcomeStyles.titleOnboarding}>{item.title}</Text>
                <Text style={welcomeStyles.quote}>{item.quote}</Text>
              </View>

              <View style={welcomeStyles.imageWrapperOnboarding}>
                <View style={welcomeStyles.imageCard}>
                  <Image source={item.image} style={welcomeStyles.imageOnboarding} resizeMode="cover" />
                </View>
              </View>

              <View style={welcomeStyles.footerSpacer} />
            </SafeAreaView>
          </View>
        )}
      />

      <View style={welcomeStyles.fixedFooter}>
        <View style={welcomeStyles.indicatorContainer}>
          {DATA.map((_: any, i: number) => (
            <View key={i} style={[welcomeStyles.dot, activeIndicator === i && welcomeStyles.activeDot]} />
          ))}
        </View>

        <OnboardingButton
          title="Access Portal"
          onPress={() => navigation.navigate('Signin')}
        />
      </View>
    </View>
  );
}

// Only the background-specific styles are kept here
const localStyles = StyleSheet.create({
  container: { flex: 1 },
  bgContainer: { ...StyleSheet.absoluteFillObject, zIndex: -1 },
  bgWhite: { flex: 1, backgroundColor: Colors.white },
  bgOrange: { flex: 1, backgroundColor: Colors.primaryLight },
});