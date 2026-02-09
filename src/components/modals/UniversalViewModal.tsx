import React from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { Feather } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: any;
}

const UniversalViewModal = ({ isOpen, onClose, title, data }: ViewModalProps) => {
  if (!data) return null;

  // Helper to format labels (e.g., sub_total -> Sub Total)
  const formatLabel = (key: string) => {
    return key.replace(/_/g, ' ').toUpperCase();
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.header}>
                <View>
                  <Text style={styles.headerTitle}>{title}</Text>
                  <Text style={styles.headerSub}>Transaction Details</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Feather name="x" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollArea}>
                {Object.entries(data).map(([key, value]: [string, any]) => (
                  <View key={key} style={styles.detailRow}>
                    <Text style={styles.label}>{formatLabel(key)}</Text>
                    <Text style={[
                      styles.value,
                      key.includes('amount') || key.includes('total') ? styles.amountText : null,
                      key === 'status' ? styles.statusText : null
                    ]}>
                      {value?.toString() || 'N/A'}
                    </Text>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                <Text style={styles.doneBtnText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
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
    padding: 20
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 15
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  headerSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2
  },
  closeBtn: {
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 10
  },
  scrollArea: {
    marginBottom: 20
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB'
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    flex: 1
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 2,
    textAlign: 'right'
  },
  amountText: {
    color: '#10B981',
  },
  statusText: {
    color: '#6366F1',
    fontWeight: 'bold'
  },
  doneBtn: {
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  doneBtnText: {
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 1
  }
});

export default UniversalViewModal;