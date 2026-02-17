import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { 
  Feather, 
  MaterialCommunityIcons 
} from '@expo/vector-icons'; 
import { useClientProfileQuery } from "../../apis/queries";
import LoaderBar from '../LoaderBar';
const { width } = Dimensions.get('window');

const ClientProfileOverview = () => {
  const { data: client, isLoading, isError } = useClientProfileQuery();

  const displayData = isError || !client ? {
    client_name: "User Name",
    client_code: "0000",
    currency: "$",
    ledger_balance: "0.00",
    status: "Active",
    city: "Islamabad",
    fee_recurrence_type: "Monthly",
    registration_date: "2024-01-01",
    country: "Pakistan",
    online_payment_link: "https://google.com",
    profile_image: "https://i.pravatar.cc/150?u=fake" 
  } : client;

  if (isLoading) {
    return (
      <View style={[styles.card, styles.loadingCenter]}>
        {isLoading && <LoaderBar height={2} />}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {/* Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: displayData.profile_image }} 
            style={styles.profileImage} 
          />
          <View style={[styles.statusDot, { backgroundColor: displayData.status === 'Active' ? '#4CAF50' : '#FF9800' }]} />
        </View>

        <View style={styles.nameContainer}>
          <Text style={styles.clientName} numberOfLines={1}>{displayData.client_name}</Text>
          <Text style={styles.clientCode}>ID: {displayData.client_code}</Text>
        </View>

        <TouchableOpacity 
          style={styles.payButton}
          onPress={() => Linking.openURL(displayData.online_payment_link)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="credit-card-outline" size={width > 400 ? 18 : 16} color="#FFF" />
          <Text style={styles.payButtonText}>Pay</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatItem 
          icon={<Feather name="dollar-sign" size={width > 400 ? 15 : 13} color="#E91E63" />} 
          label="Balance" 
          value={`${displayData.currency}${displayData.ledger_balance}`} 
        />
        <View style={styles.verticalDivider} />
        <StatItem 
          icon={<Feather name="activity" size={width > 400 ? 15 : 13} color="#4CAF50" />} 
          label="Status" 
          value={displayData.status} 
        />
        <View style={styles.verticalDivider} />
        <StatItem 
          icon={<Feather name="map-pin" size={width > 400 ? 15 : 13} color="#03A9F4" />} 
          label="Location" 
          value={displayData.city} 
        />
      </View>

      {/* Compact Footer for Registration and Country */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Feather name="calendar" size={width > 400 ? 12 : 10} color="#9CA3AF" />
          <Text style={styles.footerLabel}>Joined: </Text>
          <Text style={styles.footerValue}>{displayData.registration_date}</Text>
        </View>
        <View style={styles.footerItem}>
          <Feather name="globe" size={width > 400 ? 12 : 10} color="#9CA3AF" />
          <Text style={styles.footerLabel}>Country: </Text>
          <Text style={styles.footerValue}>{displayData.country}</Text>
        </View>
      </View>
    </View>
  );
};
interface StatItemProps {
  icon: React.ReactNode; 
  label: string;
  value: string | number;
}
const StatItem = ({ icon, label, value }: StatItemProps) => (
  <View style={styles.statItem}>
    <View style={styles.statLabelRow}>
      {icon}
      <Text style={styles.statLabel}>{label}</Text>
    </View>
    <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18, 
    paddingHorizontal: 14,
    marginHorizontal: '4%', 
    marginVertical: 10,
    minHeight: 140, 
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  loadingCenter: {
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15, 
  },
  imageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: width > 400 ? 50 : 44, 
    height: width > 400 ? 50 : 44, 
    borderRadius: 25,
    backgroundColor: '#F3F4F6',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  nameContainer: {
    marginLeft: 12,
    flex: 1,
    justifyContent: 'center',
  },
  clientName: {
    fontFamily: 'Raleway-Bold',
    fontSize: width > 400 ? 16 : 14, 
    color: '#1A1A1A',
  },
  clientCode: {
    fontFamily: 'Raleway-Regular',
    fontSize: width > 400 ? 12 : 10,
    color: '#6B7280',
    marginTop: 2,
  },
  payButton: {
    backgroundColor: '#1A1A1A',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8, 
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  payButtonText: {
    fontFamily: 'Raleway-Bold',
    color: '#FFF',
    fontSize: width > 400 ? 13 : 11,
    marginLeft: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingVertical: 10, 
    paddingHorizontal: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  statLabel: {
    fontFamily: 'Raleway-Regular',
    fontSize: width > 400 ? 11 : 9,
    color: '#9CA3AF',
    marginLeft: 3,
  },
  statValue: {
    fontFamily: 'Raleway-Bold',
    fontSize: width > 400 ? 13 : 11,
    color: '#374151',
  },
  verticalDivider: {
    width: 1,
    height: '70%', 
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingHorizontal: 4,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerLabel: {
    fontFamily: 'Raleway-Regular',
    fontSize: width > 400 ? 11 : 9,
    color: '#9CA3AF',
    marginLeft: 5,
  },
  footerValue: {
    fontFamily: 'Raleway-SemiBold',
    fontSize: width > 400 ? 11 : 9,
    color: '#6B7280',
  },
});

export default ClientProfileOverview;