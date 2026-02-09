import React, { useState } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  SafeAreaView, 
  StatusBar, 
  Alert, 
  Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

// Components
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';

// Hooks & Store
import { useReceiptsQuery } from '../../apis/queries';
import { useCreateReceiptMutation } from '../../apis/mutations';
import useAuthStore from '../../store/authStore';

// Styles
import { globalRequestStyles as styles } from '../Requests/GlobalRequestStyles';

// --- INTERFACES ---
interface Receipt {
  ID: string;
  client: string;
  receipt_date: string;
  status: string;
  total_amount: string;
  currency: string;
  payment_gateway: string;
}

const getStatusStyles = (status: string) => {
  const s = status?.toLowerCase() || '';
  if (s.includes('approved') || s.includes('confirmed')) return { bg: '#E8F5E9', text: '#2E7D32' };
  if (s.includes('rejected') || s.includes('cancelled')) return { bg: '#FFEBEE', text: '#C62828' };
  if (s.includes('pending')) return { bg: '#FFF3E0', text: '#EF6C00' };
  return { bg: '#F3F4F6', text: '#374151' };
};

const ReceiptItem = ({ item }: { item: Receipt }) => {
  const statusStyle = getStatusStyles(item.status);
  return (
    <View style={styles.itemInner}>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Receipt ID: </Text>
            <Text style={styles.idValue}> {item.ID}</Text>
          </View>
          <View style={styles.rowInner}>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, marginRight: 8 }]}>
              <Text style={[styles.statusLabel, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
            <TouchableOpacity style={styles.iconButton}>
              <Feather name="edit-3" size={14} color="#000000" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.divider} />
      </View>
      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}> Gateway: </Text>
          <Text style={styles.valueText}>{item.payment_gateway || 'N/A'}</Text>
        </View>
        <View style={styles.divider} />
      </View>
      <View style={styles.section}>
        <View style={styles.rowInner}>
          <Text style={styles.label}> Amount: </Text>
          <Text style={[styles.valueText, { color: '#5b5758', fontWeight: 'bold' }]}>$ {item.total_amount}</Text>
        </View>
        <View style={styles.divider} />
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={14} color="#6366F1" style={{ marginRight: 8 }} />
          <Text style={styles.label}>Date: </Text>
          <Text style={styles.valueText}>{item.receipt_date}</Text>
        </View>
        <Feather name="chevron-right" size={20} color="#D1D5DB" />
      </View>
    </View>
  );
};

export default function ReceiptsScreen() {
  const navigation = useNavigation<any>();
  
  // --- STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempDate, setTempDate] = useState(new Date()); // Holds current selection
  const [showPicker, setShowPicker] = useState(false);

  // --- API ---
  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);
  const { data, isLoading, refetch } = useReceiptsQuery();
  const { mutate, isPending } = useCreateReceiptMutation();

  // Format date for API (e.g., 04-FEB-2026)
  const formatForAPI = (d: Date) => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return `${String(d.getDate()).padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear()}`;
  };

  // Format date for the Modal UI (e.g., Feb 04, 2026)
  const formatForUI = (d: Date) => {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    // Android: selection closes picker. iOS: selection stays open in spinner.
    setShowPicker(Platform.OS === 'ios'); 
    
    if (selectedDate) {
      setTempDate(selectedDate);
    }
  };

  const handleSave = (formData: any) => {
    const payload = {
      ...formData,
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      RECEIPT_DATE: formatForAPI(tempDate), // Use formatted native date
      STATUS: 'PENDING'
    };

    mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        Alert.alert("Success", "Receipt created successfully!");
        refetch();
      },
      onError: (err: any) => {
        Alert.alert("Error", err?.response?.data?.message || 'Failed to create receipt.');
      }
    });
  };

  const fields = [
    { 
      name: "RECEIPT_DATE", 
      label: "Receipt Date", 
      type: "date", // This type tells UniversalCreateModal to render a clickable field
      required: true, 
      value: formatForUI(tempDate), // Displayed in the modal input
      onPress: () => setShowPicker(true) // Triggers the Expo native picker
    },
    { name: "TOTAL_AMOUNT", label: "Amount", type: "number", required: true },
    { 
      name: "PAYMENT_GATEWAY", 
      label: "Gateway", 
      type: "select", 
      required: true,
      options: [
        { label: "Paypal", value: "Paypal" },
        { label: "Western Union", value: "Western Union" },
        { label: "Bank", value: "Bank" },
        { label: "Cash", value: "Cash" },
        { label: "Stripe", value: "Stripe" }
      ]
    },
    { name: "DESCRIPTION", label: "Description", type: "textarea", required: true },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader title="All Receipts" onBackPress={() => navigation.goBack()} />

        <View style={styles.topActions}>
          <TouchableOpacity style={styles.lightCreateBtn} onPress={() => setIsModalOpen(true)}>
            <Text style={styles.lightCreateBtnText}>Create Receipt</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={data}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }: { item: Receipt }) => <ReceiptItem item={item} />}
          />
        </View>

        {/* The Modal */}
        <UniversalCreateModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Receipt"
          onSave={handleSave}
          isPending={isPending}
          fields={fields} 
        />

        {/* The Native Picker (Hidden until showPicker is true) */}
        {showPicker && (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date()} // Optional: disable future dates
          />
        )}
      </View>
    </SafeAreaView>
  );
}