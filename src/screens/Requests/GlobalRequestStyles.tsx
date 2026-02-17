import { StyleSheet } from 'react-native';
import { Colors, Typography } from '../../constants/Theme';

export const globalRequestStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  mainContainer: {
    flex: 1,
  },
  listWrapper: {
    flex: 1,paddingBottom: 0
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  lightCreateBtn: {
    backgroundColor: Colors.darkBtn,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  lightCreateBtnText: { 
    color: Colors.white, 
    fontSize: 12, 
    fontFamily: Typography.fontBold,
  },
  iconButton: {
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemInner: {
    padding: 20,
    backgroundColor: Colors.cardBg,
  },
  section: { marginBottom: 12 },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 6 
  },
  rowInner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4 
  },
  divider: { 
    height: 1, 
    backgroundColor: Colors.border, 
    marginTop: 8 
  },
  label: { 
    fontSize: 13, 
    fontFamily: Typography.fontBold, 
    color: Colors.textPrimary 
  },
  idValue: { 
    fontSize: 13, 
    fontFamily: Typography.fontExtraBold, 
    color: Colors.skyblue, 
  },
  valueText: { 
    fontSize: 13, 
    fontFamily: Typography.fontMedium, 
    color: Colors.textSecondary 
  },
  inlineContainer: { 
    fontSize: 13, 
    lineHeight: 20,
    fontFamily: Typography.fontFamily 
  },
  seeMoreLink: { 
    color: Colors.primary, 
    fontFamily: Typography.fontBold 
  },
  cardFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 8 
  },
  dateRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  statusBadge: { 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 6 
  },
  statusLabel: { 
    fontSize: 10, 
    fontFamily: Typography.fontExtraBold, 
    textTransform: 'uppercase' 
  },
});