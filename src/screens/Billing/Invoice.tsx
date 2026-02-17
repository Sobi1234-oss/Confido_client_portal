import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, TouchableOpacity, Text, SafeAreaView, StatusBar, StyleSheet
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import UniversalViewModal from '../../components/modals/UniversalViewModal'; // Import the new modal
import { useInvoicesQuery } from '../../apis/queries';
import { globalRequestStyles as styles } from '../Requests/GlobalRequestStyles';
import { printInvoice } from './InvoicePrintService';
// Expanded Interface based on your API response
interface Invoice {
  ID: number;
  client: string;
  invoice_date: string;
  currency: string;
  status: string;
  sub_total: number;
  sub_discount: number;
  sub_tax: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  total_amount: number;
}

export default function InvoiceScreen() {
  const navigation = useNavigation<any>();
  const { data, isLoading, refetch } = useInvoicesQuery();
  
  // State for Modal
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenDetails = (item: Invoice) => {
    setSelectedInvoice(item);
    setIsModalOpen(true);
  };

  const InvoiceItem = ({ item }: { item: Invoice }) => {
    const statusStyle = getStatusStyles(item.status);

    return (
      <View style={styles.itemInner}>
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowInner}>
              <Text style={styles.label}>Inv ID: </Text>
              <Text style={styles.idValue}>{item.ID}</Text>
            </View>
            <View style={styles.rowInner}>
              <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, marginRight: 8 }]}>
                <Text style={[styles.statusLabel, { color: statusStyle.text }]}>
                  {item.status}
                </Text>
              </View>
              {/* EYE ICON TRIGGER */}
              <TouchableOpacity 
                style={styles.iconButton} 
                onPress={() => handleOpenDetails(item)}
              >
                <Feather name="eye" size={14} color="#000000" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.divider} />
        </View>

        <View style={styles.section}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Client: </Text>
            <Text style={styles.valueText} numberOfLines={1}>{item.client}</Text>
          </View>
          <View style={styles.divider} />
        </View>

        <View style={styles.section}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Total Amount: </Text>
            <Text style={[styles.valueText, { color: '#10B981', fontWeight: 'bold' }]}>
              {item.currency} {item.total_amount}
            </Text>
          </View>
          <View style={styles.divider} />
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.dateRow}>
            <Feather name="calendar" size={14} color="#6366F1" style={{ marginRight: 8 }} />
            <Text style={styles.label}>Date: </Text>
            <Text style={styles.valueText}>{item.invoice_date}</Text>
          </View>
          <TouchableOpacity 
          onPress={() => printInvoice(item)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="printer" size={18} color="#6366F1" />
        </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader 
          title="Invoice List" 
          onBackPress={() => navigation.goBack()} 
        />

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={data}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }: { item: Invoice }) => <InvoiceItem item={item} />}
          />
        </View>

        {/* INVOICE DETAIL MODAL */}
        <UniversalViewModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Invoice #${selectedInvoice?.ID}`}
          data={selectedInvoice}
        />
      </View>
    </SafeAreaView>
  );
}

const getStatusStyles = (status: string) => {
  const s = status?.toLowerCase() || '';
  if (s.includes('confirmed') || s.includes('paid')) return { bg: '#E8F5E9', text: '#2E7D32' };
  return { bg: '#F3F4F6', text: '#374151' }; 
};

