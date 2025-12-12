import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Keyboard, Platform } from 'react-native';
import { TextInput, Button, Title, Menu, HelperText } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker'; 
import { useFocusEffect } from '@react-navigation/native';
import api from '../../config/api';

export default function ClientTransactionFormScreen({ route, navigation }) {
  const { client } = route.params;
  
  // State for form fields
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [mode, setMode] = useState(1); 
  const [projectId, setProjectId] = useState('');
  const [projectName, setProjectName] = useState('');
  
  // Date State
  const [date, setDate] = useState(new Date()); 
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [loading, setLoading] = useState(false);

  // Data
  const [projects, setProjects] = useState([]);

  // Menus
  const [modeMenuVisible, setModeMenuVisible] = useState(false);
  const [projectMenuVisible, setProjectMenuVisible] = useState(false);

  const modeLabels = {
    1: "Cash",
    2: "UPI",
    3: "Cheque",
    4: "Net Banking (NEFT/RTGS)"
  };

  // CORRECT SYNTAX: useFocusEffect wraps useCallback. 
  // The dependency array [client.id] goes INSIDE useCallback.
  useFocusEffect(
    useCallback(() => {
      const fetchClientProjects = async () => {
        try {
          const response = await api.get(`/clients/${client.id}`);
          if (response.data && response.data.project) {
            setProjects(response.data.project);
          }
        } catch (error) {
          console.error("Error fetching projects:", error);
        }
      };

      fetchClientProjects();
    }, [client.id]) // <--- Dependencies belong to useCallback
  ); // <--- useFocusEffect closes here. NO second argument.

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false); 
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSubmit = async () => {
    if (!amount) return Alert.alert("Error", "Amount is required");
    if (!projectId) return Alert.alert("Error", "Please select a Project");

    setLoading(true);
    
    const payload = {
      clientId: client.id,
      projectId: parseInt(projectId),
      amount: parseFloat(amount),
      date: date.toISOString(), 
      mode: mode,
      notes: notes
    };

    try {
      await api.post('/transactions/client', payload);
      Alert.alert("Success", "Payment Recorded!");
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.title}>Receive Payment</Title>
      <Title style={styles.subtitle}>from {client.name}</Title>
      
      {/* DATE PICKER FIELD */}
      <View style={styles.dropdownContainer}>
        <View>
          <TextInput
            label="Transaction Date"
            value={date.toDateString()} 
            mode="outlined"
            editable={false} 
            right={<TextInput.Icon icon="calendar" />}
            style={styles.input}
          />
          <TouchableOpacity 
            style={StyleSheet.absoluteFill} 
            onPress={() => {
               Keyboard.dismiss(); 
               setShowDatePicker(true);
            }}
          />
        </View>
        
        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
          />
        )}
      </View>

      {/* PROJECT DROPDOWN */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={projectMenuVisible}
          onDismiss={() => setProjectMenuVisible(false)}
          anchor={
            <View>
              <TextInput
                label="Select Project *"
                value={projectName}
                mode="outlined"
                editable={false} 
                right={<TextInput.Icon icon="menu-down" />}
                style={styles.input}
              />
              <TouchableOpacity 
                style={StyleSheet.absoluteFill} 
                onPress={() => {
                   Keyboard.dismiss(); 
                   setProjectMenuVisible(true);
                }}
              />
            </View>
          }
        >
          {projects.length > 0 ? (
            projects.map(p => (
              <Menu.Item 
                key={p.id} 
                onPress={() => { setProjectId(p.id); setProjectName(p.name); setProjectMenuVisible(false); }} 
                title={p.name} 
              />
            ))
          ) : (
             <Menu.Item title="No Projects Found" disabled />
          )}
        </Menu>
        {!projectId && <HelperText type="info">Select the project this payment belongs to</HelperText>}
      </View>

      <TextInput 
        label="Amount (₹) *" 
        value={amount} 
        onChangeText={setAmount} 
        keyboardType="numeric" 
        style={styles.input} 
        mode="outlined" 
      />
      
      {/* MODE DROPDOWN */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={modeMenuVisible}
          onDismiss={() => setModeMenuVisible(false)}
          anchor={
            <View>
              <TextInput
                label="Payment Mode"
                value={modeLabels[mode]}
                mode="outlined"
                editable={false}
                right={<TextInput.Icon icon="menu-down" />}
                style={styles.input}
              />
              <TouchableOpacity 
                style={StyleSheet.absoluteFill} 
                onPress={() => {
                   Keyboard.dismiss(); 
                   setModeMenuVisible(true);
                }}
              />
            </View>
          }
        >
          <Menu.Item onPress={() => { setMode(1); setModeMenuVisible(false); }} title="Cash" />
          <Menu.Item onPress={() => { setMode(2); setModeMenuVisible(false); }} title="UPI" />
          <Menu.Item onPress={() => { setMode(3); setModeMenuVisible(false); }} title="Cheque" />
          <Menu.Item onPress={() => { setMode(4); setModeMenuVisible(false); }} title="Net Banking" />
        </Menu>
      </View>
      
      <TextInput 
        label="Notes (Optional)" 
        value={notes} 
        onChangeText={setNotes} 
        style={styles.input} 
        mode="outlined" 
      />

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button} buttonColor="#4caf50">
        Save Transaction
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { textAlign: 'center', fontSize: 20 },
  subtitle: { textAlign: 'center', marginBottom: 20, fontSize: 16, color: 'gray' },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  button: { paddingVertical: 5, marginTop: 10 },
  dropdownContainer: { marginBottom: 5 }
});