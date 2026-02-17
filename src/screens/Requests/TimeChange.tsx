import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  SafeAreaView, 
  StatusBar,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';
import UniversalEditModal from '../../components/modals/UniversalEditModal'; 
import { 
  useTimeChangeQuery,
  useStudentListQuery, 
  useClientSubscriptionsQuery, 
  useSubscriptionDetailQuery,
  useSessionsQuery 
} from '../../apis/queries';
import { useTimeChangeMutations } from '../../apis/mutations';
import useAuthStore from '../../store/authStore';
import { globalRequestStyles as styles } from './GlobalRequestStyles';
import PrimaryButton from '../../components/buttons/PrimaryButtons';
import SuccessModal from '../../components/SuccessModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

// Helper for matching
const normalize = (v = "") => String(v).toLowerCase().replace(/\s+/g, " ").trim();

// --- TimeRequestItem Component ---
const TimeRequestItem = ({ item, onEdit }: { item: any, onEdit: (item: any) => void }) => {
  const [isReasonExpanded, setIsReasonExpanded] = useState(false);
  const [isSubExpanded, setIsSubExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const isApproved = item.status?.toLowerCase() === 'approved';
  const statusBg = isPending ? '#FFF3E0' : isApproved ? '#E8F5E9' : '#F5F5F5';
  const statusText = isPending ? '#EF6C00' : isApproved ? '#2E7D32' : '#ff0101';

  // Subscription Logic (30 chars)
  const subscription = item.subscription || "N/A";
  const shouldShowSubMore = subscription.length > 30;
  const displayedSub = isSubExpanded ? subscription : subscription.slice(0, 30);

  // Reason Logic (50 chars)
  const description = item.description || "No reason provided.";
  const shouldShowReasonMore = description.length > 50;
  const displayedDescription = isReasonExpanded ? description : description.slice(0, 50);

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.label, { fontSize: 12 * scale }]}>Request ID: </Text>
            <Text style={[styles.idValue, { fontSize: 14 * scale }]}>{item.id}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText, fontSize: 10 * scale }]}>{item.status}</Text>
            </View>
            <TouchableOpacity onPress={() => onEdit(item)} style={{ padding: 4 }}>
              <Feather name="edit-3" size={16 * scale} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        {/* Student Row */}
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Student: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.student}</Text>
        </View>
        
        {/* Subscription with INLINE See More */}
        <View style={{ marginTop: 6 }}>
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
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontSize: 10 * scale, color: '#9CA3AF' }]}>Current</Text>
            <Text style={[styles.valueText, { fontSize: 13 * scale }]}>{item.current_session}</Text>
          </View>
          <Feather name="arrow-right" size={14 * scale} color="#6366F1" style={{ marginHorizontal: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontSize: 10 * scale, color: '#9CA3AF' }]}>New</Text>
            <Text style={[styles.valueText, { fontSize: 13 * scale, fontWeight: '700', color: '#374151' }]}>{item.new_session}</Text>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      {/* Reason with INLINE See More */}
      <View style={styles.section}>
        <Text style={[styles.label, { fontSize: 12 * scale }]}>
          Reason:{" "}
          <Text style={[styles.valueText, { fontSize: 14 * scale, fontWeight: '400' }]}>
            {displayedDescription}
            {!isReasonExpanded && shouldShowReasonMore ? "... " : " "}
            {shouldShowReasonMore && (
              <Text 
                style={localStyles.seeMoreText} 
                onPress={() => setIsReasonExpanded(!isReasonExpanded)}
              >
                {isReasonExpanded ? "See Less" : "See More"}
              </Text>
            )}
          </Text>
        </Text>
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function TimeChangeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [editInitialData, setEditInitialData] = useState<any>({});

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedSubId, setSelectedSubId] = useState("");
  const [selectedNewSessionId, setSelectedNewSessionId] = useState("");
  const [reason, setReason] = useState("");

  const { data: rawData, isLoading: isListLoading, refetch } = useTimeChangeQuery();
  const { data: students } = useStudentListQuery();
  const { data: allSubscriptions } = useClientSubscriptionsQuery();
  const { data: sessions } = useSessionsQuery(user?.tenant_id);
  const { data: subDetail, isLoading: isLoadingDetail } = useSubscriptionDetailQuery(user?.tenant_id, selectedSubId);
  
  const { createMutation, updateMutation } = useTimeChangeMutations();
  
  // NEW MODAL STATE
