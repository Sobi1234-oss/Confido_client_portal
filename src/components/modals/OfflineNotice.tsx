import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
  StatusBar,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";

const { width } = Dimensions.get("window");
const STATUS_BAR_HEIGHT = Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 0;

export const OfflineBanner = () => {
  const [status, setStatus] = useState<"none" | "offline" | "online">("none");
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      // Production Check: strictly check for false, ignore 'null' during initial load
      const isActuallyOffline = state.isConnected === false || state.isInternetReachable === false;

      if (isActuallyOffline) {
        setStatus("offline");
        showBanner();
      } else if (status === "offline" && state.isConnected) {
        // Only show 'online' if we were previously offline
        setStatus("online");
        // Give the user 2 seconds of green "Back Online" before hiding
        setTimeout(() => {
          hideBanner();
        }, 2000);
      }
    });

    return () => unsubscribe();
  }, [status]);

  const showBanner = () => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  };

  const hideBanner = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      })
    ]).start(() => {
      setStatus("none");
    });
  };

  if (status === "none") return null;

  const isSuccess = status === "online";

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
          // Change color to Green when internet returns
          backgroundColor: isSuccess ? "#10B981" : "#0F0F0F", 
          borderColor: isSuccess ? "#059669" : "#272727",
        },
      ]}
    >
      <View style={styles.content}>
        <View style={[
          styles.indicator, 
          { backgroundColor: isSuccess ? "#D1FAE5" : "#AAAAAA" }
        ]} />
        <Text style={styles.text}>
          {isSuccess 
            ? "Your internet connection was restored" 
            : "No internet connection. Using offline mode."}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: STATUS_BAR_HEIGHT,
    width: width,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    
    // Premium Shadow
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    zIndex: 99999,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 10,
  },
  text: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
});