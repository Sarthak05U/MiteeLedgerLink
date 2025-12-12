import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import api from '../../config/api';

export default function ClientFormScreen({ route, navigation }) {
  const clientToEdit = route.params?.client;
  const isEditMode = !!clientToEdit;

  // FIX 1: Read from '.contact', not '.phone' because you changed the DB column
  const [name, setName] = useState(clientToEdit?.name || '');
  const [contactPerson, setContactPerson] = useState(clientToEdit?.contact_person || '');
  const [contact, setContact] = useState(clientToEdit?.contact || ''); 
  const [email, setEmail] = useState(clientToEdit?.email || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name) return Alert.alert("Error", "Name is required");

    setLoading(true);
    
    // FIX 2: Create the payload with keys matching your Backend/Database EXACTLY
    const payload = { 
      name: name,
      contact_person: contactPerson, // Backend expects snake_case
      contact: contact,              // Variable is 'contact', not 'phone'
      email: email 
    };

    try {
      if (isEditMode) {
        await api.put(`/clients/${clientToEdit.id}`, payload);
        Alert.alert("Success", "Client updated");
      } else {
        await api.post('/clients', payload);
        Alert.alert("Success", "Client created");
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
            await api.delete(`/clients/${clientToEdit.id}`);
            navigation.goBack();
          } catch(e) {
            Alert.alert("Error", "Could not delete (Client might have active projects)");
          }
        }
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <TextInput label="Client Name *" value={name} onChangeText={setName} style={styles.input} mode="outlined" />
      <TextInput label="Contact Person" value={contactPerson} onChangeText={setContactPerson} style={styles.input} mode="outlined" />
      {/* Label updated to be clearer */}
      <TextInput label="Contact Number" value={contact} onChangeText={setContact} keyboardType="phone-pad" style={styles.input} mode="outlined" />
      <TextInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.input} mode="outlined" />

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button}>
        {isEditMode ? "Update Client" : "Save Client"}
      </Button>

      {isEditMode && (
        <Button mode="outlined" onPress={handleDelete} textColor="red" style={[styles.button, styles.deleteButton]}>
          Delete Client
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  button: { paddingVertical: 5, marginTop: 10 },
  deleteButton: { marginTop: 20, borderColor: 'red' }
});