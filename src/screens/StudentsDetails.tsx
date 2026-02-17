import React, { useMemo, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  FlatList,
  TouchableOpacity
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useClientSubscriptionsQuery } from '../apis/queries';
import { Colors, Typography } from '../constants/Theme';
import { GlobalStyles, scale } from '../constants/GlobalStyles';

export default function StudentDetailsScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { student } = route.params; 
  
  const { data: subscriptionData } = useClientSubscriptionsQuery();

  // State for expanding/collapsing course text
  const [expandedItems, setExpandedItems] = useState<number[]>([]);

  const toggleExpand = (index: number) => {
    setExpandedItems(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const activeSubscriptions = useMemo(() => {
    if (!student || !subscriptionData) return [];
    const currentName = student.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim().toLowerCase();
    return subscriptionData.filter((sub: any) => 
      sub.student?.trim().toLowerCase() === currentName
    );
  }, [student, subscriptionData]);

  const cleanName = student.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim();

  const SubscriptionItem = ({ item, index }: { item: any, index: number }) => {
    const isLong = item.course?.length > 50;
    const isExpanded = expandedItems.includes(index);
    const displayText = isLong && !isExpanded 
      ? `${item.course.substring(0, 50)}...` 
      : item.course;

    return (
      <View style={styles.courseItem}>
        <View style={styles.courseHeaderRow}>
          <View style={styles.blueDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.courseText}>{displayText}</Text>
            {isLong && (
              <TouchableOpacity onPress={() => toggleExpand(index)} style={styles.seeMoreContainer}>
                <Text style={styles.seeMoreText}>
                  {isExpanded ? 'See Less' : 'See More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  const ListHeader = () => (
    <View style={GlobalStyles.card}>
      {/* 1. Profile Section */}
      <View style={styles.horizontalHeader}>
        <View style={styles.leftColumn}>
          <View style={styles.avatarCircle}>
             <FontAwesome5 name="user-graduate" size={32 * scale} color={Colors.primary} />
          </View>
          <View style={GlobalStyles.idBadge}>
            <Text style={GlobalStyles.idValue}>ID: {student.Student_id}</Text>
          </View>
        </View>

        <View style={styles.rightColumn}>
          <Text style={GlobalStyles.mainTitle} numberOfLines={2}>{cleanName}</Text>
          
          <View style={styles.miniInfoRow}>
            <Feather name="users" size={16 * scale} color={Colors.primary} style={styles.miniIcon} />
            <View style={{ flex: 1 }}>
              <Text style={GlobalStyles.label}>CLIENT</Text>
              <Text style={styles.miniValue} numberOfLines={1}>{student.Client}</Text>
            </View>
          </View>

          <View style={[styles.miniInfoRow, { marginBottom: 0 }]}>
            <Feather name="info" size={16 * scale} color={Colors.primary} style={styles.miniIcon} />
            <View>
              <Text style={GlobalStyles.label}>GENDER</Text>
              <Text style={[styles.miniValue, { color: student.GENDER?.toLowerCase() === 'male' ? '#0288D1' : '#D81B60' }]}>
                {student.GENDER}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={GlobalStyles.divider} />

      {/* 2. Subscriptions Section */}
      <View style={styles.rowBetween}>
        <Text style={styles.sectionTitle}>Active Subscriptions</Text>
        <View style={styles.countBadge}>
            <Text style={styles.countText}>{activeSubscriptions.length}</Text>
        </View>
      </View>

      <View style={styles.subscriptionWrapper}>
        {activeSubscriptions.length > 0 ? (
          activeSubscriptions.map((item: any, index: number) => (
            <SubscriptionItem key={index} item={item} index={index} />
          ))
        ) : (
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="folder-open-outline" size={40 * scale} color="#CBD5E1" />
            <Text style={styles.noDataText}>No active subscriptions found</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={GlobalStyles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <InternalHeader title="Student Profile" onBackPress={() => navigation.goBack()} />

      <FlatList
        data={[]}
        renderItem={null}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={GlobalStyles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  horizontalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftColumn: {
    alignItems: 'center',
    marginRight: 16 * scale,
    width: '30%',
  },
  avatarCircle: {
    width: 70 * scale,
    height: 70 * scale,
    borderRadius: (70 * scale) / 2,
    backgroundColor: '#F0F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  rightColumn: {
    flex: 1,
  },
  miniInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  miniIcon: {
    marginRight: 10,
  },
  miniValue: {
    fontSize: Math.max(14, 15 * scale),
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
  },
  sectionTitle: {
    fontSize: 13 * scale,
    fontFamily: Typography.fontBold,
    color: Colors.textPrimary,
    textTransform: 'uppercase',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16 * scale,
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
    fontSize: 11 * scale,
  },
  courseItem: {
    backgroundColor: '#dceaf7',
    padding: 14 * scale,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  courseHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  blueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.skyblue,
    marginRight: 12,
    marginTop: 6,
  },
  courseText: {
    fontSize: Math.max(14, 15 * scale),
    fontFamily: Typography.fontMedium,
    color: '#1E293B',
    lineHeight: 20 * scale,
  },
  seeMoreContainer: {
    marginTop: 4,
  },
  seeMoreText: {
    color: Colors.primary,
    fontFamily: Typography.fontBold,
    fontSize: 12 * scale,
  },
  emptyBox: {
    padding: 30 * scale,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
  },
  noDataText: {
    fontSize: 13 * scale,
    color: '#94A3B8',
    marginTop: 10,
    fontStyle: 'italic',
  }
});