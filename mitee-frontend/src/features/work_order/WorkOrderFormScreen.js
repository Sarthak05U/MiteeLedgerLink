import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Keyboard } from 'react-native';
import { TextInput, Button, Title, HelperText, Menu } from 'react-native-paper';
import api from '../../config/api';

export default function WorkOrderFormScreen({ route, navigation }) {
  const { project } = route.params;
  
  const [agencyId, setAgencyId] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [serviceTypeId, setServiceTypeId] = useState('');
  const [serviceTypeName, setServiceTypeName] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [loading, setLoading] = useState(false);

  const [agencies, setAgencies] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);

  const [agencyMenuVisible, setAgencyMenuVisible] = useState(false);
  const [serviceMenuVisible, setServiceMenuVisible] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [agencyRes, serviceRes] = await Promise.all([
          api.get('/agencies'),
          // Make sure this matches your actual API route (check server.js/routes)
          // Based on your previous setup, it is likely /agencies/service-types
          api.get('/agencies/service-types/list') 
        ]);
        setAgencies(agencyRes.data);
        setServiceTypes(serviceRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        Alert.alert("Error", "Could not load form data");
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!agencyId || !serviceTypeId || !totalCost) {
      return Alert.alert("Error", "All fields are required");
    }

    setLoading(true);
    
    const payload = {
      projectId: project.id,
      agencyId: parseInt(agencyId),
      serviceTypeId: parseInt(serviceTypeId),
      totalCost: parseFloat(totalCost)
    };

    try {
      await api.post('/work-orders', payload);
      Alert.alert("Success", "Agency Assigned!");
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not assign agency.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.title}>Assign Agency</Title>
      <Title style={styles.subtitle}>to Project: {project.name}</Title>
      
      {/* 1. AGENCY DROPDOWN (Pointer Events Method) */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={agencyMenuVisible}
          onDismiss={() => setAgencyMenuVisible(false)}
          anchor={
            <TouchableOpacity 
              onPress={() => {
                Keyboard.dismiss(); 
                setAgencyMenuVisible(true);
              }}
            >
              <View pointerEvents="none">
                <TextInput
                  label="Select Agency *"
                  value={agencyName}
                  mode="outlined"
                  editable={false} 
                  right={<TextInput.Icon icon="menu-down" />} 
                  style={styles.input}
                />
              </View>
            </TouchableOpacity>
          }
        >
          {agencies.map((agency) => (
            <Menu.Item 
              key={agency.id} 
              onPress={() => {
                setAgencyId(agency.id);
                setAgencyName(agency.name);
                setAgencyMenuVisible(false);
              }} 
              title={agency.name} 
            />
          ))}
        </Menu>
      </View>

      {/* 2. SERVICE TYPE DROPDOWN (Pointer Events Method) */}
      <View style={styles.dropdownContainer}>
        <Menu
          visible={serviceMenuVisible}
          onDismiss={() => setServiceMenuVisible(false)}
          anchor={
            <TouchableOpacity 
              onPress={() => {
                Keyboard.dismiss(); 
                setServiceMenuVisible(true);
              }}
            >
              <View pointerEvents="none">
                <TextInput
                  label="Type of Work (Service) *"
                  value={serviceTypeName}
                  mode="outlined"
                  editable={false} 
                  right={<TextInput.Icon icon="briefcase" />} 
                  style={styles.input}
                />
              </View>
            </TouchableOpacity>
          }
        >
          {serviceTypes.map((service) => (
            <Menu.Item 
              key={service.id} 
              onPress={() => {
                setServiceTypeId(service.id);
                // FIX: Use 'service.service_type' to match your DB/API
                setServiceTypeName(service.service_type); 
                setServiceMenuVisible(false);
              }} 
              // FIX: Use 'service.service_type' here too
              title={service.service_type} 
            />
          ))}
        </Menu>
        {!serviceTypeId && <HelperText type="info">e.g. Electrical, Plumbing</HelperText>}
      </View>

      {/* 3. COST INPUT */}
      <TextInput 
        label="Total Agreed Cost (₹) *" 
        value={totalCost} 
        onChangeText={setTotalCost} 
        keyboardType="numeric" 
        style={styles.input} 
        mode="outlined" 
      />

      <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.button}>
        Assign Agency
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