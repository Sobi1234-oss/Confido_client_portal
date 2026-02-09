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

// Helper for matching (Keep outside to avoid recreation)
const normalize = (v = "") => String(v).toLowerCase().replace(/\s+/g, " ").trim();

// --- TimeRequestItem Component ---
// Added onEdit prop to trigger the edit logic from the main screen
const TimeRequestItem = ({ item, onEdit }: { item: any, onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const isApproved = item.status?.toLowerCase() === 'approved';
  const statusBg = isPending ? '#FFF3E0' : isApproved ? '#E8F5E9' : '#F5F5F5';
  const statusText = isPending ? '#EF6C00' : isApproved ? '#2E7D32' : '#ff0101';

  const description = item.description || "No reason provided.";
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
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText }]}>{item.status}</Text>
            </View>
            {/* Edit Button - Only shows icon to keep style same */}
            <TouchableOpacity onPress={() => onEdit(item)}>
              <Feather name="edit-3" size={16} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>
      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Student: </Text>
          <Text style={styles.valueText}>{item.student}</Text>
        </View>
        <View style={[styles.rowInner, { marginTop: 4 }]}>
          <Text style={styles.label}>Subscription: </Text>
          <Text style={styles.valueText}>{item.subscription}</Text>
        </View>
        <View style={styles.divider} />
      </View>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontSize: 11, color: '#9CA3AF' }]}>Current</Text>
            <Text style={styles.valueText}>{item.current_session}</Text>
          </View>
          <Feather name="arrow-right" size={14} color="#6366F1" style={{ marginHorizontal: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontSize: 11, color: '#9CA3AF' }]}>New</Text>
            <Text style={[styles.valueText, { fontWeight: '700', color: '#374151' }]}>{item.new_session}</Text>
          </View>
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

// --- Main Screen Component ---
export default function TimeChangeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  
  // 1. Core States
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [editInitialData, setEditInitialData] = useState<any>({});

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedSubId, setSelectedSubId] = useState("");
  const [selectedNewSessionId, setSelectedNewSessionId] = useState("");
  const [reason, setReason] = useState("");

  // 2. Data Queries
  const { data: listData, isLoading: isListLoading, refetch } = useTimeChangeQuery();
  const { data: students } = useStudentListQuery();
  const { data: allSubscriptions } = useClientSubscriptionsQuery();
  const { data: sessions } = useSessionsQuery(user?.tenant_id);
  const { data: subDetail, isLoading: isLoadingDetail } = useSubscriptionDetailQuery(user?.tenant_id, selectedSubId);
  
  const { createMutation, updateMutation } = useTimeChangeMutations();

  // 3. Memoized Options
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

  // 4. Auto-select for Create flow
  useEffect(() => {
    if (subscriptionOptions.length > 0) {
      setSelectedSubId(subscriptionOptions[0].value);
    } else {
      setSelectedSubId("");
    }
  }, [subscriptionOptions]);

  // 5. Logic for Edit Trigger
  const handleEditPress = (item: any) => {
    setSelectedRow(item);
    
    // Find IDs based on labels to pre-fill selects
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
    // Lookup original IDs for the mutation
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
        Alert.alert("Success", "Request updated.");
      },
    });
  };

  // 6. Form Fields Configuration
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
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader 
          title="Time Change" 
          onBackPress={() => navigation.goBack()} 
          onSearchPress={() => {}}
        />

        <View style={styles.topActions}>
          <TouchableOpacity style={styles.lightCreateBtn} onPress={() => setIsOpen(true)}>
            <Text style={styles.lightCreateBtnText}>Change Time</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={listData}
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
    </SafeAreaView>
  );
}