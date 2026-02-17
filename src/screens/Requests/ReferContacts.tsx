import React, { useState, useEffect, useMemo } from 'react';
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
import UniversalEditModal from '../../components/modals/UniversalEditModal';
import PrimaryButton from '../../components/buttons/PrimaryButtons';
// Hooks & Store
import { useReferContactsQuery } from '../../apis/queries';
import {
  useCreateReferContactMutation,
  useUpdateReferContactMutation
} from '../../apis/mutations';
import useAuthStore from '../../store/authStore';
import SuccessModal from '../../components/SuccessModal';
// Styles
import { globalRequestStyles as styles } from './GlobalRequestStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = SCREEN_WIDTH / 375;

// --- Referral Item Component ---
const ReferItem = ({ item, onEdit }: { item: any, onEdit: (item: any) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const isPending = item.status?.toLowerCase() === 'pending';
  const statusBg = isPending ? '#FFF3E0' : '#E8F5E9';
  const statusText = isPending ? '#EF6C00' : '#2E7D32';

  // Remarks/Reason Logic
  const description = item.remarks || item.description || "No additional notes.";
  const shouldShowSeeMore = description.length > 25;
  const displayedDescription = isExpanded
    ? description
    : description.slice(0, 25);

  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.label, { fontSize: 12 * scale }]}>Name: </Text>
            <Text style={[styles.idValue, { fontSize: 14 * scale }]}>{item.name}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.statusBadge, { backgroundColor: statusBg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusText, fontSize: 10 * scale }]}>
                {item.status || 'Pending'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => onEdit(item)} style={{ padding: 4 }}>
              <Feather name="edit-3" size={18 * scale} color="#6366F1" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Contact No: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.contact_no}</Text>
        </View>
        <View style={[styles.rowInner, { marginTop: 4 }]}>
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Reference Type: </Text>
          <Text style={[styles.valueText, { fontSize: 14 * scale }]}>{item.reference_type || 'General'}</Text>
        </View>
        <View style={styles.divider} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { fontSize: 12 * scale }]}>
          Remarks:{" "}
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
          <Feather name="mail" size={14 * scale} color="#6366F1" style={{ marginRight: 8 }} />
          <Text style={[styles.label, { fontSize: 12 * scale }]}>Email: </Text>
          <Text style={[styles.valueText, { fontSize: 13 * scale }]}> {item.email || 'No email provided'}</Text>
        </View>
        <Feather name="chevron-right" size={18 * scale} color="#D1D5DB" />
      </View>
    </View>
  );
};

// --- Main Screen Component ---
export default function ReferContactsScreen() {
  const navigation = useNavigation<any>();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editInitialData, setEditInitialData] = useState<any>(null);

  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);

  const { data: rawData, isLoading, refetch } = useReferContactsQuery();
  const createMutation = useCreateReferContactMutation();
  const updateMutation = useUpdateReferContactMutation();
  
  // NEW MODAL STATE
const [successModalVisible, setSuccessModalVisible] = useState(false);
const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });

  // Sorting: Newest items (highest ID) at the top
  const sortedData = useMemo(() => {
    if (!rawData) return [];
    return [...rawData].sort((a, b) => Number(b.id) - Number(a.id));
  }, [rawData]);

  const fields = [
    { name: "NAME", label: "Full Name", type: "text", required: true },
    { name: "EMAIL", label: "Email Address", type: "email", required: true },
    { name: "CONTACT_NO", label: "Contact Number", type: "text", required: true },
    { name: "DESCRIPTION", label: "Description/Notes", type: "textarea", required: false },
  ];

  const handleSave = (formData: any) => {
    const payload = {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      ...formData,
    };

    createMutation.mutate(payload, {
     onSuccess: () => {
    setIsModalOpen(false);
    // Replace Alert with SuccessModal
    setSuccessModalConfig({ type: 'success', message: "Referral submitted successfully!" });
    setSuccessModalVisible(true);
    refetch();
  },
  onError: (error: any) => {
    // Replace Alert with ErrorModal
    setSuccessModalConfig({ 
      type: 'error', 
      message: error.message || "Failed to submit referral." 
    });
    setSuccessModalVisible(true);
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
    // Replace Alert with SuccessModal
    setSuccessModalConfig({ type: 'success', message: "Referral updated successfully!" });
    setSuccessModalVisible(true);
    refetch();
  },
  onError: (error: any) => {
    // Replace Alert with ErrorModal
    setSuccessModalConfig({ 
      type: 'error', 
      message: error.message || "Failed to update referral." 
    });
    setSuccessModalVisible(true);
  }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <UniversalCreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Refer New Contact"
        fields={fields}
        onSave={handleSave}
        isPending={createMutation.isPending}
      />

      <UniversalEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Referral"
        initialData={editInitialData}
        fields={fields}
        onSave={handleUpdateSave}
        isPending={updateMutation.isPending}
      />
      
      <SuccessModal
        show={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        type={successModalConfig.type as any}
        message={successModalConfig.message}
      />
      <View style={styles.mainContainer}>
        <InternalHeader
          title="Referrals"
          onBackPress={() => navigation.goBack()}
        />

        <View style={[styles.topActions, { paddingHorizontal: 16 * scale }]}>
          <PrimaryButton
            title="Create Referral"
            onPress={() => setIsModalOpen(true)}
          />
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList
            data={sortedData}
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

const localStyles = StyleSheet.create({
  seeMoreText: {
    color: '#6366F1',
    fontSize: 13 * scale,
    fontWeight: 'bold',
  }
});