import React, { useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  FlatList
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useClientSubscriptionsQuery } from '../apis/queries';
import { Colors, Typography } from '../constants/Theme';

export default function StudentDetailsScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { student } = route.params; 
  
  const { data: subscriptionData } = useClientSubscriptionsQuery();

  const activeSubscriptions = useMemo(() => {
    if (!student || !subscriptionData) return [];
    const currentName = student.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim().toLowerCase();
    return subscriptionData.filter((sub: any) => 
      sub.student?.trim().toLowerCase() === currentName
    );
  }, [student, subscriptionData]);

  const cleanName = student.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim();

  const ListHeader = () => (
    <View style={styles.mainWhiteCard}>
      {/* 1. Profile Section */}
      <View style={styles.horizontalHeader}>
        <View style={styles.leftColumn}>
          <View style={styles.avatarCircle}>
             <FontAwesome5 name="user-graduate" size={36} color={Colors.primary} />
          </View>
          <View style={styles.idBadge}>
            <Text style={styles.idText}>ID: {student.Student_id}</Text>
          </View>
        </View>

        <View style={styles.rightColumn}>
          <Text style={styles.mainName} numberOfLines={2}>{cleanName}</Text>
          
          <View style={styles.miniInfoRow}>
            <Feather name="users" size={16} color={Colors.primary} style={styles.miniIcon} />
            <View>
              <Text style={styles.miniLabel}>CLIENT</Text>
              <Text style={styles.miniValue}>{student.Client}</Text>
            </View>
          </View>

          <View style={[styles.miniInfoRow, { marginBottom: 0 }]}>
            <Feather name="info" size={16} color={Colors.primary} style={styles.miniIcon} />
            <View>
              <Text style={styles.miniLabel}>GENDER</Text>
              <Text style={[styles.miniValue, { color: student.GENDER?.toLowerCase() === 'male' ? '#0288D1' : '#D81B60' }]}>
                {student.GENDER}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* 2. Subscriptions Section (Now inside the white card) */}
      <View style={styles.rowBetween}>
        <Text style={styles.sectionTitle}>Active Subscriptions</Text>
        <View style={styles.countBadge}>
            <Text style={styles.countText}>{activeSubscriptions.length}</Text>
        </View>
      </View>

      <View style={styles.subscriptionWrapper}>
        {activeSubscriptions.length > 0 ? (
          activeSubscriptions.map((item: any, index: number) => (
            <View key={index} style={styles.courseItem}>
              <View style={styles.blueDot} />
              <Text style={styles.courseText}>{item.course}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="folder-open-outline" size={40} color="#CBD5E1" />
            <Text style={styles.noDataText}>No active subscriptions found</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <InternalHeader title="Student Profile" onBackPress={() => navigation.goBack()} />

      <FlatList
        data={[]} // Keep empty because everything is in the Header
        renderItem={null}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: Colors.background, 
  },
  listContent: { 
    padding: 16,
    paddingBottom: 110, 
  },
  mainWhiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  horizontalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftColumn: {
    alignItems: 'center',
    marginRight: 24,
    width: 100,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  idBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  idText: {
    fontSize: 12,
    fontFamily: Typography.fontBold,
    color: '#FFF',
  },
  rightColumn: {
    flex: 1,
  },
  mainName: {
    fontSize: 22,
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
    marginBottom: 16,
    lineHeight: 28,
  },
  miniInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  miniIcon: {
    marginRight: 10,
  },
  miniLabel: {
    fontSize: 10,
    fontFamily: Typography.fontBold,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  miniValue: {
    fontSize: 16,
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
  },
  divider: {
    height: 1.5,
    backgroundColor: '#F1F5F9',
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: Typography.fontBold,
    color: Colors.textPrimary,
    textTransform: 'uppercase',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20, // Spacing before the subscription list starts
  },
  subscriptionWrapper: {
    width: '100%',
  },
  countBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    color: Colors.skyblue,
    fontFamily: Typography.fontBold,
    fontSize: 12,
  },
  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dceaf7',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  blueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.skyblue,
    marginRight: 14,
  },
  courseText: {
    fontSize: 15,
    fontFamily: Typography.fontMedium,
    color: '#1E293B',
  },
  emptyBox: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
  },
  noDataText: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 10,
    fontStyle: 'italic',
  }
});