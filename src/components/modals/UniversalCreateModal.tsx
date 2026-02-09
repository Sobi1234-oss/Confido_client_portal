import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, 
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView,
  Dimensions, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Feather } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const UniversalCreateModal = ({ isOpen, onClose, title, onSave, fields, isPending }: any) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<any>({});
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (isOpen) {
      const updatedData: any = {};
      fields.forEach((f: any) => {
        updatedData[f.name] = f.value ?? "";
      });
      setFormData(updatedData);
      setErrors({});
    }
  }, [fields, isOpen]);

  const validate = () => {
    let newErrors: any = {};
    fields.forEach((field: any) => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (name: string, value: string, field: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: null }));
    }
    if (field.onChange) field.onChange(value);
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  return (
    <Modal 
      visible={isOpen} 
      transparent 
      animationType="fade" 
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            style={styles.centeredView}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.headerTitle}>{title}</Text>
                <TouchableOpacity onPress={onClose} hitSlop={{top: 15, left: 15, right: 15, bottom: 15}}>
                  <Feather name="x" size={22} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Scrollable Area */}
              <ScrollView 
                ref={scrollRef}
                style={styles.scrollArea}
                contentContainerStyle={styles.scrollPadding}
                showsVerticalScrollIndicator={true}
                keyboardShouldPersistTaps="handled"
                scrollEnabled={true}
                nestedScrollEnabled={true} // Fixes Android lag inside Modals
                removeClippedSubviews={false} // Prevents fields from flickering out
              >
                {fields.map((field: any) => (
                  <View key={field.name} style={styles.fieldGroup}>
                    <Text style={styles.label}>
                      {field.label.toUpperCase()} {field.required && <Text style={{ color: '#EF4444' }}>*</Text>}
                    </Text>

                    {field.type === 'select' ? (
                      <Dropdown
                        style={[
                          styles.dropdown, 
                          field.disabled && styles.disabledInput,
                          errors[field.name] && styles.errorInput
                        ]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        data={field.options || []}
                        maxHeight={250}
                        labelField="label"
                        valueField="value"
                        placeholder={`Select ${field.label}...`}
                        disable={field.disabled}
                        value={formData[field.name]}
                        onChange={(item) => handleInputChange(field.name, item.value, field)}
                      />
                    ) : field.type === 'date' ? (
                      <TouchableOpacity 
                        activeOpacity={0.7}
                        onPress={() => field.onPress && field.onPress()} 
                        style={[
                          styles.input,
                          errors[field.name] && styles.errorInput,
                          { justifyContent: 'center' }
                        ]}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{ color: formData[field.name] ? '#1F2937' : '#9CA3AF', fontSize: 14 }}>
                            {formData[field.name] || `Select ${field.label.toLowerCase()}...`}
                          </Text>
                          <Feather name="calendar" size={16} color="#9CA3AF" />
                        </View>
                      </TouchableOpacity>
                    ) : (
                      <TextInput
                        style={[
                          styles.input,
                          field.type === 'textarea' && styles.textArea,
                          field.disabled && styles.disabledInput,
                          errors[field.name] && styles.errorInput
                        ]}
                        multiline={field.type === 'textarea'}
                        value={String(formData[field.name] || "")}
                        onChangeText={(val) => handleInputChange(field.name, val, field)}
                        placeholder={`Enter ${field.label.toLowerCase()}...`}
                        placeholderTextColor="#9CA3AF"
                        editable={!field.disabled}
                      />
                    )}
                    {errors[field.name] && <Text style={styles.errorText}>{errors[field.name]}</Text>}
                  </View>
                ))}
              </ScrollView>

              {/* Footer */}
              <View style={styles.footerRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelBtnText}>CANCEL</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.submitBtn, isPending && styles.disabledBtn]} 
                  onPress={handleSave} 
                  disabled={isPending}
                >
                  {isPending ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Text style={styles.submitBtnText}>SUBMIT</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  centeredView: { 
    width: '100%', 
    maxWidth: 420,
    maxHeight: '100%',
    justifyContent: 'center',
  },
  modalContent: { 
    backgroundColor: 'white', 
    borderRadius: 20, 
    paddingTop: 24, 
    paddingHorizontal: 20,
    paddingBottom: 20,
    width: '100%',
    maxHeight: SCREEN_HEIGHT * 0.85, // Give it plenty of room
    overflow: 'hidden', // Ensures border radius clips content
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  scrollArea: {
    maxHeight: SCREEN_HEIGHT * 0.55, // Set max height on the scroll area itself
  },
  scrollPadding: {
    paddingBottom: 20,
    flexGrow: 1, // Crucial for scrolling physics
  },
  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#6B7280', marginBottom: 6 },
  input: { 
    backgroundColor: '#F9FAFB', 
    borderRadius: 8, 
    paddingHorizontal: 12, 
    paddingVertical: 10, 
    fontSize: 14, 
    color: '#1F2937', 
    borderWidth: 1, 
    borderColor: '#E5E7EB',
    minHeight: 45
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  dropdown: { 
    minHeight: 45, 
    backgroundColor: '#F9FAFB', 
    borderRadius: 8, 
    paddingHorizontal: 12, 
    borderWidth: 1, 
    borderColor: '#E5E7EB' 
  },
  errorInput: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 10, marginTop: 4, fontWeight: '500' },
  placeholderStyle: { fontSize: 14, color: '#9CA3AF' },
  selectedTextStyle: { fontSize: 14, color: '#1F2937' },
  disabledInput: { backgroundColor: '#F3F4F6', color: '#9CA3AF' },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 15
  },
  submitBtn: { 
    flex: 1, 
    backgroundColor: '#111827', 
    paddingVertical: 12, 
    borderRadius: 8, 
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: { 
    flex: 1, 
    backgroundColor: '#F3F4F6', 
    paddingVertical: 12, 
    borderRadius: 8, 
    alignItems: 'center',
    justifyContent: 'center'
  },
  disabledBtn: { opacity: 0.7 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  cancelBtnText: { color: '#4B5563', fontWeight: 'bold', fontSize: 13 }
});

export default UniversalCreateModal;