import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar, 
  TouchableOpacity, 
  FlatList,
  RefreshControl,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import InternalHeader from '../components/headers/InternalHeader';
import { useStudentListQuery } from '../apis/queries';
import { Colors } from '../constants/Theme';
import { GlobalStyles, scale } from '../constants/GlobalStyles';

// Import your custom loader
import LoaderBar from '../components/LoaderBar';

const StudentItem = ({ item }: { item: any }) => {
  const navigation = useNavigation<any>();

  const cleanName = item.STUDENT_NAME?.replace(/^\d+\s*-\s*/, '').trim() || "Unnamed Student";
  const isMale = item.GENDER?.toLowerCase() === 'male';
  const genderColor = isMale ? '#0288D1' : '#3f8a5c'; 
  const genderBg = isMale ? '#E3F2FD' : '#e4fcee';

  return (
    <TouchableOpacity 
      activeOpacity={0.8}
      style={GlobalStyles.card}
      onPress={() => {
          navigation.navigate('StudentDetails', { student: item });
      }}
    >
      <View style={GlobalStyles.cardHeader}>
        <View style={GlobalStyles.idBadge}>
           <Text style={GlobalStyles.idValue}>ID: {item.Student_id}</Text>
        </View>
        
        <View style={[GlobalStyles.statusBadge, { backgroundColor: genderBg }]}>
          <Text style={[GlobalStyles.statusText, { color: genderColor }]}>
            {item.GENDER?.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={GlobalStyles.cardBody}>
        <View style={styles.avatarRow}>
          <View style={styles.iconCircle}>
            <FontAwesome5 name="user-graduate" size={20 * scale} color={Colors.primary} />
          </View>
          <View style={styles.nameWrapper}>
            <Text style={GlobalStyles.label}>STUDENT NAME</Text>
            <Text style={GlobalStyles.mainTitle} numberOfLines={1}>{cleanName}</Text>
          </View>
        </View>
      </View>

      <View style={GlobalStyles.cardFooter}>
        <View style={styles.viewProfileBox}>
          <Text style={GlobalStyles.footerLinkText}>View Full Profile</Text>
          <Feather name="arrow-right" size={16 * scale} color={Colors.skyblue} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function StudentListScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useStudentListQuery();

  return (
    <SafeAreaView style={GlobalStyles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <InternalHeader title="Students" onBackPress={() => navigation.goBack()} />

      <FlatList
        data={data || []}
        keyExtractor={(item) => item.Student_id.toString()}
        renderItem={({ item }) => <StudentItem item={item} />}
        contentContainerStyle={GlobalStyles.listContent}
        showsVerticalScrollIndicator={false}
        
        // MOVED LOADER HERE
        ListHeaderComponent={
          isLoading ? (
            <View style={styles.flatListLoader}>
              <LoaderBar />
            </View>
          ) : null
        }

        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={refetch} 
            tintColor="transparent" 
            colors={['transparent']} 
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={GlobalStyles.emptyContainer}>
              <MaterialCommunityIcons name="account-off-outline" size={60 * scale} color={Colors.border} />
              <Text style={GlobalStyles.emptyText}>No students found.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // New style for the loader inside the FlatList
  flatListLoader: {
    height: 4,
    width: '100%',
    marginBottom: 10, // Gives a little space before the first card
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 48 * scale,
    height: 48 * scale,
    borderRadius: 15,
    backgroundColor: '#F0F4FF', 
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15 * scale,
  },
  nameWrapper: {
    flex: 1,
  },
  viewProfileBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});