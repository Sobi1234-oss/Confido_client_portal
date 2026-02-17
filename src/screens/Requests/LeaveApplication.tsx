import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Platform,
  Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useQueryClient } from '@tanstack/react-query';

// Components & Hooks
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import LeaveApplicationCreateModal from '../../components/modals/LeaveApplicationCreateModal';
import UniversalEditModal from '../../components/modals/UniversalEditModal';
import SuccessModal from '../../components/SuccessModal'; // Added SuccessModal
import { useLeaveApplicationsQuery, useStudentListQuery } from '../../apis/queries';
import { useCreateLeaveMutation, useUpdateLeaveMutation } from '../../apis/mutations';
import useAuthStore from '../../store/authStore';

// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';
import PrimaryButton from '../../components/buttons/PrimaryButtons';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

// --- Leave Item Component ---
const LeaveItem = ({ item, onEdit }: { item: any, onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const cleanName = item.students?.split('-')[1]?.trim() || item.students || 'N/A';

  const isPending = item.status?.toLowerCase() === 'pending';
  const isApproved = item.status?.toLowerCase() === 'approved';
  const statusBg = isPending ? '#FFF3E0' : isApproved ? '#E8F5E9' : '#F5F5F5';
  const statusText = isPending ? '#EF6C00' : isApproved ? '#2E7D32' : '#ff0101';

  const description = item.description || "No description provided.";
  const shouldShowSeeMore = description.length > 30;
  const displayedDescription = isExpanded ? description : description.slice(0, 30);

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.label, { fontSize: 12 * scale }]}>LV ID: </Text>
            <Text style={[styles.idValue, { fontSize: 14 * scale }]}>{item.id}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText, fontSize: 10 * scale }]}>{item.status}</Text>
            </View>
            <TouchableOpacity style={localStyles.editButton} onPress={() => onEdit(item)}>
              <Feather name="edit-3" size={14 * scale} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Student: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{cleanName}</Text>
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

      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={14 * scale} color="#6366F1" style={{ marginRight: 6 }} />
          <Text style={[styles.valueText, { fontSize: 13 * scale }]}>{item.from_date} — {item.to_date}</Text>
        </View>
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function LeaveApplicationsScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  const { data: rawData, isLoading, refetch } = useLeaveApplicationsQuery();
  const { data: students } = useStudentListQuery();
  const createMutation = useCreateLeaveMutation();
  const updateMutation = useUpdateLeaveMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [showPicker, setShowPicker] = useState(false);
  const [pickerField, setPickerField] = useState<'FROMDATE' | 'TODATE' | null>(null);

  // SuccessModal States
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalConfig, setSuccessModalConfig] = useState<{ type: 'success' | 'error', message: string }>({
    type: 'success',
    message: ''
  });

  const sortedData = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => Number(b.id) - Number(a.id));
  }, [rawData]);

  const studentMap = useMemo(() => {
    const map: Record<string, string> = {};
    students?.forEach((s: any) => {
      const displayId = s.STUDENT_NAME?.split('-')[0]?.trim();
      map[displayId] = String(s.Student_id);
    });
    return map;
  }, [students]);

  const studentOptions = useMemo(() => students?.map((s: any) => ({
    label: s.STUDENT_NAME,
    value: String(s.Student_id)
  })) || [], [students]);

  const handleEditPress = (leave: any) => {
    const displayId = leave.students?.split('-')[0]?.trim();
    const realStudentId = studentMap[displayId] || displayId;

    setEditData({
      CR_LEAVE_ID: leave.cr_leave_id,
      STUDENT_ID: realStudentId,
      STUDENT_NAME: leave.students,
      FROMDATE: leave.from_date,
      TODATE: leave.to_date,
      STATUS: leave.status
    });
    setIsEditModalOpen(true);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate && pickerField) {
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const year = selectedDate.getFullYear();
      const formattedDate = `${day}-${month}-${year}`;
      setEditData((prev: any) => ({ ...prev, [pickerField]: formattedDate }));
    }
  };

  const getPickerValue = () => {
    if (!editData || !pickerField || !editData[pickerField]) return new Date();
    const value = editData[pickerField];
    const parts = value.split('-');
    if (parts.length < 3) return new Date();

    let d: Date;
    if (parts[0].length === 4) {
      d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } else {
      const monthsMap: any = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
      const monthIdx = isNaN(Number(parts[1])) ? monthsMap[parts[1].toUpperCase()] : Number(parts[1]) - 1;
      d = new Date(Number(parts[2]), monthIdx, Number(parts[0]));
    }
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const handleUpdateLeave = (formData: any) => {
    const formatDateForAPI = (dateStr: string) => {
      if (!dateStr || dateStr.includes('NaN')) return "";
      const parts = dateStr.split('-');
      let d: Date;
      if (parts[0].length === 4) {
        d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      } else {
        const monthsMap: any = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
        const monthPart = parts[1].toUpperCase();
        const monthIndex = isNaN(Number(monthPart)) ? monthsMap[monthPart] : Number(monthPart) - 1;
        d = new Date(Number(parts[2]), monthIndex, Number(parts[0]));
      }
      const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      return `${String(d.getDate()).padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear()}`;
    };

    const payload = {
      CR_LEAVE_ID: editData.CR_LEAVE_ID,
      TENANT_ID: user?.tenant_id,
      CLIENT_ID: user?.client_id,
      STUDENT_ID: String(editData.STUDENT_ID),
      FROMDATE: formatDateForAPI(formData.FROMDATE || editData.FROMDATE),
      TODATE: formatDateForAPI(formData.TODATE || editData.TODATE),
      STATUS: editData.STATUS,
      LEAVE_FOR_ALL: 0
    };

    updateMutation.mutate(payload as any, {
      onSuccess: (res: any) => {
        if (res.status === "false" || res.status === false) {
          setSuccessModalConfig({ type: 'error', message: res.message || "Update rejected by server" });
          setSuccessModalVisible(true);
        } else {
          queryClient.invalidateQueries({ queryKey: ['leaveApplications'] });
          setIsEditModalOpen(false);
          setSuccessModalConfig({ type: 'success', message: "Leave dates updated successfully" });
          setSuccessModalVisible(true);
        }
      },
      onError: () => {
        setSuccessModalConfig({ type: 'error', message: "Network error occurred" });
        setSuccessModalVisible(true);
      }
    });
  };

  const handleSaveLeave = async (formData: any) => {
    console.log("--- Starting Batch Submission ---");

    const mutationPromises = formData.STUDENT_IDS.map((sId: string) => {
      const payload = {
        TENANT_ID: user?.tenant_id,
        CLIENT_ID: user?.client_id,
        FROMDATE: formData.FROMDATE,
        TODATE: formData.TODATE,
        DESCRIPTION: formData.DESCRIPTION,
        LEAVE_FOR_ALL: formData.LEAVE_FOR_ALL, 
        STUDENT_ID: sId,
      };
      console.log(`Submitting for student: ${sId}`);
      return createMutation.mutateAsync(payload);
    });

    try {
      await Promise.all(mutationPromises);
      console.log("--- All Applications Successful ---");
      queryClient.invalidateQueries({ queryKey: ['leaveApplications'] });
      setIsModalOpen(false);
      setSuccessModalConfig({ type: 'success', message: "All leave applications created successfully" });
      setSuccessModalVisible(true);
    } catch (error) {
      console.error("--- Batch Submission Error ---", error);
      setSuccessModalConfig({ type: 'error', message: "One or more applications failed" });
      setSuccessModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader title="Leave Requests" onBackPress={() => navigation.goBack()} />

        <View style={[styles.topActions, { paddingHorizontal: 16 * scale }]}>
          <PrimaryButton
            title="Apply Leave"
            onPress={() => setIsModalOpen(true)}
          />
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList
            data={sortedData}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }: any) => <LeaveItem item={item} onEdit={handleEditPress} />}
          />
        </View>

        {showPicker && (
          <DateTimePicker
            value={getPickerValue()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
          />
        )}

        <LeaveApplicationCreateModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveLeave}
          studentOptions={studentOptions}
          isPending={createMutation.isPending}
        />

        <UniversalEditModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Update Leave Request"
          onSave={handleUpdateLeave}
          initialData={editData}
          isPending={updateMutation.isPending}
          fields={[
            {
              name: "STUDENT_ID",
              label: "Student",
              type: "select",
              options: [{ label: editData?.STUDENT_NAME, value: editData?.STUDENT_ID }],
              isDisabled: true
            },
            {
              name: "FROMDATE",
              label: "Start Date",
              type: "date",
              onPress: () => {
                setPickerField("FROMDATE");
                setShowPicker(true);
              }
            },
            {
              name: "TODATE",
              label: "End Date",
              type: "date",
              onPress: () => {
                setPickerField("TODATE");
                setShowPicker(true);
              }
            }
          ]}
        />

        <SuccessModal
          show={successModalVisible}
          onClose={() => setSuccessModalVisible(false)}
          type={successModalConfig.type}
          message={successModalConfig.message}
        />
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  editButton: {
    backgroundColor: '#F3F4F6',
    padding: 6 * scale,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  seeMoreText: {
    color: '#6366F1',
    fontSize: 13 * scale,
    fontWeight: 'bold',
  }
});