const [successModalVisible, setSuccessModalVisible] = useState(false);
const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });

  // Sort data so the newest items (highest ID) are always at the top
  const sortedListData = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => Number(b.id) - Number(a.id));
  }, [rawData]);

  const studentOptions = useMemo(() => students?.map(s => ({
    label: s.STUDENT_NAME,
    value: String(s.Student_id)
  })) || [], [students]);

  const subscriptionOptions = useMemo(() => {
    if (!selectedStudentId || !allSubscriptions || !students) return [];
    const currentStudent = students.find(s => String(s.Student_id) === selectedStudentId);
    if (!currentStudent) return [];
    const nameParts = currentStudent.STUDENT_NAME.split(' - ');
    const nameToMatch = (nameParts.length > 1 ? nameParts[1] : nameParts[0]).trim().toLowerCase();
    return allSubscriptions
      .filter((sub: any) => sub.student?.trim().toLowerCase() === nameToMatch)
      .map((sub: any) => ({
        label: sub.course,
        value: String(sub.SUBSCRIPTION_ID)
      }));
  }, [selectedStudentId, allSubscriptions, students]);

  const sessionOptions = useMemo(() => sessions?.map((sess: any) => ({
    label: sess.session_label,
    value: String(sess.session_id) 
  })) || [], [sessions]);

  useEffect(() => {
    if (subscriptionOptions.length > 0) {
      setSelectedSubId(subscriptionOptions[0].value);
    } else {
      setSelectedSubId("");
    }
  }, [subscriptionOptions]);

  const handleEditPress = (item: any) => {
    setSelectedRow(item);
    const matchedSession = sessions?.find(s => s.session_label === item.new_session);
    setEditInitialData({
      STUDENT_NAME: item.student,
      COURSE_NAME: item.subscription,
      NEW_SESSION_ID: matchedSession ? String(matchedSession.session_id) : "",
      DESCRIPTION: item.description || ""
    });
    setIsEditOpen(true);
  };

  const handleUpdate = (formData: any) => {
    const matchedStudent = students?.find(s => normalize(s.STUDENT_NAME).includes(normalize(selectedRow.student)));
    const matchedSub = allSubscriptions?.find(sub => sub.course === selectedRow.subscription);

    updateMutation.mutate({
      TENANT_ID: user?.tenant_id,
      CLIENT_ID: user?.client_id,
      TIME_CHANGE_ID: selectedRow?.id,
      STUDENT_ID: matchedStudent?.Student_id,
      SUBSCRIPTION_ID: matchedSub?.SUBSCRIPTION_ID,
      NEW_SESSION_ID: formData.NEW_SESSION_ID,
      DESCRIPTION: formData.DESCRIPTION,
      STATUS: selectedRow?.status || 'Pending'
    }, {
      onSuccess: () => {
      setIsEditOpen(false);
      refetch();
      // Trigger Success Modal
      setSuccessModalConfig({ type: 'success', message: "Time change request updated successfully!" });
      setSuccessModalVisible(true);
    },
    onError: (err: any) => {
      setSuccessModalConfig({ type: 'error', message: err?.message || "Failed to update request." });
      setSuccessModalVisible(true);
    }
    });
  };

  const createFields: any[] = [
    { name: "STUDENT_ID", label: "Select Student", type: "select", required: true, options: studentOptions, value: selectedStudentId, onChange: (val: string) => setSelectedStudentId(val) },
    { name: "SUBSCRIPTION_ID", label: "Subscription / Course", type: "select", required: true, options: subscriptionOptions, value: selectedSubId, onChange: (val: string) => setSelectedSubId(val) },
    { name: "CURRENT_SESSION", label: "Current Session Time", type: "text", disabled: true, value: selectedSubId ? (isLoadingDetail ? "Loading..." : (subDetail?.Session || "N/A")) : "Select a course" },
    { name: "NEW_SESSION_ID", label: "Select New Session Time", type: "select", required: true, options: sessionOptions, value: selectedNewSessionId, onChange: (val: string) => setSelectedNewSessionId(val) },
    { name: "DESCRIPTION", label: "Reason for Time Change", type: "textarea", required: true, value: reason, onChange: (val: string) => setReason(val) },
  ];

  const editFields: any[] = [
    { name: "STUDENT_NAME", label: "Student", type: "text", isDisabled: true },
    { name: "COURSE_NAME", label: "Course", type: "text", isDisabled: true },
    { name: "NEW_SESSION_ID", label: "Select New Session Time", type: "select", required: true, options: sessionOptions },
    { name: "DESCRIPTION", label: "Reason", type: "textarea", required: true },
  ];

  const handleSave = (formData: any) => {
    createMutation.mutate({
      TENANT_ID: user?.tenant_id,
      CLIENT_ID: user?.client_id,
      SUBSCRIPTION_ID: selectedSubId,
      NEW_SESSION_ID: selectedNewSessionId,
      DESCRIPTION: formData.DESCRIPTION,
    }, {
     onSuccess: () => {
      setIsOpen(false);
      refetch();
      setSelectedStudentId(""); setSelectedSubId(""); setSelectedNewSessionId(""); setReason("");
      // Trigger Success Modal
      setSuccessModalConfig({ type: 'success', message: "Time change request submitted!" });
      setSuccessModalVisible(true);
    },
    onError: (err: any) => {
      setSuccessModalConfig({ type: 'error', message: err?.message || "Failed to submit request." });
      setSuccessModalVisible(true);
    }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader title="Time Change" onBackPress={() => navigation.goBack()} />

        <View style={[styles.topActions, { paddingHorizontal: 16 * scale }]}>
          <PrimaryButton 
    title="Change Time " 
    onPress={() => setIsOpen(true)} 
  />
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={sortedListData} // Use the sorted memoized list
            isLoading={isListLoading}
            onRefresh={refetch}
            renderItem={({ item }) => <TimeRequestItem item={item} onEdit={handleEditPress} />}
            
          />
        </View>
      </View>

      <UniversalCreateModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Create Time Change Request"
        fields={createFields}
        onSave={handleSave}
        isPending={createMutation.isPending}
      />

      <UniversalEditModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Time Change Request"
        fields={editFields}
        initialData={editInitialData}
        onSave={handleUpdate}
        isPending={updateMutation.isPending}
      />

      <SuccessModal
        show={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        type={successModalConfig.type as any}
        message={successModalConfig.message}
      />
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