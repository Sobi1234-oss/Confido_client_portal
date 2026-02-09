import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Linking,
  Dimensions,
} from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import InternalHeader from '../../components/headers/InternalHeader';
import { useClientProfileQuery } from '../../apis/queries';
import { Colors } from '../../constants/Theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { data: client, isLoading, isError } = useClientProfileQuery();

  if (isLoading) return <View style={styles.centered}><Text style={styles.darkText}>Loading...</Text></View>;
  if (isError || !client) return <View style={styles.centered}><Text style={styles.darkText}>Error loading profile</Text></View>;

  return (
    <View style={styles.container}>
      {/* Ensures status bar icons are dark (battery, time, etc) */}
      <StatusBar barStyle="dark-content" />
      
      <SafeAreaView style={styles.safeArea}>
        <InternalHeader 
          title="Profile" 
          onBackPress={() => navigation.goBack()} 
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* 1. Profile Header - Now inside a White Box Card */}
          <View style={styles.profileHeaderCard}>
            <View style={styles.avatarWrapper}>
              {client.avatar ? (
                <Image source={{ uri: client.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <FontAwesome5 name="user-alt" size={32} color="#94A3B8" />
                </View>
              )}
              <TouchableOpacity style={styles.editIconBadge}>
                <Feather name="camera" size={12} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.nameContainer}>
              <Text style={styles.userName}>{client.client_name}</Text>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>{client.status}</Text>
              </View>
            </View>
          </View>

          {/* 2. Wallet Card */}
          <View style={styles.walletCard}>
            <View>
              <Text style={styles.walletLabel}>Total Balance</Text>
              <Text style={styles.walletValue}>{client.currency} {client.ledger_balance}</Text>
            </View>
            <TouchableOpacity 
              style={styles.payLinkBtn}
              onPress={() => Linking.openURL(client.online_payment_link)}
            >
              <Text style={styles.payLinkText}>Pay Now</Text>
              <Feather name="arrow-right" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* 3. Account Information */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionLabel}>ACCOUNT INFORMATION</Text>
            <View style={styles.infoCard}>
              <MenuRow icon="hash" label="Client ID" value={client.client_code} />
              <MenuRow icon="mail" label="Email Address" value={client.email || 'N/A'} />
              <MenuRow icon="clock" label="Current Shift" value={client.shift} />
              <MenuRow icon="map-pin" label="Location" value={`${client.city}, ${client.country}`} isLast />
            </View>
          </View>

          <View style={styles.sectionContainer}>
            <Text style={styles.sectionLabel}>SUBSCRIPTION</Text>
            <View style={styles.infoCard}>
              <MenuRow icon="calendar" label="Joined Date" value={client.registration_date} />
              <MenuRow icon="refresh-cw" label="Billing Cycle" value={client.fee_recurrence_type} isLast />
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutBtn}>
            <Feather name="log-out" size={18} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const MenuRow = ({ icon, label, value, isLast }: any) => (
  <View style={[styles.menuRow, !isLast && styles.rowBorder]}>
    <View style={styles.menuLeft}>
      <View style={styles.iconContainer}>
        <Feather name={icon} size={16} color="#64748B" />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
    </View>
    <Text style={styles.menuValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor:Colors.background }, // Light gray background for screen
  safeArea: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  darkText: { color: '#1E293B' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 40 },
  
  // The new White Box Card for the header
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    // Shadow for elevation
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#334155',
    padding: 5,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  nameContainer: { marginLeft: 15, flex: 1 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 6,
    alignSelf: 'flex-start'
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 6 },
  statusText: { color: '#64748B', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },

  walletCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 25,
  },
  walletLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  walletValue: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginTop: 4 },
  payLinkBtn: {
    backgroundColor: '#0F172A', // Dark button
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  payLinkText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },

  sectionContainer: { marginBottom: 25 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 12, marginLeft: 4, letterSpacing: 0.8 },
  infoCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  menuValue: { fontSize: 14, color: '#334155', fontWeight: '600' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    borderRadius: 16,
    marginTop: 10,
    gap: 10,
  },
  logoutText: { color: '#EF4444', fontWeight: 'bold', fontSize: 15 },
});