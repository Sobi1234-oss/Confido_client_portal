import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  SafeAreaView,
  StatusBar,
  Alert,
  StyleSheet,
  Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

// Components
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';
import PrimaryButton from '../../components/buttons/PrimaryButtons';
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
import SuccessModal from '../../components/SuccessModal';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

// --- TeacherRequestItem Component ---
const TeacherRequestItem = ({ item }: { item: any }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubExpanded, setIsSubExpanded] = useState(false);

  const isPending = item.status?.toLowerCase() === 'pending';
  const isRejected = item.status?.toLowerCase() === 'rejected';
  const isCancelled = item.status?.toLowerCase() === 'cancelled';
  const statusBg = isPending ? '#FFF3E0' : isRejected ? '#F5F5F5' : isCancelled ? '#F5F5F5' : '#E8F5E9';
  const statusText = isPending ? '#EF6C00' : isRejected ? '#ff0101' : isCancelled ? '#ff0101' : '#2E7D32';

  // Subscription Logic
  const subscription = item.subscription || "N/A";
  const shouldShowSubMore = subscription.length > 30;
  const displayedSub = isSubExpanded ? subscription : subscription.slice(0, 30);

  // Reason Logic
  const description = item.description || "No description provided.";
  const shouldShowSeeMore = description.length > 20;
  const displayedDescription = isExpanded ? description : description.slice(0, 20);

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.label, { fontSize: 12 * scale }]}>Request ID: </Text>
            <Text style={[styles.idValue, { fontSize: 14 * scale }]}>{item.id}</Text>
          </View>
          <View style={styles.rowInner}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText, fontSize: 10 * scale }]}>
                {item.status || 'Pending'}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { fontSize: 12 * scale }]}>
          Subscription:{" "}
          <Text style={[styles.valueText, { fontSize: 14 * scale, fontWeight: '400' }]}>
            {displayedSub}
            {!isSubExpanded && shouldShowSubMore ? "... " : " "}
            {shouldShowSubMore && (
              <Text
                style={localStyles.seeMoreText}
                onPress={() => setIsSubExpanded(!isSubExpanded)}
              >
                {isSubExpanded ? "See Less" : "See More"}
              </Text>
            )}
          </Text>
        </Text>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Student: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.student}</Text>
        </View>
        <View style={[styles.rowInner, { marginTop: 4 }]}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Current Teacher: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.current_teacher}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { fontSize: 12 * scale }]}>
          Reason:{" "}
          <Text style={[styles.valueText, { fontSize: 14 * scale, fontWeight: '400' }]}>
            {displayedDescription}
            {!isExpanded && shouldShowSeeMore ? "... " : " "}
            {shouldShowSeeMore && (
              <Text
                style={localStyles.seeMoreText}
                onPress={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? "See Less" : "See More"}
              </Text>
            )}
          </Text>
        </Text>
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function TeacherChangeScreen() {
  const navigation = useNavigation<any>();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedSubId, setSelectedSubId] = useState("");

  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  const { data: rawData, isLoading, refetch } = useTeacherChangeQuery();
  const { data: students } = useStudentListQuery();
  const { data: allSubscriptions } = useClientSubscriptionsQuery();
  const { data: subDetail, isLoading: isLoadingDetail } = useSubscriptionDetailQuery(tenantId, selectedSubId);
  const { mutate, isPending } = useCreateTeacherChangeMutation();


  // NEW MODAL STATE
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });

  // Sort logic: Move newest items to the top based on ID
  const sortedData = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => Number(b.id) - Number(a.id));
  }, [rawData]);

  const studentOptions = useMemo(() => {
    return students?.map((s: any) => ({
      label: s.STUDENT_NAME,
      value: String(s.Student_id)
    })) || [];
  }, [students]);

  const subscriptionOptions = useMemo(() => {
    if (!selectedStudentId || !allSubscriptions || !students) return [];
    const currentStudent = students.find((s: any) => String(s.Student_id) === selectedStudentId);
    if (!currentStudent) return [];

    const nameToMatch = currentStudent.STUDENT_NAME.split(' - ')[1]?.trim().toLowerCase()
      || currentStudent.STUDENT_NAME.trim().toLowerCase();

    return allSubscriptions
      .filter((sub: any) => sub.student?.trim().toLowerCase() === nameToMatch)
      .map((sub: any) => ({
        label: sub.course,
        value: String(sub.SUBSCRIPTION_ID)
      }));
  }, [selectedStudentId, allSubscriptions, students]);

  useEffect(() => {
    if (subscriptionOptions.length > 0) {
      setSelectedSubId(subscriptionOptions[0].value);
    } else {
      setSelectedSubId("");
    }
  }, [subscriptionOptions]);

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

  const handleCreateSave = (formData: any) => {
    if (!selectedSubId) {
      setSuccessModalConfig({ type: 'error', message: "Please select a valid subscription." });
      setSuccessModalVisible(true);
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
        setSelectedStudentId("");
        setSelectedSubId("");
        refetch();
        // Trigger Success Modal
        setSuccessModalConfig({ type: 'success', message: "Teacher change request submitted!" });
        setSuccessModalVisible(true);
      },
      onError: (err: any) => {
        const errorMsg = err.response?.data?.message || "Something went wrong.";
        // Trigger Error Modal
        setSuccessModalConfig({ type: 'error', message: errorMsg });
        setSuccessModalVisible(true);
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <UniversalCreateModal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setSelectedStudentId("");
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
        />

        <View style={[styles.topActions, { paddingHorizontal: 16 * scale }]}>
          <PrimaryButton
            title="Change Teacher"
            onPress={() => setIsCreateOpen(true)}
          />
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList
            data={sortedData}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }) => <TeacherRequestItem item={item} />}

          />
          <SuccessModal
        show={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        type={successModalConfig.type as any}
        message={successModalConfig.message}
      />
        </View>
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  seeMoreText: {
    color: '#6366F1',
    fontSize: 13 * scale,
    fontWeight: 'bold',
  }
});