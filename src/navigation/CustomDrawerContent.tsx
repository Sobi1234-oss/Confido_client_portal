import React, { useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography } from '../constants/Theme';
import useAuthStore from '../store/authStore';
import Icons from '../constants/icons';
import Constants from 'expo-constants';
import { useTenantConfigQuery } from '../apis/queries';
import { ACTIVE_TENANT_ID } from '../apis/tenantConfig';
import Images from '../constants/Images';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

export default function CustomDrawerContent(props: any) {
  const { user, logout } = useAuthStore();
  const insets = useSafeAreaInsets();
  const isNavigating = useRef(false); // Guard to prevent double taps

  const activeRoute = props.state.routes[props.state.index]?.name;
  const displayUserName = user?.first_name || user?.user_name || "Guest User";
  const displayUserEmail = user?.email || "client@portal.com";
  
   const { data: configData } = useTenantConfigQuery(ACTIVE_TENANT_ID);
    const logoUrl = configData?.logo_url;
  /**
   * NAVIGATION GUARD (The "e.prevent" logic for Mobile)
   */
  const navigateTo = (stackName: string, screenName: string) => {
    if (isNavigating.current) return;
    isNavigating.current = true;

    props.navigation.closeDrawer();

    // Smooth delay allows Drawer to finish closing before Stack transition
    setTimeout(() => {
      props.navigation.navigate('HomeDrawer', {
        screen: stackName,
        params: { screen: screenName },
      });
      isNavigating.current = false;
    }, 250);
  };

  const NavButton = ({ label, icon, stack, screen, isFocused }: any) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={(e) => {
        // Equivalent to e.preventDefault / stopPropagation in RN
        e.stopPropagation?.();
        navigateTo(stack, screen);
      }}
      style={[
        styles.navButton,
        isFocused && styles.navButtonActive
      ]}
    >
      <View style={styles.navButtonContent}>
        {isFocused && <View style={styles.activeBar} />}

        <Image
          source={icon}
          style={[
            styles.icon,
            {
              tintColor: isFocused ? Colors.primary : Colors.textSecondary,
              opacity: isFocused ? 1 : 0.6
            }
          ]}
        />
        <Text style={[
          styles.navLabel,
          {
            color: isFocused ? Colors.primary : Colors.textSecondary,
            fontFamily: isFocused ? Typography.fontBold : (Typography.regular || 'System')
          }
        ]}>
          {label}
        </Text>
      </View>

      {isFocused && (
        <MaterialCommunityIcons name="chevron-right" size={18 * scale} color={Colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.white }}>
      {/* HEADER SECTION */}
      <Animated.View
        entering={FadeInDown.duration(600)}
        style={[
          styles.profileHeader,
          { paddingTop: insets.top > 0 ? insets.top + 15 * scale : 40 * scale }
        ]}
      >
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => props.navigation.closeDrawer()}
        >
          <MaterialCommunityIcons name="close" size={24 * scale} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.avatarContainer}>
          <View style={styles.avatarShadow}>
            <Image
              source={ logoUrl ? { uri: logoUrl } : Images.offlinelogo} 
              style={styles.avatar}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.userName}>{displayUserName}</Text>
          <Text style={styles.userEmail}>{displayUserEmail}</Text>
        </View>
      </Animated.View>

      {/* NAVIGATION SECTION */}
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>EXPLORE</Text>
          <Animated.View entering={FadeInLeft.delay(200).duration(500)} style={styles.drawerList}>

            <NavButton
              label="Home"
              icon={Icons.home}
              stack="HomeTab"
              screen="HomeMain"
              isFocused={activeRoute === 'HomeTab'}
            />

            <NavButton
              label="Requests Management"
              icon={Icons.request}
              stack="Requests"
              screen="RequestsMain"
              isFocused={activeRoute === 'Requests'}
            />

            <NavButton
              label="Billing Management"
              icon={Icons.billing}
              stack="Billing"
              screen="BillingMain"
              isFocused={activeRoute === 'Billing'}
            />

            <NavButton
              label="Account Profile"
              icon={Icons.profile}
              stack="Profile"
              screen="Profile"
              isFocused={activeRoute === 'Profile'}
            />

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>RESOURCES</Text>

            <NavButton
              label="Student Directory"
              icon={Icons.profile}
              stack="HomeTab"
              screen="StudentList"
              isFocused={false}
            />

            <NavButton
              label="Manage Subscription"
              icon={Icons.billing}
              stack="HomeTab"
              screen="Subscription"
              isFocused={false}
            />
            <View style={styles.versionContainer}>
              <Text style={styles.versionText}>
                App Version {Constants.expoConfig?.version || '1.0.0'}
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </View>

      {/* FOOTER SECTION */}
      <Animated.View
        entering={FadeInDown.delay(400)}
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 20 * scale) }
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.logoutButton}
          onPress={() => logout()}
        >
          <MaterialCommunityIcons name="logout-variant" size={20 * scale} color={Colors.textSecondary} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { paddingVertical: 10 * scale },
  profileHeader: {
    paddingBottom: 25 * scale,
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 30 * scale,
    borderBottomRightRadius: 30 * scale,
  }, versionContainer: {
    marginTop: 20 * scale,
    paddingHorizontal: 25 * scale,
    paddingBottom: 10 * scale,
    alignItems: 'flex-start', // Aligns with the section titles
  },
  versionText: {
    fontSize: 13 * scale,
    fontFamily: Typography.fontBold || 'System',
    color: Colors.textSecondary,
    opacity: 0.5,
    letterSpacing: 0.5,
  },
  closeButton: { position: 'absolute', right: 20 * scale, top: 50 * scale, zIndex: 10 },
  avatarContainer: { marginBottom: 12 * scale },
  avatarShadow: {
    width: 80 * scale, height: 80 * scale, borderRadius: 40 * scale,
    backgroundColor: Colors.white,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 5, elevation: 8,
  },
  avatar: { width: 45 * scale, height: 45 * scale },
  textContainer: { alignItems: 'center' },
  userName: { fontFamily: Typography.fontBold, fontSize: 18 * scale, color: Colors.white },
  userEmail: { fontSize: 12 * scale, color: 'rgba(255,255,255,0.7)', marginTop: 2 * scale },

  sectionTitle: {
    fontSize: 10 * scale,
    fontFamily: Typography.fontBold,
    color: Colors.textSecondary,
    opacity: 0.4,
    marginLeft: 25 * scale,
    marginBottom: 8 * scale,
    letterSpacing: 1.5,
  },
  drawerList: { paddingHorizontal: 15 * scale },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12 * scale,
    paddingHorizontal: 16 * scale,
    borderRadius: 15 * scale,
    marginBottom: 5 * scale,
  },
  navButtonActive: {
    backgroundColor: '#F4F9FF',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  navButtonContent: { flexDirection: 'row', alignItems: 'center' },
  activeBar: {
    position: 'absolute',
    left: -16 * scale,
    width: 4 * scale,
    height: 18 * scale,
    backgroundColor: Colors.primary,
    borderTopRightRadius: 4 * scale,
    borderBottomRightRadius: 4 * scale,
  },
  navLabel: { fontSize: 15 * scale, marginLeft: 20 * scale },
  icon: { width: 20 * scale, height: 20 * scale, resizeMode: 'contain' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 15 * scale, marginHorizontal: 10 * scale },
  footer: { paddingHorizontal: 20 * scale, paddingTop: 15 * scale, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 14 * scale,
    height: 52 * scale,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  logoutText: { color: Colors.textSecondary, fontFamily: Typography.fontBold, fontSize: 15 * scale, marginLeft: 10 * scale },
});