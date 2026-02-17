import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, 
  TouchableOpacity, SafeAreaView, StatusBar, Linking, Alert,ActivityIndicator
} from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import InternalHeader from '../../components/headers/InternalHeader';
import { useClientProfileQuery } from '../../apis/queries';
import { useUpdateClientMutation } from '../../apis/mutations';
import { Colors } from '../../constants/Theme';
import EditProfileModal from '../../components/modals/EditProfileModal';
import useAuthStore from '../../store/authStore';
import SuccessModal from '../../components/SuccessModal';
export default function ProfileScreen() {
  const navigation = useNavigation();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { data: client, isLoading, isError } = useClientProfileQuery();
  const updateMutation = useUpdateClientMutation();
  const authUser = useAuthStore((state) => state.user);
  

  // NEW MODAL STATE
const [successModalVisible, setSuccessModalVisible] = useState(false);
const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });
  if (isLoading) return <View style={styles.centered}><ActivityIndicator color={Colors.primary} /></View>;
  if (isError || !client) return <View style={styles.centered}><Text>Error loading profile</Text></View>;

  const handleSaveProfile = (formData: any) => {
    const payload = { ...formData, tenant_id: authUser?.tenant_id, client_id: authUser?.client_id };
    updateMutation.mutate(payload, {
     onSuccess: () => {
        setIsEditModalOpen(false);
        // Trigger Success Modal
        setSuccessModalConfig({ type: 'success', message: "Profile updated successfully!" });
        setSuccessModalVisible(true);
      },
      onError: (err: any) => {
        // Trigger Error Modal
        setSuccessModalConfig({ 
          type: 'error', 
          message: err?.message || "Update failed. Please try again." 
        });
        setSuccessModalVisible(true);
      }
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <InternalHeader title="Profile" onBackPress={() => navigation.goBack()} showSearch={false} />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Header Card */}
          <View style={styles.profileHeaderCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {client.avatar ? (
                <Image source={{ uri: client.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}><FontAwesome5 name="user-alt" size={32} color="#94A3B8" /></View>
              )}
            </View>

            <View style={styles.nameContainer}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.userName}>{client.client_name}</Text>
                <TouchableOpacity onPress={() => setIsEditModalOpen(true)} style={styles.iconEditCircle}>
                    <Feather name="edit-2" size={15} color="#FFF" />
                </TouchableOpacity>
              </View>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>{client.status}</Text>
              </View>
            </View>
          </View>

          {/* Wallet Card */}
          <View style={styles.walletCard}>
            <View>
              <Text style={styles.walletLabel}>Total Balance</Text>
              <Text style={styles.walletValue}>{client.currency} {client.ledger_balance}</Text>
            </View>
            <TouchableOpacity style={styles.payLinkBtn} onPress={() => Linking.openURL(client.online_payment_link)}>
              <Text style={styles.payLinkText}>Pay Now</Text>
              <Feather name="arrow-right" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Info Sections - All Fields from your initial screen */}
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

          <TouchableOpacity style={styles.logoutBtn}>
            <Feather name="log-out" size={18} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      <EditProfileModal 
        isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} 
        clientData={client} onSave={handleSaveProfile} isPending={updateMutation.isPending}
      />

      <SuccessModal
        show={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        type={successModalConfig.type as any}
        message={successModalConfig.message}
      />
    </View>
  );
}

const MenuRow = ({ icon, label, value, isLast }: any) => (
  <View style={[styles.menuRow, !isLast && styles.rowBorder]}>
    <View style={styles.menuLeft}>
      <View style={styles.iconContainer}><Feather name={icon} size={16} color="#64748B" /></View>
      <Text style={styles.menuLabel}>{label}</Text>
    </View>
    <Text style={styles.menuValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 40 },
  profileHeaderCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 20, borderRadius: 24, marginBottom: 20, borderWidth: 1, borderColor: '#F1F5F9', elevation: 2 },
  avatar: { width: 70, height: 70, borderRadius: 35 },
  avatarPlaceholder: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  nameContainer: { marginLeft: 15, flex: 1 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  iconEditCircle: { backgroundColor: '#334155', padding: 10, borderRadius: 12 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginTop: 6, alignSelf: 'flex-start' },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 6 },
  statusText: { color: '#64748B', fontSize: 12, fontWeight: '600' },
  walletCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 25 },
  walletLabel: { fontSize: 13, color: '#64748B' },
  walletValue: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginTop: 4 },
  payLinkBtn: { backgroundColor: '#0F172A', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, gap: 8 },
  payLinkText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  sectionContainer: { marginBottom: 25 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 12, marginLeft: 4 },
  infoCard: { backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 32, height: 32, backgroundColor: '#F8FAFC', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuLabel: { fontSize: 14, color: '#64748B' },
  menuValue: { fontSize: 14, color: '#334155', fontWeight: '600' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#FEE2E2', borderRadius: 16, marginTop: 10, gap: 10 },
  logoutText: { color: '#EF4444', fontWeight: 'bold', fontSize: 15 },
});