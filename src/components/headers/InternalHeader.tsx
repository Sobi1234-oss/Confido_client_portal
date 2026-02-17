import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  Platform,
  StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

interface InternalHeaderProps {
  title: string;
  onBackPress: () => void;
  onSearchPress?: () => void;
  showSearch?: boolean;
}

const InternalHeader: React.FC<InternalHeaderProps> = ({
  title,
  onBackPress,
  onSearchPress,
  showSearch = true,
}) => {
  return (
    <View style={styles.externalWrapper}>
      <View style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.header}>
          
          {/* Left Section: Back Button */}
          <View style={styles.sideContainer}>
            <TouchableOpacity 
              onPress={onBackPress} 
              style={styles.iconButton}
              activeOpacity={0.7}
            >
              <Feather name="chevron-left" size={26} color="#333333" />
            </TouchableOpacity>
          </View>

          {/* Center Section: Title */}
          <View style={styles.centerContainer}>
            <Text style={styles.titleText} numberOfLines={1}>
              {title}
            </Text>
          </View>

          {/* Right Section: Search Button */}
          <View style={[styles.sideContainer, { alignItems: 'flex-end' }]}>
            {showSearch ? (
              <TouchableOpacity 
                onPress={onSearchPress} 
                style={styles.iconButton}
                activeOpacity={0.7}
              >
                <Feather name="search" size={20} color="#666666" />
              </TouchableOpacity>
            ) : (
              <View style={styles.iconButton} /> 
            )}
          </View>

        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  externalWrapper: {
    backgroundColor: '#FFF5EC', 
  },
  safeArea: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 25, // Slightly reduced radius for smaller height feel
    borderBottomRightRadius: 25,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    ...Platform.select({
      ios: {
        // Reduced from 60 to 50
        paddingTop: 60, 
      },
      android: {
        // Reduced extra padding from 20 to 12
        paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 30,
      },
    }),
    // Reduced paddingBottom from 20 to 12
    paddingBottom: 15, 
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sideContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  centerContainer: {
    flex: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 17, // Dropped 1px for balance
    fontWeight: '700',
    color: '#333333',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  iconButton: {
    width: 38, // Reduced from 40 to 36
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default InternalHeader;