import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView,
  Dimensions, TouchableWithoutFeedback, Keyboard, FlatList
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// --- SUB-COMPONENT: SEARCHABLE SELECTOR ---
const SearchableSelector = ({ visible, data, onSelect, onClose, title }: any) => {
  const [search, setSearch] = useState('');
  const filteredData = data ? data.filter((item: any) =>
    item.label.toLowerCase().includes(search.toLowerCase())
  ) : [];

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
        <View style={styles.selectorHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="chevron-left" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.selectorTitle}>{title}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.searchBarContainer}>
          <Feather name="search" size={18} color="#94A3B8" />
          <TextInput
            placeholder="Search..."
            style={styles.searchTextInput}
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
        </View>

        <FlatList
          data={filteredData}
          keyExtractor={(item, index) => item.value?.toString() || index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => {
                onSelect(item);
                setSearch('');
              }}
            >
              <Text style={styles.listItemText}>{item.label}</Text>
              <Feather name="chevron-right" size={16} color="#E2E8F0" />
            </TouchableOpacity>
          )}
          initialNumToRender={20}
          keyboardShouldPersistTaps="handled"
        />
      </SafeAreaView>
    </Modal>
  );
};

// --- MAIN COMPONENT: UNIVERSAL EDIT MODAL ---
const UniversalEditModal = ({ isOpen, onClose, title, onSave, fields, initialData, isPending }: any) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<any>({});

  // States for Searchable Selector
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [activeField, setActiveField] = useState<any>(null);

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData(initialData);
    }
  }, [isOpen, initialData]);

  const validate = () => {
    let newErrors: any = {};
    fields.forEach((field: any) => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev: any) => ({ ...prev, [name]: null }));
  };

  const openPicker = (field: any) => {
    if (field.isDisabled) return;
    setActiveField(field);
    setSelectorVisible(true);
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.centeredView}
        >
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Feather name="x" size={22} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollArea}>
              {fields.map((field: any) => (
                <View key={field.name} style={styles.fieldGroup}>
                  <Text style={styles.label}>{field.label.toUpperCase()}</Text>

                  {field.type === 'select' ? (
                    <TouchableOpacity
                      style={[styles.pickerTrigger, field.isDisabled && styles.disabledInput]}
                      onPress={() => openPicker(field)}
                    >
                      <Text style={[styles.pickerValue, !formData[field.name] && { color: '#9CA3AF' }]}>
                        {/* Finding label for the current value */}
                        {field.options?.find((opt: any) => opt.value === formData[field.name])?.label || `Select ${field.label}`}
                      </Text>
                      <Feather name="chevron-down" size={18} color="#64748B" />
                    </TouchableOpacity>
                  ) : field.type === 'date' ? (
                    <TouchableOpacity
                      style={styles.input}
                      onPress={field.onPress}
                    >
                      <View style={styles.dateInputContent}>
                        <Text style={{ color: '#1F2937' }}>
                          {/* FIX: Ensure we show the value from props/initialData if formData isn't ready */}
                          {formData[field.name] || field.value || 'Select Date'}
                        </Text>
                        <Feather name="calendar" size={16} color="#6366F1" />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <TextInput
                      style={[
                        styles.input,
                        field.type === 'textarea' && styles.textArea,
                        field.isDisabled && styles.disabledInput
                      ]}
                      multiline={field.type === 'textarea'}
                      value={String(formData[field.name] || "")}
                      onChangeText={(val) => handleInputChange(field.name, val)}
                      editable={!field.isDisabled}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                  {errors[field.name] && <Text style={styles.errorText}>{errors[field.name]}</Text>}
                </View>
              ))}
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.footerRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={() => {
                  if (validate()) onSave(formData);
                }}
                disabled={isPending}
              >
                {isPending ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>UPDATE</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>

      {/* Global Searchable Selector for any 'select' type field */}
      <SearchableSelector
        visible={selectorVisible}
        title={activeField?.label || "Select Option"}
        data={activeField?.options || []}
        onClose={() => setSelectorVisible(false)}
        onSelect={(item: any) => {
          handleInputChange(activeField.name, item.value);
          setSelectorVisible(false);
        }}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  centeredView: { width: '100%', maxWidth: 420 },
  modalContent: { backgroundColor: 'white', borderRadius: 24, padding: 20, maxHeight: SCREEN_HEIGHT * 0.8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  scrollArea: { marginBottom: 10 },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 11, fontWeight: 'bold', color: '#6B7280', marginBottom: 8, letterSpacing: 0.5 },
  input: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#E5E7EB', color: '#1F2937' },
  pickerTrigger: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#E5E7EB' },
  pickerValue: { fontSize: 15, color: '#1F2937' },
  dateInputContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textArea: { height: 80, textAlignVertical: 'top' },
  disabledInput: { backgroundColor: '#F3F4F6', opacity: 0.6 },
  errorText: { color: '#EF4444', fontSize: 10, marginTop: 4 },
  footerRow: { flexDirection: 'row', gap: 10, marginTop: 10},
  submitBtn: { flex: 1, backgroundColor: '#111827', padding: 16, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { flex: 1, backgroundColor: '#e5e5e7', padding: 16, borderRadius: 10, alignItems: 'center' },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  cancelBtnText: { color: '#4B5563', fontWeight: 'bold', fontSize: 12 },

  // Selector Styles
  selectorHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  selectorTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A' },
  searchBarContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', margin: 16, paddingHorizontal: 12, borderRadius: 12 },
  searchTextInput: { flex: 1, padding: 12, fontSize: 15 },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  listItemText: { fontSize: 16, color: '#334155' },
  closeBtn: { padding: 4 }
});

export default UniversalEditModal;