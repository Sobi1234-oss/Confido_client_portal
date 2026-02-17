import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  Platform,
  StatusBar
} from 'react-native';
import Icons from '../../constants/icons'; 
import Images from '../../constants/Images'; 
import { Colors, Typography } from '../../constants/Theme';
import { useTenantConfigQuery } from '../../apis/queries';
import { ACTIVE_TENANT_ID } from '../../apis/tenantConfig';
interface HomeHeaderProps {
  navigation?: any;
  onMenuPress: () => void;
  notificationCount?: number;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({
  navigation,
  onMenuPress,
  notificationCount = 0
}) => {
   const { data: configData } = useTenantConfigQuery(ACTIVE_TENANT_ID);
  const logoUrl = configData?.logo_url;
  return (
    <View style={styles.externalWrapper}>
      <View style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.header}>
          
          {/* Logo Section - Uses flex to stay responsive */}
          <View style={styles.logoWrapper}>
            <Image
              source={ logoUrl ? { uri: logoUrl } : Images.offlinelogo} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Center Section - Uses flex: 2 to ensure it has the most space */}
          <View style={styles.centerContainer}>
            <Text style={styles.portalText} numberOfLines={1}>
              Client Portal
            </Text>
          </View>

          {/* Icons Section - Fixed width to prevent jumping */}
          <View style={styles.rightIconsContainer}>
            <TouchableOpacity 
              style={styles.notificationButton} 
              onPress={() => navigation?.navigate("NotificationScreen")}
            >
              <Image 
                source={Icons.bell} 
                style={styles.sideIcon} 
                resizeMode="contain" 
              />
              {notificationCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
              <Image 
                source={Icons.bars} 
                style={styles.sideIcon} 
                resizeMode="contain" 
              />
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  externalWrapper: {
    backgroundColor:Colors.white, 
  },
  safeArea: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15, // Reduced slightly for better small-screen fit
    ...Platform.select({
      ios: {
        paddingTop: 60, 
      },
      android: {
        paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 35 : 55,
      },
    }),
    paddingBottom: 25, 
    width: '100%',
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  logoWrapper: {
    flex: 1, // Shrinks/Grows based on space
    alignItems: 'flex-start',
  },
  logoImage: {
    width: '100%', // Makes the image responsive to its container
    maxWidth: 90, 
    height: 40,
  },
  centerContainer: {
    flex: 2, // Gives the center text more priority
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalText: {
    fontSize: 20, // Reduced slightly for better responsiveness
    color:Colors.portaltext,
    textAlign: 'center',
    marginTop: 17,
    fontFamily: Typography.fontBold,
  },
  rightIconsContainer: {
    flex: 1, // Matches the logo side for perfect centering
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',marginTop:10,
  },
  menuButton: {
    padding: 5,
    marginLeft: 5,
  },
  sideIcon: {
    width: 22,
    height: 22,
    tintColor: '#666666',
  },
  notificationButton: { 
    position: 'relative', 
    padding: 5 
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: 'red',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'white',
    elevation: 3,
  },
  badgeText: { 
    color: 'white', 
    fontSize: 8, 
    fontWeight: 'bold' 
  },
});

export default HomeHeader;