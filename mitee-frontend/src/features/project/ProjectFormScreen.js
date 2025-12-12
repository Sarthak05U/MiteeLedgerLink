import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Keyboard, Platform } from 'react-native';
import { TextInput, Button, HelperText, Title, Menu } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../../config/api';

export default function ProjectFormScreen({ route, navigation }) {
  const projectToEdit = route.params?.project;
  const isEditMode = !!projectToEdit;

  // Form State
  const [name, setName] = useState(projectToEdit?.name || '');
  const [clientId, setClientId] = useState(projectToEdit?.client_id?.toString() || '');
  const [clientName, setClientName] = useState(projectToEdit?.client?.name || ''); 
  
  // NEW: Project Budget / Cost
  const [totalCost, setTotalCost] = useState(
    projectToEdit?.total_cost_agreed 
    ? projectToEdit.total_cost_agreed.toString() 
    : ''
  );

  const [startDate, setStartDate] = useState(
    projectToEdit?.start_date 
      ? new Date(projectToEdit.start_date)
      : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [visible, setVisible] = useState(false);
  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  useFocusEffect(
    useCallback(() => {
      const fetchClients = async () => {
        try {
          const response = await api.get('/clients');
          setClients(response.data);
        } catch (error) { console.error(error); }
      };
      fetchClients();
    }, [])
  );

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false); 
    if (selectedDate) setStartDate(selectedDate);
  };

  const handleSubmit = async () => {
    if (!name || !clientId) return Alert.alert("Error", "Name and Client are required");

    setLoading(true);
    
    const payload = {
      name,
      clientId: parseInt(clientId),
      startDate: startDate.toISOString(),
      // NEW: Send Total Cost
      totalCost: totalCost ? parseFloat(totalCost) : 0 
    };

    try {
      if (isEditMode) {
        await api.put(`/projects/${projectToEdit.id}`, payload);
        Alert.alert("Success", "Project updated");
      } else {
        await api.post('/projects', payload);
        Alert.alert("Success", "Project created");
      }
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.title}>{isEditMode ? "Edit Project" : "New Project"}</Title>
      
      <TextInput 
        label="Project / Site Name *" 
        value={name} 
        onChangeText={setName} 
        style={styles.input} 
        mode="outlined" 
      />

      {/* NEW: Project Value Input */}
      <TextInput 
        label="Total Project Value (₹)" 
        value={totalCost} 
        onChangeText={setTotalCost} 
        keyboardType="numeric"
        style={styles.input} 
        mode="outlined" 
        placeholder="Client's Budget"
      />

      {/* Date Picker */}
      <View style={styles.dropdownContainer}>
        <View>
          <TextInput
            label="Start Date"
            value={startDate.toDateString()}
            mode="outlined"
            editable={false} 
            right={<TextInput.Icon icon="calendar" />}
            style={styles.input}
          />
          <TouchableOpacity 
            style={StyleSheet.absoluteFill} 
            onPress={() => { Keyboard.dismiss(); setShowDatePicker(true); }}
          />
        </View>
        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={startDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
          />
        )}
      </View>
      
      {/* Client Dropdown */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            <View>
                <TextInput
                  label="Select Client *"
                  value={clientName}
                  mode="outlined"
                  editable={false} 
                  right={<TextInput.Icon icon="menu-down" />} 
                  style={styles.input}
                />
                <TouchableOpacity 
                    style={StyleSheet.absoluteFill} 
                    onPress={() => { Keyboard.dismiss(); openMenu(); }}
                />
            </View>
          }
        >
          {clients.map((client) => (
            <Menu.Item 
              key={client.id} 
              onPress={() => {
                setClientId(client.id);
                setClientName(client.name);
                closeMenu();
              }} 
              title={client.name} 
            />
          ))}
        </Menu>
      </View>

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button}>
        {isEditMode ? "Update Project" : "Save Project"}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { marginBottom: 20, textAlign: 'center' },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  button: { paddingVertical: 5, marginTop: 10 },
  dropdownContainer: { marginBottom: 5 }
});