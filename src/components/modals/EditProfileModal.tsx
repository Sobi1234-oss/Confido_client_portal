import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, ActivityIndicator, Platform, KeyboardAvoidingView,
  Dimensions, TouchableWithoutFeedback, Keyboard, FlatList
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useCountriesQuery, useStatesQuery } from '../../apis/queries';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// A dedicated sub-component for selecting Country/State without scrolling bugs
const SearchableSelector = ({ visible, data, onSelect, onClose, title }: any) => {
  const [search, setSearch] = useState('');
  const filteredData = data.filter((item: any) => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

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
          />
        </View>

        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.listItem} 
              onPress={() => { onSelect(item); setSearch(''); }}
            >
              <Text style={styles.listItemText}>{item.name}</Text>
              <Feather name="chevron-right" size={16} color="#E2E8F0" />
            </TouchableOpacity>
          )}
          initialNumToRender={20}
        />
      </SafeAreaView>
    </Modal>
  );
};

const EditProfileModal = ({ isOpen, onClose, clientData, onSave, isPending }: any) => {
  const [formData, setFormData] = useState<any>({});
  const [errors, setErrors] = useState<any>({});
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(null);
  
  // Modal visibility states for selectors
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);

  const { data: countries = [] } = useCountriesQuery();
  const { data: states = [] } = useStatesQuery(selectedCountryId);

  useEffect(() => {
    if (isOpen && clientData) {
      setFormData({
        email: clientData.email || '',
        country: clientData.country || '',
        city: clientData.city || '',
        state: clientData.state || '',
        postal_code: clientData.postal_code || '',
      });
      const matched = countries.find((c: any) => c.name === clientData.country);
      if (matched) setSelectedCountryId(matched.id);
    }
  }, [isOpen, clientData, countries]);

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev: any) => ({ ...prev, [name]: null }));
  };

  return (
    <Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
          style={styles.centeredView}
        >
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Edit Profile Details</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Feather name="x" size={22} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollArea}>
              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <TextInput
                  style={styles.input}
                  value={formData.email}
                  onChangeText={(val) => handleInputChange('email', val)}
                  placeholder="Enter email"
                />
              </View>

              {/* Country Selection - Triggers Searchable Modal */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>COUNTRY</Text>
                <TouchableOpacity 
                  style={styles.pickerTrigger} 
                  onPress={() => setShowCountryPicker(true)}
                >
                  <Text style={[styles.pickerValue, !formData.country && {color: '#9CA3AF'}]}>
                    {formData.country || "Select Country"}
                  </Text>
                  <Feather name="chevron-down" size={18} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* State Selection */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>STATE</Text>
                <TouchableOpacity 
                  style={[styles.pickerTrigger, !selectedCountryId && styles.disabledInput]} 
                  onPress={() => selectedCountryId && setShowStatePicker(true)}
                >
                  <Text style={[styles.pickerValue, !formData.state && {color: '#9CA3AF'}]}>
                    {formData.state || "Select State"}
                  </Text>
                  <Feather name="chevron-down" size={18} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>CITY</Text>
                <TextInput
                  style={styles.input}
                  value={formData.city}
                  onChangeText={(val) => handleInputChange('city', val)}
                  placeholder="Enter city"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>POSTAL CODE</Text>
                <TextInput
                  style={styles.input}
                  value={formData.postal_code}
                  onChangeText={(val) => handleInputChange('postal_code', val)}
                  placeholder="Enter postal code"
                />
              </View>
            </ScrollView>

            <View style={styles.footerRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={() => onSave(formData)}
                disabled={isPending}
              >
                {isPending ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>UPDATE</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>

      {/* Country Modal Picker */}
      <SearchableSelector
        visible={showCountryPicker}
        title="Select Country"
        data={countries}
        onClose={() => setShowCountryPicker(false)}
        onSelect={(item: any) => {
          handleInputChange('country', item.name);
          handleInputChange('state', '');
          setSelectedCountryId(item.id);
          setShowCountryPicker(false);
        }}
      />

      {/* State Modal Picker */}
      <SearchableSelector
        visible={showStatePicker}
        title="Select State"
        data={states}
        onClose={() => setShowStatePicker(false)}
        onSelect={(item: any) => {
          handleInputChange('state', item.name);
          setShowStatePicker(false);
        }}
      />
    </Modal>
  );
};

// Internal Import helper
import { SafeAreaView } from 'react-native-safe-area-context';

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
  disabledInput: { backgroundColor: '#F3F4F6', opacity: 0.6 },
  footerRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
  submitBtn: { flex: 1, backgroundColor: '#111827', padding: 16, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { flex: 1, backgroundColor: '#F3F4F6', padding: 16, borderRadius: 10, alignItems: 'center' },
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

export default EditProfileModal;