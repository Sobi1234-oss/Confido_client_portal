import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, 
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import SuccessModal from '../../components/SuccessModal'; // Ensure path is correct

const formatToApiDate = (date: Date) => {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

const LeaveApplicationCreateModal = ({ isOpen, onClose, onSave, studentOptions, isPending }: any) => {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [description, setDescription] = useState('');
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  // Local state for validation feedback
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const dropdownData = [
    { label: 'Select All Students', value: 'SELECT_ALL' },
    ...studentOptions
  ];

  useEffect(() => {
    if (isOpen) {
      setSelectedStudents([]);
      setFromDate(new Date());
      setToDate(new Date());
      setDescription('');
    }
  }, [isOpen]);

  const handleSelect = (item: any) => {
    if (item.value === 'SELECT_ALL') {
      if (selectedStudents.length === studentOptions.length) {
        setSelectedStudents([]);
      } else {
        setSelectedStudents(studentOptions.map((s: any) => String(s.value)));
      }
    } else {
      const val = String(item.value);
      setSelectedStudents(prev => 
        prev.includes(val) ? prev.filter(id => id !== val) : [...prev, val]
      );
    }
  };

  const removeStudent = (id: string) => {
    setSelectedStudents(prev => prev.filter(item => item !== id));
  };

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setErrorModalVisible(true);
  };

  const handleSave = () => {
    // Required Field Validations
    if (selectedStudents.length === 0) {
      triggerError("Please select at least one student.");
      return;
    }
    if (!description.trim()) {
      triggerError("Please provide a reason for the leave.");
      return;
    }
    if (toDate < fromDate) {
      triggerError("End Date cannot be earlier than Start Date.");
      return;
    }

    const leaveForAllFlag = selectedStudents.length === studentOptions.length ? 0 : 1;
    
    onSave({
      STUDENT_IDS: selectedStudents,
      FROMDATE: formatToApiDate(fromDate),
      TODATE: formatToApiDate(toDate),
      DESCRIPTION: description.trim(),
      LEAVE_FOR_ALL: leaveForAllFlag,
    });
  };

  return (
    <>
      <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.centeredView}>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Apply for Leave</Text>
                <TouchableOpacity onPress={onClose}>
                  <Feather name="x" size={22} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>STUDENTS <Text style={{color: 'red'}}>*</Text></Text>
                  <Dropdown
                    style={styles.dropdown}
                    data={dropdownData}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Student(s)"
                    value={null}
                    onChange={handleSelect}
                    renderItem={(item) => (
                      <View style={styles.item}>
                        <Text style={[
                          styles.textItem, 
                          selectedStudents.includes(String(item.value)) && { color: '#6366F1', fontWeight: 'bold' }
                        ]}>
                          {item.label}
                        </Text>
                        {selectedStudents.includes(String(item.value)) && <Feather name="check" size={16} color="#6366F1" />}
                      </View>
                    )}
                  />
                  
                  <View style={styles.pillContainer}>
                    {selectedStudents.length > 0 && selectedStudents.length === studentOptions.length ? (
                      <TouchableOpacity style={styles.selectedPill} onPress={() => setSelectedStudents([])}>
                        <Text style={styles.pillText}>All Students Selected</Text>
                        <Feather name="x" size={12} color="#6366F1" style={{marginLeft: 4}} />
                      </TouchableOpacity>
                    ) : (
                      selectedStudents.map(id => {
                        const student = studentOptions.find((s: any) => String(s.value) === id);
                        return (
                          <TouchableOpacity key={id} style={styles.selectedPill} onPress={() => removeStudent(id)}>
                            <Text style={styles.pillText}>{student?.label || id}</Text>
                            <Feather name="x" size={12} color="#6366F1" style={{marginLeft: 4}} />
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.label}>FROM DATE <Text style={{color: 'red'}}>*</Text></Text>
                    <TouchableOpacity style={styles.dateTrigger} onPress={() => setShowFromPicker(true)}>
                      <Feather name="calendar" size={14} color="#666" style={{marginRight: 8}} />
                      <Text style={styles.dateValue}>{formatToApiDate(fromDate)}</Text>
                    </TouchableOpacity>
                    {showFromPicker && <DateTimePicker value={fromDate} mode="date" display="default" onChange={(e, d) => { setShowFromPicker(false); if(d) setFromDate(d); }} />}
                  </View>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.label}>TO DATE <Text style={{color: 'red'}}>*</Text></Text>
                    <TouchableOpacity style={styles.dateTrigger} onPress={() => setShowToPicker(true)}>
                      <Feather name="calendar" size={14} color="#666" style={{marginRight: 8}} />
                      <Text style={styles.dateValue}>{formatToApiDate(toDate)}</Text>
                    </TouchableOpacity>
                    {showToPicker && <DateTimePicker value={toDate} mode="date" display="default" onChange={(e, d) => { setShowToPicker(false); if(d) setToDate(d); }} />}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>REASON <Text style={{color: 'red'}}>*</Text></Text>
                  <TextInput 
                    style={styles.textArea} 
                    multiline 
                    value={description} 
                    onChangeText={setDescription} 
                    placeholder="Why is the student taking leave?" 
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity 
                    style={[styles.submitBtn, { backgroundColor: '#c6c6c6', marginRight: 10 }]} 
                    onPress={onClose}
                  >
                    <Text style={styles.submitBtnText}>CANCEL</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.submitBtn, (isPending || selectedStudents.length === 0) && { opacity: 0.6 }]} 
                    onPress={handleSave} 
                    disabled={isPending}
                  >
                    {isPending ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text style={styles.submitBtnText}>SUBMIT</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Internal SuccessModal used for Validation Errors */}
      <SuccessModal
        show={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        type="error"
        message={errorMessage}
      />
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  centeredView: { width: '92%' },
  modalContent: { backgroundColor: 'white', borderRadius: 24, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  fieldGroup: { marginBottom: 18 },
  label: { fontSize: 11, fontWeight: '700', color: '#4B5563', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  dropdown: { height: 52, borderColor: '#E5E7EB', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#F9FAFB' },
  item: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textItem: { fontSize: 15, color: '#374151' },
  pillContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  selectedPill: { backgroundColor: '#EEF2FF', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, marginRight: 6, marginTop: 6, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#6366F1' },
  pillText: { fontSize: 12, color: '#6366F1', fontWeight: '600' },
  dateTrigger: { height: 52, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, backgroundColor: '#F9FAFB', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  dateValue: { fontSize: 14, color: '#1F2937', fontWeight: '500' },
  textArea: { height: 100, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 12, textAlignVertical: 'top', backgroundColor: '#F9FAFB', fontSize: 14, color: '#1F2937' },
  buttonRow: { flexDirection: 'row', marginTop: 10 },
  submitBtn: { flex: 1, backgroundColor: '#111827', padding: 16, borderRadius: 14, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  submitBtnText: { color: 'white', fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  row: { flexDirection: 'row' }
});

export default LeaveApplicationCreateModal;