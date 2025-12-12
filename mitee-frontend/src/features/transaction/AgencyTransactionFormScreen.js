import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { TextInput, Button, Title, HelperText, Menu } from 'react-native-paper';
import api from '../../config/api';

export default function AgencyTransactionFormScreen({ route, navigation }) {
  // We pass the Work Order so we know WHO and WHAT we are paying for
  const { workOrder } = route.params;
  
  const [amount, setAmount] = useState('');
  
  // Mode is now an Integer: 1=Cash, 2=UPI, 3=Cheque, 4=Net Banking
  const [mode, setMode] = useState(1); 
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Dropdown Menu State
  const [visible, setVisible] = useState(false);
  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  // Mapping for Display
  const modeLabels = {
    1: "Cash",
    2: "UPI",
    3: "Cheque",
    4: "Net Banking (NEFT/RTGS)"
  };

  const handleSubmit = async () => {
    if (!amount) return Alert.alert("Error", "Amount is required");

    setLoading(true);
    
    const payload = {
      workOrderId: workOrder.id,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      mode: mode, // Sending Integer (1, 2, 3, or 4)
      notes: notes
    };

    try {
      await api.post('/transactions/agency', payload);
      Alert.alert("Success", "Payment Recorded!");
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save payment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.title}>Pay {workOrder.agency.name}</Title>
      <HelperText type="info" style={styles.centerText}>
        For: {workOrder.work_description}
      </HelperText>
      
      <TextInput 
        label="Amount (₹) *" 
        value={amount} 
        onChangeText={setAmount} 
        keyboardType="numeric" 
        style={styles.input} 
        mode="outlined" 
      />
      
      {/* DROPDOWN MENU FOR MODE */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            <TouchableOpacity onPress={openMenu}>
              <TextInput
                label="Payment Mode"
                value={modeLabels[mode]}
                mode="outlined"
                editable={false} // Prevent typing, force selection
                right={<TextInput.Icon icon="menu-down" onPress={openMenu} />}
                style={styles.input}
              />
            </TouchableOpacity>
          }
        >
          <Menu.Item onPress={() => { setMode(1); closeMenu(); }} title="Cash" />
          <Menu.Item onPress={() => { setMode(2); closeMenu(); }} title="UPI" />
          <Menu.Item onPress={() => { setMode(3); closeMenu(); }} title="Cheque" />
          <Menu.Item onPress={() => { setMode(4); closeMenu(); }} title="Net Banking (NEFT/RTGS)" />
        </Menu>
      </View>
      
      <TextInput 
        label="Notes / Cheque No." 
        value={notes} 
        onChangeText={setNotes} 
        style={styles.input} 
        mode="outlined" 
      />

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button} buttonColor="#ff0266">
        Record Payment
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { textAlign: 'center' },
  centerText: { textAlign: 'center', marginBottom: 20 },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  button: { paddingVertical: 5, marginTop: 10 },
  dropdownContainer: { marginBottom: 0 } // Wrapper to keep layout clean
});