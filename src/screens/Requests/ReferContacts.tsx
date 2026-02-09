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
import UniversalEditModal from '../../components/modals/UniversalEditModal';

// Hooks & Store
import { useReferContactsQuery } from '../../apis/queries';
import { 
  useCreateReferContactMutation, 
  useUpdateReferContactMutation 
} from '../../apis/mutations';
import useAuthStore from '../../store/authStore';

// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';

// --- Referral Item Component ---
const ReferItem = ({ item, onEdit }: { item: any, onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isPending = item.status?.toLowerCase() === 'pending';
  const statusBg = isPending ? '#FFF3E0' : '#E8F5E9';
  const statusText = isPending ? '#EF6C00' : '#2E7D32';

  const description = item.remarks || item.description || "No additional notes.";
  const shouldShowSeeMore = description.length > 50;
  const displayedDescription = isExpanded 
    ? description 
    : description.slice(0, 50) + (shouldShowSeeMore ? "..." : "");

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Name: </Text>
            <Text style={styles.idValue}>{item.name}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText }]}>{item.status || 'Pending'}</Text>
            </View>
            {/* Edit Trigger */}
            <TouchableOpacity onPress={() => onEdit(item)} style={{ padding: 4 }}>
              <Feather name="edit-3" size={18} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Contact No: </Text>
          <Text style={styles.valueText}>{item.contact_no}</Text>
        </View>
        <View style={[styles.rowInner, { marginTop: 4 }]}>
          <Text style={styles.label}>Reference Type: </Text>
          <Text style={styles.valueText}>{item.reference_type || 'General'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={styles.inlineContainer}>
          <Text style={styles.label}>Remarks: </Text>
          <Text style={styles.valueText}>{displayedDescription}</Text>
          {shouldShowSeeMore && !isExpanded && (
            <Text style={styles.seeMoreLink} onPress={() => setIsExpanded(true)}> See More</Text>
          )}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="mail" size={14} color="#6366F1" style={{ marginRight: 8 }} />
          <Text style={styles.label}>Email: </Text>
          <Text style={styles.valueText}> {item.email || 'No email provided'}</Text>
        </View>
        <Feather name="chevron-right" size={18} color="#D1D5DB" />
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function ReferContactsScreen() {
  const navigation = useNavigation<any>();
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editInitialData, setEditInitialData] = useState<any>(null);

  // Auth Data
  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  // Queries & Mutations
  const { data, isLoading, refetch } = useReferContactsQuery();
  const createMutation = useCreateReferContactMutation();
  const updateMutation = useUpdateReferContactMutation();

  // Field Configuration
  const fields = [
    { name: "NAME", label: "Full Name", type: "text", required: true },
    { name: "EMAIL", label: "Email Address", type: "email", required: true },
    { name: "CONTACT_NO", label: "Contact Number", type: "text", required: true },
    { name: "DESCRIPTION", label: "Description/Notes", type: "textarea", required: false },
  ];

  // --- Handlers ---
  const handleSave = (formData: any) => {
    const payload = {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      ...formData,
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        Alert.alert("Success", "Referral submitted successfully!");
        refetch();
      },
      onError: (error: any) => {
        Alert.alert("Error", error.message || "Failed to submit referral.");
      }
    });
  };

  const handleEditPress = (contact: any) => {
    setEditInitialData({
      REFERENCE_ID: contact.id,
      NAME: contact.name,
      EMAIL: contact.email,
      CONTACT_NO: contact.contact_no,
      DESCRIPTION: contact.description || contact.remarks,
      REFERENCE_TYPE: contact.reference_type
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSave = (formData: any) => {
    const payload = {
      ...formData,
      REFERENCE_ID: editInitialData?.REFERENCE_ID,
      REFERENCE_TYPE: editInitialData?.REFERENCE_TYPE,
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      STATUS: 'PENDING'
    };

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setIsEditModalOpen(false);
        Alert.alert("Success", "Referral updated successfully!");
        refetch();
      },
      onError: (error: any) => {
        Alert.alert("Error", error.message || "Failed to update referral.");
      }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* Create Modal */}
      <UniversalCreateModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Refer New Contact"
        fields={fields}
        onSave={handleSave}
        isPending={createMutation.isPending}
      />

      {/* Edit Modal */}
      <UniversalEditModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Referral"
        initialData={editInitialData}
        fields={fields}
        onSave={handleUpdateSave}
        isPending={updateMutation.isPending}
      />

      <View style={styles.mainContainer}>
        <InternalHeader 
          title="Referrals" 
          onBackPress={() => navigation.goBack()} 
          onSearchPress={() => {}}
        />

        <View style={styles.topActions}>
          <TouchableOpacity 
            style={styles.lightCreateBtn} 
            onPress={() => setIsModalOpen(true)}
          >
            <Text style={styles.lightCreateBtnText}>Create Referral</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={data}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }) => (
              <ReferItem item={item} onEdit={handleEditPress} />
            )}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}