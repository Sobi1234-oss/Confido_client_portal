import { StyleSheet, Platform, Dimensions } from 'react-native';
import { Colors, Typography } from './Theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const scale = SCREEN_WIDTH / 375;

export const GlobalStyles = StyleSheet.create({
  // Container Styles
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16 * scale,
    paddingBottom: Platform.OS === 'ios' ? 110 : 120,
  },

  // Card Styles
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18 * scale,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E8ED',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scale,
  },
  cardBody: {
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F5',
  },

  // Badge & Label Styles
  idBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: 10 * scale,
    paddingVertical: 5 * scale,
    borderRadius: 8,
  },
  idValue: {
    fontSize: Math.max(12, 13 * scale),
    fontFamily: Typography.fontBold,
    color: Colors.primary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontFamily: Typography.fontBold,
  },
  label: {
    fontSize: 10 * scale,
    fontFamily: Typography.fontBold,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },

  // Typography
  mainTitle: {
    fontSize: Math.max(18, 20 * scale),
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
  },
  subTitle: {
    fontSize: Math.max(13, 14 * scale),
    fontFamily: Typography.fontMedium,
    color: Colors.textSecondary,
  },
  footerLinkText: {
    fontSize: 14,
    fontFamily: Typography.fontMedium,
    color: Colors.skyblue,
  },

  // List Empty Styles
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.textSecondary,
    fontFamily: Typography.fontMedium,
  },

  // Details Page Specific Divider
  divider: {
    height: 1.5,
    backgroundColor: '#F1F5F9',
    marginVertical: 20 * scale,
  },

  // Tab Bar Styles
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginTop: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  activeTabItem: {
    borderBottomWidth: 3,
    borderBottomColor: Colors.primary,
  },
});