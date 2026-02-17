import React, { useState, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

// Components
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalCreateModal from '../../components/modals/UniversalCreateModal';
import UniversalEditModal from '../../components/modals/UniversalEditModal';
import SuccessModal from '../../components/SuccessModal';
import PrimaryButton from '../../components/buttons/PrimaryButtons';

// Hooks & Store
import { useReceiptsQuery } from '../../apis/queries';
import { useCreateReceiptMutation, useUpdateReceiptMutation } from '../../apis/mutations';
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

export default function ReceiptsScreen() {
  const navigation = useNavigation<any>();

  // --- STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalConfig, setSuccessModalConfig] = useState({ type: 'success', message: '' });

  const [tempDate, setTempDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  // --- API ---
  const tenantId = useAuthStore((state) => state.user?.tenant_id);
  const clientId = useAuthStore((state) => state.user?.client_id);
  const { data, isLoading, refetch } = useReceiptsQuery();
  const { mutate, isPending } = useCreateReceiptMutation();
  const updateMutation = useUpdateReceiptMutation();

  const gatewayOptions = [
    { label: "Paypal", value: "Paypal" },
    { label: "Western Union", value: "Western Union" },
    { label: "Transfer Wise", value: "Transfer Wise" },
    { label: "Cash", value: "Cash" },
    { label: "Bank", value: "Bank" },
    { label: "Money Gram", value: "Money Gram" },
    { label: "RIA", value: "RIA" },
    { label: "Worldwide", value: "Worldwide" },
    { label: "Stripe", value: "Stripe" },
    { label: "Online Banking", value: "Online Banking" }
  ];

  // --- HELPERS ---
  const formatForAPI = (d: Date) => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return `${String(d.getDate()).padStart(2, '0')}-${months[d.getMonth()]}-${d.getFullYear()}`;
  };

  const formatForUI = (d: Date) => {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
  };

const parseApiDate = (dateStr: string) => {
  console.log("STEP 1: Parsing Date String from API:", dateStr);
  if (!dateStr || dateStr === "N/A" || dateStr === "Invalid Date") return new Date();

  try {
    // If the date is in YYYY-MM-DD format (like 2026-02-11)
    if (dateStr.includes('-') && dateStr.split('-')[0].length === 4) {
      const [year, month, day] = dateStr.split('-').map(num => parseInt(num, 10));
      // Note: JS Months are 0-indexed (Jan = 0), so we subtract 1 from the month
      const d = new Date(year, month - 1, day);
      console.log("STEP 2: Successfully generated Date Object (ISO):", d.toString());
      return d;
    }

    // Fallback for the old format (30-JUN-2024) if some records still use it
    const parts = dateStr.split('-');
    const day = parseInt(parts[0], 10);
    const months: any = {
      JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
      JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11
    };
    const month = months[parts[1]?.toUpperCase()];
    const year = parseInt(parts[2], 10);

    const d = new Date(year, month, day);
    console.log("STEP 2: Successfully generated Date Object (Legacy):", d.toString());
    return isNaN(d.getTime()) ? new Date() : d;
  } catch (e) {
    console.error("Date Parsing Error:", e);
    return new Date();
  }
};
  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) {
      console.log("STEP 4: User changed date in picker to:", selectedDate.toString());
      setTempDate(selectedDate);
    }
  };

  // --- DYNAMIC FIELDS ---
  const fields = useMemo(() => [
    {
      name: "RECEIPT_DATE",
      label: "Receipt Date",
      type: "date",
      required: true,
      value: formatForUI(tempDate),
      onPress: () => setShowPicker(true)
    },
    { name: "TOTAL_AMOUNT", label: "Amount", type: "number", required: true },
    {
      name: "PAYMENT_GATEWAY",
      label: "Gateway",
      type: "select",
      required: true,
      options: gatewayOptions
    }
  ], [tempDate, gatewayOptions]);

  const editFields = useMemo(() => {
    return fields.map(field => {
      if (field.name === "RECEIPT_DATE") {
        return {
          ...field,
          isDisabled: false,
          onPress: () => {
            console.log("STEP 3: Opening Date Picker. Current tempDate is:", tempDate.toString());
            setShowPicker(true);
          },
          value: formatForUI(tempDate)
        };
      }
      return field;
    });
  }, [fields, tempDate]);

  const handleSave = (formData: any) => {
    const payload = {
      ...formData,
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      RECEIPT_DATE: formatForAPI(tempDate),
      STATUS: 'PENDING',
      DESCRIPTION: "Created via Mobile"
    };

    mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        setSuccessModalConfig({ type: 'success', message: "Receipt created successfully!" });
        setSuccessModalVisible(true);
        refetch();
      },
      onError: (err: any) => {
        setSuccessModalConfig({
          type: 'error',
          message: err?.response?.data?.message || 'Failed to create receipt.'
        });
        setSuccessModalVisible(true);
      }
    });
  };

  const handleUpdate = (formData: any) => {
    const finalDate = formatForAPI(tempDate);
    console.log("STEP 5: Sending Update Payload. Final Receipt Date:", finalDate);
    
    const payload = {
      TENANT_ID: tenantId,
      CLIENT_ID: clientId,
      RECEIPT_ID: selectedReceipt?.ID,
      RECEIPT_DATE: finalDate,
      TOTAL_AMOUNT: formData.TOTAL_AMOUNT,
      PAYMENT_GATEWAY: formData.PAYMENT_GATEWAY,
      STATUS: selectedReceipt?.status || 'PENDING',
      DESCRIPTION: "Update Receipt via Mobile"
    };

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setIsEditModalOpen(false);
        setSuccessModalConfig({ type: 'success', message: "Receipt updated successfully!" });
        setSuccessModalVisible(true);
        refetch();
      },
      onError: (err: any) => {
        const serverMessage = err?.response?.data?.message || err.message;
        setSuccessModalConfig({ type: 'error', message: `Update failed: ${serverMessage}` });
        setSuccessModalVisible(true);
      }
    });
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
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => {
                  console.log("--- START EDIT PROCESS ---");
                  const receiptDateObj = parseApiDate(item.receipt_date);
                  console.log("STEP 2.1: Setting tempDate to:", receiptDateObj.toString());
                  
                  // CRITICAL: Set the date BEFORE opening the modal
                  setTempDate(receiptDateObj);
                  setSelectedReceipt(item);
                  setIsEditModalOpen(true);
                }}
              >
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
            <Text style={[styles.valueText, { color: '#5b5758', fontWeight: 'bold' }]}>{item.currency} {item.total_amount}</Text>
          </View>
          <View style={styles.divider} />
        </View>
        <View style={styles.cardFooter}>
          <View style={styles.dateRow}>
            <Feather name="calendar" size={14} color="#6366F1" style={{ marginRight: 8 }} />
            <Text style={styles.valueText}>{item.receipt_date}</Text>
          </View>
          <Feather name="chevron-right" size={20} color="#D1D5DB" />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader title="All Receipts" onBackPress={() => navigation.goBack()} />

        <View style={styles.topActions}>
          <PrimaryButton title="Create Receipt" onPress={() => {
            setTempDate(new Date());
            setIsModalOpen(true);
          }} />
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList
            data={data}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }: { item: Receipt }) => <ReceiptItem item={item} />}
          />
        </View>

        <UniversalCreateModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Receipt"
          onSave={handleSave}
          isPending={isPending}
          fields={fields}
        />

        <SuccessModal
          show={successModalVisible}
          onClose={() => setSuccessModalVisible(false)}
          type={successModalConfig.type as any}
          message={successModalConfig.message}
        />

        {isEditModalOpen && selectedReceipt && (
          <UniversalEditModal
            key={`edit-${selectedReceipt.ID}`}
            isOpen={isEditModalOpen}
            onClose={() => {
              setIsEditModalOpen(false);
              setSelectedReceipt(null);
            }}
            title="Edit Receipt"
            onSave={handleUpdate}
            isPending={updateMutation.isPending}
            initialData={{
              RECEIPT_DATE: formatForUI(tempDate),
              TOTAL_AMOUNT: selectedReceipt.total_amount,
              PAYMENT_GATEWAY: selectedReceipt.payment_gateway,
            }}
            fields={editFields}
          />
        )}

        {showPicker && (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date()}
          />
        )}
      </View>
    </SafeAreaView>
  );
}