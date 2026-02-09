import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar, 
  TouchableOpacity, 
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useStudentListQuery } from '../apis/queries';
import { Colors, Typography } from '../constants/Theme';

const StudentItem = ({ item }: { item: any }) => {
  const navigation = useNavigation<any>();

  const cleanName = item.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim() || "Unnamed Student";
  const isMale = item.GENDER?.toLowerCase() === 'male';
  const genderColor = isMale ? '#0288D1' : '#3f8a5c'; 
  const genderBg = isMale ? '#E3F2FD' : '#e4fcee';

  return (
    <TouchableOpacity 
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => {
         navigation.navigate('StudentDetails', { student: item  });
      }}
    >
      <View style={styles.cardHeader}>
        {/* ID Badge at the start */}
        <View style={styles.idBadge}>
           <Text style={styles.idValue}>ID: {item.Student_id}</Text>
        </View>
        
        {/* Gender Badge */}
        <View style={[styles.genderBadge, { backgroundColor: genderBg }]}>
          <Text style={[styles.genderText, { color: genderColor }]}>
            {item.GENDER?.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.avatarRow}>
          <View style={styles.iconCircle}>
            <FontAwesome5 name="user-graduate" size={20} color={Colors.textPrimary} />
          </View>
          <View style={styles.nameWrapper}>
            <Text style={styles.label}>STUDENT NAME</Text>
            <Text style={styles.studentName} numberOfLines={1}>{cleanName}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.viewProfileBox}>
          <Text style={styles.viewProfileText}>View Full Profile</Text>
          <Feather name="arrow-right" size={16} color={Colors.skyblue} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function StudentListScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useStudentListQuery();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <InternalHeader title="Students" onBackPress={() => navigation.goBack()} />

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.skyblue} />
        </View>
      ) : (
        <FlatList
          data={data || []}
          keyExtractor={(item) => item.Student_id.toString()}
          renderItem={({ item }) => <StudentItem item={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.skyblue} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="account-off-outline" size={60} color={Colors.border} />
              <Text style={styles.emptyText}>No students found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 110 : 110, 
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  idBadge: {
    backgroundColor:Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  idValue: {
    fontSize: 13,
    fontFamily: Typography.fontBold,
    color: Colors.primary,
  },
  genderBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  genderText: {
    fontSize: 11,
    fontFamily: Typography.fontBold,
  },
  cardBody: {
    marginBottom: 16,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#E1F5FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  nameWrapper: {
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontFamily: Typography.fontBold,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  studentName: {
    fontSize: 18,
    fontFamily: Typography.fontBold,
    color: Colors.portaltext,
  },
  cardFooter: {
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F3F5',
  },
  viewProfileBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewProfileText: {
    fontSize: 14,
    fontFamily: Typography.fontMedium,
    color: Colors.skyblue,
  },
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
});