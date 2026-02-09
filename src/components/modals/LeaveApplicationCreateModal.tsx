import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, 
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown'; // Switched to standard Dropdown
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';

const parseApiDate = (dateStr: string) => {
  if (!dateStr) return new Date();
  const months: any = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
  const [day, mon, year] = dateStr.split('-');
  return new Date(parseInt(year), months[mon.toUpperCase()], parseInt(day));
};

const formatToApiDate = (date: Date) => {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

const LeaveApplicationCreateModal = ({ isOpen, onClose, onSave, studentOptions, initialData, isPending }: any) => {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [description, setDescription] = useState('');
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  // Prepare options with a "Select All" item at the top
  const dropdownData = [
    { label: 'Select All Students', value: 'SELECT_ALL' },
    ...studentOptions
  ];

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const studentId = initialData.students?.split('-')[0].trim();
        setSelectedStudents(studentId ? [studentId] : []);
        setFromDate(parseApiDate(initialData.from_date));
        setToDate(parseApiDate(initialData.to_date));
        setDescription(initialData.description || '');
      } else {
        setSelectedStudents([]);
        setFromDate(new Date());
        setToDate(new Date());
        setDescription('');
      }
    }
  }, [isOpen, initialData]);

  const handleSelect = (item: any) => {
    if (item.value === 'SELECT_ALL') {
      // Toggle all students
      if (selectedStudents.length === studentOptions.length) {
        setSelectedStudents([]);
      } else {
        setSelectedStudents(studentOptions.map((s: any) => s.value));
      }
    } else {
      // Logic for single selection that closes the dropdown
      // If you want to keep it as a multi-select that closes, we treat it as a single toggle
      const isSelected = selectedStudents.includes(item.value);
      if (isSelected) {
        setSelectedStudents(selectedStudents.filter(id => id !== item.value));
      } else {
        setSelectedStudents([...selectedStudents, item.value]);
      }
    }
    // The standard Dropdown closes automatically here
  };

  const handleSave = () => {
    if (selectedStudents.length === 0) {
      alert("Please select at least one student");
      return;
    }
    const isAllSelected = selectedStudents.length === studentOptions.length;
    onSave({
      STUDENT_ID: selectedStudents.join(','),
      FROMDATE: formatToApiDate(fromDate),
      TODATE: formatToApiDate(toDate),
      DESCRIPTION: description,
      LEAVE_FOR_ALL: isAllSelected ? 1 : 0,
      STATUS: initialData?.status || 'Pending'
    });
  };

  const renderItem = (item: any) => {
    const isSelected = item.value === 'SELECT_ALL' 
      ? selectedStudents.length === studentOptions.length 
      : selectedStudents.includes(item.value);

    return (
      <View style={styles.item}>
        <Text style={[styles.textItem, isSelected && { color: '#6366F1', fontWeight: 'bold' }]}>
          {item.label}
        </Text>
        {isSelected && <Feather name="check" size={16} color="#6366F1" />}
      </View>
    );
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.centeredView}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{initialData ? 'Edit Leave' : 'Apply for Leave'}</Text>
              <TouchableOpacity onPress={onClose}><Feather name="x" size={22} color="#666" /></TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>STUDENTS *</Text>
                <Dropdown
                  style={[styles.dropdown, initialData && styles.disabledInput]}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  data={dropdownData}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Student(s)"
                  disable={!!initialData}
                  value={null} // Keep as null so it doesn't show a single "value" text
                  onChange={handleSelect}
                  renderItem={renderItem}
                />

                {/* Display Selected Students as Pills below the dropdown */}
                <View style={styles.pillContainer}>
                  {selectedStudents.length === studentOptions.length && studentOptions.length > 1 ? (
                    <View style={styles.selectedPill}>
                      <Text style={styles.pillText}>All Students Selected</Text>
                    </View>
                  ) : (
                    selectedStudents.map(id => {
                      const student = studentOptions.find((s: any) => s.value === id);
                      return (
                        <View key={id} style={styles.selectedPill}>
                          <Text style={styles.pillText}>{student?.label}</Text>
                          {!initialData && (
                            <TouchableOpacity onPress={() => setSelectedStudents(selectedStudents.filter(sid => sid !== id))}>
                              <Feather name="x" size={12} color="#4338CA" />
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })
                  )}
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>FROM DATE</Text>
                  <TouchableOpacity style={styles.dateTrigger} onPress={() => setShowFromPicker(true)}>
                    <Text style={styles.dateValue}>{formatToApiDate(fromDate)}</Text>
                  </TouchableOpacity>
                  {showFromPicker && (
                    <DateTimePicker value={fromDate} mode="date" display="default" 
                      onChange={(e, d) => { setShowFromPicker(false); if(d) setFromDate(d); }} 
                    />
                  )}
                </View>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.label}>TO DATE</Text>
                  <TouchableOpacity style={styles.dateTrigger} onPress={() => setShowToPicker(true)}>
                    <Text style={styles.dateValue}>{formatToApiDate(toDate)}</Text>
                  </TouchableOpacity>
                  {showToPicker && (
                    <DateTimePicker value={toDate} mode="date" display="default" 
                      onChange={(e, d) => { setShowToPicker(false); if(d) setToDate(d); }} 
                    />
                  )}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>REASON</Text>
                <TextInput
                  style={styles.textArea}
                  multiline
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter reason..."
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleSave} disabled={isPending}>
                {isPending ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>{initialData ? 'UPDATE' : 'SUBMIT'}</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  centeredView: { width: '100%', maxWidth: 400 },
  modalContent: { backgroundColor: 'white', borderRadius: 24, padding: 24, width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: 'bold', color: '#6B7280', marginBottom: 6 },
  dropdown: { minHeight: 45, backgroundColor: '#F9FAFB', borderRadius: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  placeholderStyle: { fontSize: 14, color: '#9CA3AF' },
  selectedTextStyle: { fontSize: 14 },
  disabledInput: { backgroundColor: '#F3F4F6', opacity: 0.7 },
  item: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textItem: { flex: 1, fontSize: 14 },
  pillContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  selectedPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EEF2FF', borderRadius: 6, padding: 6, marginTop: 6, marginRight: 6, borderWidth: 1, borderColor: '#C7D2FE' },
  pillText: { marginRight: 4, fontSize: 12, color: '#4338CA' },
  dateTrigger: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center' },
  dateValue: { fontSize: 13, color: '#1F2937' },
  textArea: { backgroundColor: '#F9FAFB', borderRadius: 10, padding: 12, height: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E5E7EB', color: '#1F2937' },
  submitBtn: { backgroundColor: '#111827', padding: 16, borderRadius: 12, alignItems: 'center' },
  submitBtnText: { color: 'white', fontWeight: 'bold' },
  row: { flexDirection: 'row' }
});

export default LeaveApplicationCreateModal;