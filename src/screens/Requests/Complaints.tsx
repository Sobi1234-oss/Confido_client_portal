import React, { useState } from 'react';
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
import UniversalEditModal from '../../components/modals/UniversalEditModal'; // Added Import

// Hooks & Store
import { useComplaintListQuery } from '../../apis/queries';
import { useCreateComplaintMutation } from '../../apis/queries'; 
import { useUpdateComplaintMutation } from '../../apis/mutations'; // Added Import
import useAuthStore from '../../store/authStore';

// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';

// Pass onEdit prop to the item component
const ComplaintItem = ({ item, onEdit }: { item: any; onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const isApproved = item.status?.toLowerCase() === 'approved';
  const isRejected = item.status?.toLowerCase() === 'rejected';
  const isCancelled = item.status?.toLowerCase() === 'cancelled';
  
  const statusBg = isPending ? '#FFF3E0' : isApproved ? '#E8F5E9' : (isRejected || isCancelled) ? '#F5F5F5' : '#F5F5F5';
  const statusText = isPending ? '#EF6C00' : isApproved ? '#2E7D32' : (isRejected || isCancelled) ? '#ff0101' : '#9CA3AF';

  const description = item.description || "No details provided.";
  const displayedDescription = isExpanded ? description : description.slice(0, 50) + (description.length > 50 ? "..." : "");

  const formattedDate = item.created_at ? item.created_at.split('T')[0] : 'N/A';

  return (
    <View style={styles.itemInner}>
      {/* Header Section: ID, Status, and Edit Icon */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>ID: </Text>
            <Text style={styles.idValue}>{item.id}</Text>
          </View>
          
          {/* Status and Edit Icon Row */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 10 }]}>
              <Text style={[styles.statusLabel, { color: statusText }]}>{item.status}</Text>
            </View>
            
            {/* Edit Icon moved here */}
            <TouchableOpacity 
              onPress={() => onEdit(item)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Makes it easier to tap
            >
              <Feather name="edit-3" size={18} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Title: </Text>
          <Text style={styles.valueText}>{item.title || 'No Title'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Category: </Text>
          <Text style={styles.valueText}>{item.complaint_type || 'General'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={styles.inlineContainer}>
          <Text style={styles.label}>Descp: </Text>
          <Text style={styles.valueText}>{displayedDescription}</Text>
          {description.length > 50 && !isExpanded && (
            <Text style={styles.seeMoreLink} onPress={() => setIsExpanded(true)}> See More</Text>
          )}
        </Text>
        <View style={styles.divider} />
      </View>

      {/* Footer: Date Only */}
      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={14} color="#6B7280" style={{ marginRight: 6 }} />
          <Text style={styles.label}>Date: </Text>
          <Text style={styles.valueText}> {formattedDate}</Text>
        </View>
      </View>
    </View>
  );
};

export default function ComplaintsScreen() {
  const navigation = useNavigation<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New States for Edit Logic
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editInitialData, setEditInitialData] = useState<any>(null);

  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  const { data, isLoading, refetch } = useComplaintListQuery();
  const { mutate: createMutate, isPending: createPending } = useCreateComplaintMutation(); 
  const { mutate: updateMutate, isPending: updatePending } = useUpdateComplaintMutation(); // Hooking up update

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
        Alert.alert("Success", "Complaint filed successfully!");
        refetch(); 
      },
      onError: (error: any) => {
        Alert.alert("Error", error.response?.data?.message || "Failed to submit complaint.");
      }
    });
  };

  // Logic to open Edit Modal and set data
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

  // Logic to save Update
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
        Alert.alert("Success", "Complaint updated successfully!");
        refetch();
      },
      onError: (error: any) => {
        Alert.alert("Error", error.response?.data?.message || "Update failed.");
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <UniversalCreateModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit New Complaint"
        fields={complaintFields}
        onSave={handleSave}
        isPending={createPending}
      />

      {/* Added UniversalEditModal */}
      <UniversalEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Complaint"
        onSave={handleUpdateSave}
        initialData={editInitialData}
        isPending={updatePending}
        fields={complaintFields} // Reusing fields definition
      />

      <InternalHeader title="Complaints" onBackPress={() => navigation.goBack()} />

      <View style={styles.topActions}>
        <TouchableOpacity 
          style={styles.lightCreateBtn} 
          onPress={() => setIsModalOpen(true)}
        >
          <Text style={styles.lightCreateBtnText}>File Complaint</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listWrapper}>
        <UniversalFlatList 
          data={data} 
          isLoading={isLoading} 
          onRefresh={refetch} 
          renderItem={({ item }) => (
            <ComplaintItem item={item} onEdit={handleEditClick} /> 
          )} 
        />
      </View>
    </SafeAreaView>
  );
}