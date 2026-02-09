import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/Theme';
import { useSubscriptionDetailQuery } from '../../apis/queries';
import useAuthStore from '../../store/authStore';

interface Props { subscriptionId: number; }

export default function SubscriptionInfoTab({ subscriptionId }: Props) {
  const { user } = useAuthStore();
  const { data: detail, isLoading } = useSubscriptionDetailQuery(user?.tenant_id, subscriptionId);

  if (isLoading) return <ActivityIndicator style={{ marginTop: 50 }} color={Colors.primary} />;

  return (
    <ScrollView contentContainerStyle={{ padding: 15 }}>
      <View style={styles.profileCard}>
        <View style={styles.avatarSection}>
          <View style={styles.gradientCircle}>
            <Feather name="user" size={45} color={Colors.white} />
          </View>
        </View>
        <View style={styles.infoList}>
          <DetailRow label="Student Name" value={detail?.Name} />
          <DetailRow label="Course" value={detail?.Course} />
          <DetailRow label="Teacher" value={detail?.Teacher} />
          <DetailRow label="Session" value={detail?.Session} />
          <DetailRow label="Status" value={detail?.Status} isBadge />
        </View>
      </View>
    </ScrollView>
  );
}

const DetailRow = ({ label, value, isBadge }: { label: string; value?: string; isBadge?: boolean }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}:</Text>
    {isBadge ? (
      <View style={styles.badge}><Text style={styles.badgeText}>{value || 'N/A'}</Text></View>
    ) : (
      <Text style={styles.value}>{value || 'N/A'}</Text>
    )}
  </View>
);

const styles = StyleSheet.create({
  profileCard: { backgroundColor: Colors.white, borderRadius: 12, padding: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  avatarSection: { alignItems: 'center', marginBottom: 20 },
  gradientCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  infoList: { marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F8F9FA' },
  label: { color: '#777', fontSize: 13, fontFamily: Typography.fontMedium },
  value: { color: '#333', fontSize: 14, fontFamily: Typography.fontBold, flex: 1, textAlign: 'right', marginLeft: 10 },
  badge: { backgroundColor: '#E6F4EA', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#1E7E34', fontSize: 12, fontFamily: Typography.fontBold }
});