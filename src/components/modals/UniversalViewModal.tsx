import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  ScrollView,
  SafeAreaView,
  Platform
} from 'react-native';
import { Feather } from '@expo/vector-icons';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: {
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
  } | null;
}

const UniversalViewModal = ({ isOpen, onClose, title, data }: ViewModalProps) => {
  if (!data) return null;

  const DetailItem = ({ label, value, isFullWidth = false, color = '#1F2937' }: any) => (
    <View style={[styles.detailItem, isFullWidth ? styles.fullWidth : styles.halfWidth]}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Text style={[styles.value, { color }]} numberOfLines={2}>
        {value ?? '0'}
      </Text>
    </View>
  );

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          {/* Use SafeAreaView to handle notches on iOS/Android */}
          <SafeAreaView style={styles.safeArea}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                
                {/* Header is static */}
                <View style={styles.header}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>{title}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{data.status}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                    <Feather name="x" size={24} color="#4B5563" />
                  </TouchableOpacity>
                </View>

                {/* ScrollView makes it responsive for small screens */}
                <ScrollView 
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollPadding}
                >
                  <View style={styles.grid}>
                    <DetailItem label="Client Name" value={data.client} isFullWidth />
                    
                    <View style={styles.row}>
                        <DetailItem label="Invoice Date" value={data.invoice_date} />
                        <DetailItem label="Currency" value={data.currency} />
                    </View>
                    
                    <View style={styles.divider} />

                    <View style={styles.row}>
                        <DetailItem label="Sub Total" value={`${data.currency} ${data.sub_total}`} />
                        <DetailItem label="Sub Discount" value={`${data.currency} ${data.sub_discount}`} color="#EF4444" />
                    </View>

                    <View style={styles.row}>
                        <DetailItem label="Sub Tax" value={data.sub_tax} />
                        <DetailItem label="Tax Amount" value={data.tax_amount} />
                    </View>

                    <View style={styles.row}>
                        <DetailItem label="Discount Amt" value={data.discount_amount} />
                        <DetailItem label="Net Amount" value={`${data.currency} ${data.net_amount}`} color="#6366F1" />
                    </View>

                    <View style={styles.totalContainer}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.totalLabel}>TOTAL AMOUNT</Text>
                        <Text style={styles.totalSub}>Inclusive of all taxes</Text>
                      </View>
                      <Text style={styles.totalValue}>{data.currency} {data.total_amount}</Text>
                    </View>
                  </View>
                </ScrollView>

                {/* Footer is static */}
                <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                  <Text style={styles.doneBtnText}>CLOSE DETAILS</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </SafeAreaView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    width: SCREEN_WIDTH * 0.9, // Responsive width
    maxWidth: 500,
    maxHeight: SCREEN_HEIGHT * 0.85, // Prevents overflow on short devices
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  scrollPadding: {
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: SCREEN_WIDTH < 380 ? 20 : 24, // Responsive font size
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5
  },
  badge: {
    backgroundColor: '#EEF2FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6
  },
  badgeText: {
    fontSize: 11,
    color: '#4338CA',
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  closeBtn: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  grid: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  detailItem: {
    marginBottom: 16,
  },
  halfWidth: {
    width: '47%',
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
    fontWeight: '700',
  },
  value: {
    fontSize: SCREEN_WIDTH < 380 ? 15 : 17,
    color: '#1F2937',
    fontWeight: '600'
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12
  },
  totalContainer: {
    width: '100%',
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  totalLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#9CA3AF'
  },
  totalSub: {
    fontSize: 10,
    color: '#6B7280',
  },
  totalValue: {
    fontSize: SCREEN_WIDTH < 380 ? 18 : 22,
    fontWeight: '900',
    color: '#10B981'
  },
  doneBtn: {
    backgroundColor: '#dcdcdc',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 15,
  },
  doneBtnText: {
    color: '#111827',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  }
});

export default UniversalViewModal;