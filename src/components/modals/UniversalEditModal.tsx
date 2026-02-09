import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView,
  Dimensions, TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Feather } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const UniversalEditModal = ({ isOpen, onClose, title, onSave, fields, initialData, isPending }: any) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<any>({});
  const scrollRef = useRef<ScrollView>(null);

  /**
   * INSTRUCTION:
   * This useEffect is critical. It watches 'initialData'. 
   * When you select a date in the parent's DateTimePicker, the parent updates 
   * 'editData', which comes in here as 'initialData'. 
   * This ensures the modal's text fields update in real-time.
   */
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

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev: any) => ({ ...prev, [name]: null }));
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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

              {/* Form Fields */}
              <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} style={styles.scrollArea}>
                {fields.map((field: any) => (
                  <View key={field.name} style={styles.fieldGroup}>
                    <Text style={styles.label}>{field.label.toUpperCase()}</Text>

                    {field.type === 'select' ? (
                      <Dropdown
                        style={[styles.dropdown, field.isDisabled && styles.disabledInput]}
                        data={field.options || []}
                        disable={field.isDisabled}
                        labelField="label"
                        valueField="value"
                        value={formData[field.name]}
                        onChange={(item) => handleInputChange(field.name, item.value)}
                      />
                    ) : field.type === 'date' ? (
                      <TouchableOpacity
                        style={styles.input}
                        onPress={field.onPress} // Triggers the picker in the parent screen
                      >
                        <View style={styles.dateInputContent}>
                          <Text style={{ color: '#1F2937' }}>
                            {formData[field.name] || 'Select Date'}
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
                    if (validate()) {
                      onSave(formData); // This sends the updated dates back to handleUpdateLeave
                    }
                  }}
                  disabled={isPending}
                >
                  {isPending ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>UPDATE</Text>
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
    maxWidth: 420
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    maxHeight: SCREEN_HEIGHT * 0.8
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827'
  },
  scrollArea: {
    marginBottom: 10
  },
  fieldGroup: {
    marginBottom: 14
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 6
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  dateInputContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  dropdown: {
    height: 45,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  disabledInput: {
    backgroundColor: '#F3F4F6',
    color: '#9CA3AF'
  },
  errorText: {
    color: '#EF4444',
    fontSize: 10,
    marginTop: 4
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10
  },
  submitBtn: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  submitBtnText: {
    color: 'white',
    fontWeight: 'bold'
  },
  cancelBtnText: {
    color: '#4B5563',
    fontWeight: 'bold'
  }
});

export default UniversalEditModal;