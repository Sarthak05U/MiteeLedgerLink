import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text, Keyboard } from 'react-native';
import { TextInput, Button, HelperText, Title, Divider, Menu } from 'react-native-paper';
import api from '../../config/api';

export default function AgencyFormScreen({ route, navigation }) {
  const agencyToEdit = route.params?.agency;
  const isEditMode = !!agencyToEdit;

  const [name, setName] = useState(agencyToEdit?.name || '');
  const [serviceTypeId, setServiceTypeId] = useState(agencyToEdit?.service_type_id?.toString() || '');
  const [serviceTypeName, setServiceTypeName] = useState(agencyToEdit?.service_type?.name || '');
  
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    const fetchServiceTypes = async () => {
      try {
        const response = await api.get('/agencies/service-types/list');
        setServiceTypes(response.data);
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };
    fetchServiceTypes();
  }, []);

  const handleSubmit = async () => {
    if (!name || !serviceTypeId) return Alert.alert("Error", "Name and Service Type are required");
    if (!isEditMode && !contactName) return Alert.alert("Error", "Primary Contact Name is required");

    setLoading(true);
    
    const payload = {
      name,
      serviceTypeId: parseInt(serviceTypeId),
      contacts: isEditMode ? [] : [{
        name: contactName,
        phone: contactPhone
      }]
    };

    try {
      if (isEditMode) {
        await api.put(`/agencies/${agencyToEdit.id}`, payload);
        Alert.alert("Success", "Agency updated");
      } else {
        await api.post('/agencies', payload);
        Alert.alert("Success", "Agency created");
      }
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert("Delete", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive", 
        onPress: async () => {
          try {
            await api.delete(`/agencies/${agencyToEdit.id}`);
            navigation.goBack();
          } catch(e) { Alert.alert("Error", "Could not delete"); }
        }
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.title}>{isEditMode ? "Edit Agency" : "New Agency"}</Title>
      
      <TextInput label="Agency Name *" value={name} onChangeText={setName} style={styles.input} mode="outlined" />
      
      {/* SERVICE TYPE DROPDOWN - ROBUST FIX */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <TouchableOpacity onPress={() => { Keyboard.dismiss(); setMenuVisible(true); }}>
              <TextInput
                label="Service Type *"
                value={serviceTypeName}
                mode="outlined"
                style={styles.input}
                editable={false} // Disable native input
                right={<TextInput.Icon icon="menu-down" />}
                // THE FIX: 'render' prop replaces the Input Field with a simple Text View
                // This prevents focus issues completely.
                render={(props) => (
                  <View style={{ justifyContent: 'center', height: 50, paddingHorizontal: 16 }}>
                    <Text style={{ fontSize: 16, color: 'black' }}>
                      {serviceTypeName}
                    </Text>
                  </View>
                )}
              />
            </TouchableOpacity>
          }
        >
          {serviceTypes.map((service) => (
            <Menu.Item 
              key={service.id} 
              onPress={() => {
                setServiceTypeId(service.id);
                setServiceTypeName(service.service_type || service.name);
                setMenuVisible(false);
              }} 
              title={service.service_type || service.name} 
            />
          ))}
        </Menu>
      </View>

      {!isEditMode && (
        <>
          <Divider style={{marginVertical: 15}} />
          <Title style={{fontSize: 16, marginBottom: 10}}>Primary Contact Person</Title>
          <TextInput label="Contact Name *" value={contactName} onChangeText={setContactName} style={styles.input} mode="outlined" />
          <TextInput label="Phone" value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" style={styles.input} mode="outlined" />
        </>
      )}

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button}>
        {isEditMode ? "Update Agency" : "Save Agency"}
      </Button>

      {isEditMode && (
        <Button mode="outlined" onPress={handleDelete} textColor="red" style={[styles.button, styles.deleteButton]}>
          Delete Agency
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { marginBottom: 20, textAlign: 'center' },
  input: { marginBottom: 10, backgroundColor: '#fff' },
  button: { paddingVertical: 5, marginTop: 10 },
  deleteButton: { marginTop: 20, borderColor: 'red' },
  dropdownContainer: { marginBottom: 5 }
});