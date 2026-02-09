import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  SafeAreaView, 
  StatusBar,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

// Components
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';

// Hooks & Store
import { 
  useTeacherChangeQuery, 
  useStudentListQuery, 
  useClientSubscriptionsQuery, 
  useSubscriptionDetailQuery 
} from '../../apis/queries';
import { useCreateTeacherChangeMutation } from '../../apis/mutations';
import useAuthStore from '../../store/authStore';

// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';

const TeacherRequestItem = ({ item }: { item: any }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const isRejected = item.status?.toLowerCase() === 'rejected';
  const isCancelled = item.status?.toLowerCase() === 'cancelled';
  const statusBg = isPending ? '#FFF3E0' : isRejected ? '#F5F5F5' : isCancelled ? '#F5F5F5' : '#E8F5E9';
  const statusText = isPending ? '#EF6C00' : isRejected ? '#ff0101' : isCancelled ? '#ff0101' : '#2E7D32';

  const description = item.description || "No description provided.";
  const shouldShowSeeMore = description.length > 50;
  const displayedDescription = isExpanded 
    ? description 
    : description.slice(0, 50) + (shouldShowSeeMore ? "..." : "");

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Request ID: </Text>
            <Text style={styles.idValue}>{item.id}</Text>
          </View>
          <View style={styles.rowInner}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText }]}>
                {item.status || 'Pending'}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Subscription: </Text>
          <Text style={styles.valueText}>{item.subscription}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Student: </Text>
          <Text style={styles.valueText}>{item.student}</Text>
        </View>
        <View style={[styles.rowInner, { marginTop: 4 }]}>
          <Text style={styles.label}>Current Teacher: </Text>
          <Text style={styles.valueText}>{item.current_teacher}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={styles.inlineContainer}>
          <Text style={styles.label}>Reason: </Text>
          <Text style={styles.valueText}>{displayedDescription}</Text>
          {shouldShowSeeMore && !isExpanded && (
            <Text style={styles.seeMoreLink} onPress={() => setIsExpanded(true)}> See More</Text>
          )}
        </Text>
      </View>
    </View>
  );
};

export default function TeacherChangeScreen() {
  const navigation = useNavigation<any>();
  
  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form Logic States
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedSubId, setSelectedSubId] = useState("");

  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  // Queries
  const { data, isLoading, refetch } = useTeacherChangeQuery();
  const { data: students } = useStudentListQuery();
  const { data: allSubscriptions } = useClientSubscriptionsQuery();
  const { data: subDetail, isLoading: isLoadingDetail } = useSubscriptionDetailQuery(tenantId, selectedSubId);
  const { mutate, isPending } = useCreateTeacherChangeMutation();

  // 1. Mapping Students for Dropdown
  const studentOptions = useMemo(() => {
    return students?.map((s: any) => ({
      label: s.STUDENT_NAME,
      value: String(s.Student_id)
    })) || [];
  }, [students]);

  // 2. Filter Subscriptions based on Student selection
  const subscriptionOptions = useMemo(() => {
    if (!selectedStudentId || !allSubscriptions || !students) return [];
    
    const currentStudent = students.find((s: any) => String(s.Student_id) === selectedStudentId);
    if (!currentStudent) return [];

    // Logical match based on student name after the ID dash
    const nameToMatch = currentStudent.STUDENT_NAME.split(' - ')[1]?.trim().toLowerCase();

    return allSubscriptions
      .filter((sub: any) => sub.student?.trim().toLowerCase() === nameToMatch)
      .map((sub: any) => ({
        label: sub.course,
        value: String(sub.SUBSCRIPTION_ID)
      }));
  }, [selectedStudentId, allSubscriptions, students]);

  // 3. Auto-select first subscription logic
  useEffect(() => {
    if (subscriptionOptions.length > 0) {
      setSelectedSubId(subscriptionOptions[0].value);
    } else {
      setSelectedSubId("");
    }
  }, [subscriptionOptions]);

  // 4. Fields Configuration for Universal Modal
  const fields = [
    {
      name: "STUDENT_ID",
      label: "Student",
      type: "select",
      required: true,
      options: studentOptions,
      value: selectedStudentId,
      onChange: (val: string) => setSelectedStudentId(val)
    },
    {
      name: "SUBSCRIPTION_ID",
      label: "Subscription",
      type: "select",
      required: true,
      options: subscriptionOptions,
      disabled: !selectedStudentId,
      value: selectedSubId,
      onChange: (val: string) => setSelectedSubId(val)
    },
    {
      name: "CURRENT_TEACHER",
      label: "Current Teacher",
      type: "text",
      disabled: true,
      value: subDetail?.Teacher || (isLoadingDetail ? "Loading..." : "N/A"),
    },
    {
      name: "DESCRIPTION",
      label: "Reason for Change",
      type: "textarea",
      required: true
    },
  ];

  // 5. Handle Save Logic
  const handleCreateSave = (formData: any) => {
    if (!selectedSubId) {
      Alert.alert("Error", "Please select a valid subscription.");
      return;
    }

    mutate({
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      SUBSCRIPTION_ID: selectedSubId,
      DESCRIPTION: formData.DESCRIPTION,
      CURRENT_TEACHER_STRING: subDetail?.Teacher, 
    }, {
      onSuccess: () => {
        setIsCreateOpen(false);
        // Reset local states
        setSelectedStudentId("");
        setSelectedSubId("");
        Alert.alert("Success", "Teacher change request submitted successfully!");
        refetch(); // Refresh the list automatically
      },
      onError: (err: any) => {
        const errorMsg = err.response?.data?.message || "Something went wrong.";
        Alert.alert("Submission Failed", errorMsg);
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* Universal Modal Integration */}
      <UniversalCreateModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setSelectedStudentId(""); // Reset when closing
        }}
        title="Teacher Change Request"
        fields={fields}
        onSave={handleCreateSave}
        isPending={isPending}
      />

      <View style={styles.mainContainer}>
        <InternalHeader 
          title="Teacher Change" 
          onBackPress={() => navigation.goBack()} 
          onSearchPress={() => {}}
        />

        <View style={styles.topActions}>
          <TouchableOpacity 
            style={styles.lightCreateBtn} 
            onPress={() => setIsCreateOpen(true)}
          >
  
            <Text style={styles.lightCreateBtnText}>Change Teacher</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={data}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }) => <TeacherRequestItem item={item} />}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}