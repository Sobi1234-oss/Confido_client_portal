import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  SafeAreaView, 
  StatusBar, 
  StyleSheet,
  Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

// Components
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';
import UniversalEditModal from '../../components/modals/UniversalEditModal';
import SuccessModal from '../../components/SuccessModal'; // Import SuccessModal

// Hooks & Store
import { useComplaintListQuery } from '../../apis/queries';
import { useCreateComplaintMutation } from '../../apis/queries'; 
import { useUpdateComplaintMutation } from '../../apis/mutations';
import useAuthStore from '../../store/authStore';
import PrimaryButton from '../../components/buttons/PrimaryButtons';

// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

// --- Complaint Item Component ---
const ComplaintItem = ({ item, onEdit }: { item: any; onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const isApproved = item.status?.toLowerCase() === 'approved';
  const isRejected = item.status?.toLowerCase() === 'rejected';
  const isCancelled = item.status?.toLowerCase() === 'cancelled';
  
  const statusBg = isPending ? '#FFF3E0' : isApproved ? '#E8F5E9' : (isRejected || isCancelled) ? '#FFEBEE' : '#F5F5F5';
  const statusText = isPending ? '#EF6C00' : isApproved ? '#2E7D32' : (isRejected || isCancelled) ? '#ff0101' : '#9CA3AF';

  const description = item.description || "No details provided.";
  const shouldShowSeeMore = description.length > 30;
  const displayedDescription = isExpanded ? description : description.slice(0, 30);
  const formattedDate = item.created_at ? item.created_at.split('T')[0] : 'N/A';

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.label, { fontSize: 12 * scale }]}>ID: </Text>
            <Text style={[styles.idValue, { fontSize: 14 * scale }]}>{item.id}</Text>
          </View>
          
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 10 }]}>
              <Text style={[styles.statusLabel, { color: statusText, fontSize: 10 * scale }]}>{item.status}</Text>
            </View>
            
            <TouchableOpacity 
              onPress={() => onEdit(item)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="edit-3" size={18 * scale} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Title: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.title || 'No Title'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Category: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.complaint_type || 'General'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { fontSize: 12 * scale }]}>
          Descp:{" "}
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
        <View style={styles.divider} />
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={14 * scale} color="#6B7280" style={{ marginRight: 6 }} />
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Date: </Text>
          <Text style={[styles.valueText, { fontSize: 13 * scale }]}> {formattedDate}</Text>
        </View>
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function ComplaintsScreen() {
  const navigation = useNavigation<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editInitialData, setEditInitialData] = useState<any>(null);

  // --- NEW MODAL STATE ---
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });

  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  const { data: rawData, isLoading, refetch } = useComplaintListQuery();
  const { mutate: createMutate, isPending: createPending } = useCreateComplaintMutation(); 
  const { mutate: updateMutate, isPending: updatePending } = useUpdateComplaintMutation();

  const sortedData = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => Number(b.id) - Number(a.id));
  }, [rawData]);

  const complaintFields = [
    { name: "TITLE", label: "Complaint Title", type: "text", required: true },
    { 
      name: "COMPLAINT_TYPE", 
      label: "Complaint Type", 
      type: "select", 
      required: true,
      options: [
        { label: "Finance", value: "FINANCE" },
        { label: "Academic", value: "ACADEMIC" },
        { label: "Teacher", value: "TEACHER" }
      ]
    },
    { name: "COMPLAINT", label: "Description", type: "textarea", required: true },
  ];

  const handleSave = (formData: any) => {
    const payload = {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      TITLE: formData.TITLE,
      COMPLAINT_TYPE: formData.COMPLAINT_TYPE,
      COMPLAINT: formData.COMPLAINT,
    };

    createMutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        setSuccessModalConfig({ type: 'success', message: "Complaint filed successfully!" });
        setSuccessModalVisible(true);
        refetch(); 
      },
      onError: (error: any) => {
        setSuccessModalConfig({ 
            type: 'error', 
            message: error.response?.data?.message || "Failed to submit complaint." 
        });
        setSuccessModalVisible(true);
      }
    });
  };

  const handleEditClick = (complaint: any) => {
    setEditInitialData({
      COMPLAINT_ID: complaint.id,
      TITLE: complaint.title,
      COMPLAINT_TYPE: complaint.complaint_type ? complaint.complaint_type.toUpperCase() : "",
      COMPLAINT: complaint.description,
      STATUS: complaint.status
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSave = (formData: any) => {
    const payload = {
      ...formData,
      COMPLAINT_ID: editInitialData?.COMPLAINT_ID,
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      STATUS: editInitialData?.STATUS 
    };

    updateMutate(payload, {
      onSuccess: () => {
        setIsEditModalOpen(false);
        setSuccessModalConfig({ type: 'success', message: "Complaint updated successfully!" });
        setSuccessModalVisible(true);
        refetch();
      },
      onError: (error: any) => {
        setSuccessModalConfig({ 
            type: 'error', 
            message: error.response?.data?.message || "Update failed." 
        });
        setSuccessModalVisible(true);
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <InternalHeader title="Complaints" onBackPress={() => navigation.goBack()} />

      <View style={[styles.topActions, { paddingHorizontal: 16 * scale }]}>
        <PrimaryButton 
          title="File Complaint" 
          onPress={() => setIsModalOpen(true)} 
        />
      </View>

      <View style={styles.listWrapper}>
        <UniversalFlatList 
          data={sortedData} 
          isLoading={isLoading} 
          onRefresh={refetch} 
          renderItem={({ item }) => (
            <ComplaintItem item={item} onEdit={handleEditClick} /> 
          )} 
        />
      </View>

      {/* --- MODALS SECTION --- */}

      <UniversalCreateModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit New Complaint"
        fields={complaintFields}
        onSave={handleSave}
        isPending={createPending}
      />

      <UniversalEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Complaint"
        onSave={handleUpdateSave}
        initialData={editInitialData}
        isPending={updatePending}
        fields={complaintFields}
      />

      {/* PLACED AT ROOT FOR Z-INDEX PRIORITY */}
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