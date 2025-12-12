import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, Title, Divider, Card, Paragraph, IconButton } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../config/api';

export default function ClientDetailScreen({ route, navigation }) {
  const { clientId } = route.params;
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const fetchDetails = async () => {
        try {
          if (!clientData) setLoading(true);
          const response = await api.get(`/clients/${clientId}`);
          setClientData(response.data);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchDetails();
    }, [clientId])
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;
  if (!clientData) return null;

  const renderProjectRow = ({ item }) => {
    // 1. Client's Budget (Revenue)
    const projectValue = parseFloat(item.total_cost_agreed) || 0;
    
    // 2. Total Agency Costs (Expenses)
    const agencyCosts = item.project_work_order 
      ? item.project_work_order.reduce((sum, order) => sum + parseFloat(order.total_cost_agreed), 0)
      : 0;

    // 3. Projected Profit
    const profit = projectValue - agencyCosts;

    // 4. Payment Tracking (Money In)
    const received = item.client_transaction 
      ? item.client_transaction.reduce((sum, txn) => sum + parseFloat(txn.amount), 0)
      : 0;
    const pendingFromClient = projectValue - received;

    return (
      <Card 
        style={styles.card} 
        onPress={() => navigation.navigate('ClientProjectHistory', { project: item, clientName: clientData.name })}
      >
        <Card.Content>
          {/* Header Row: Title + Date + Action Buttons */}
          <View style={styles.titleRow}>
            <View style={{flex: 1}}>
              <Title style={styles.projectTitle}>{item.name}</Title>
              <Paragraph style={{color:'gray', fontSize: 11}}>
                {item.start_date ? new Date(item.start_date).toDateString() : 'N/A'}
              </Paragraph>
            </View>
            <IconButton 
              icon="cash-plus" color="#4caf50" size={24} style={{margin:0}}
              onPress={() => navigation.navigate('ClientTransactionForm', { client: clientData })}
            />
            <IconButton 
              icon="cash-minus" color="#f44336" size={24} style={{margin:0}}
              onPress={() => navigation.navigate('WorkOrderList', { project: item })}
            />
          </View>
          
          <Divider style={{marginBottom:10, marginTop: 5}} />
          
          {/* MAIN ROW: Budget | Received | Due */}
          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Budget</Text>
              <Text style={styles.value}>₹{projectValue}</Text>
            </View>
            <View>
              <Text style={styles.label}>Received</Text>
              <Text style={[styles.value, {color:'green'}]}>₹{received}</Text>
            </View>
            <View>
              <Text style={styles.label}>Due</Text>
              <Text style={[styles.value, {color:'red'}]}>₹{pendingFromClient}</Text>
            </View>
          </View>

          <Divider style={{marginVertical: 10}} />

          {/* FOOTER ROW: Costs | Profit */}
          <View style={[styles.row, {opacity: 0.9, marginTop: 5}]}>
            <View>
              <Text style={styles.footerLabel}>Agency Costs (Est.)</Text>
              <Text style={[styles.footerValue, {color:'orange'}]}>₹{agencyCosts}</Text>
            </View>
            <View>
              <Text style={styles.footerLabel}>Net Profit</Text>
              <Text style={[styles.footerValue, {color: profit >= 0 ? '#2196f3' : 'red'}]}>
                ₹{profit}
              </Text>
            </View>
          </View>

        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{clientData.name}</Title>
        <Text>Contact: {clientData.contact_person || clientData.contact}</Text>
      </View>
      <Divider />
      <Title style={styles.sectionTitle}>Project Profitability ({clientData.project?.length || 0})</Title>
      
      <FlatList
        data={clientData.project}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProjectRow}
        ListEmptyComponent={<Text style={styles.emptyText}>No active projects.</Text>}
        contentContainerStyle={{paddingBottom: 20}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#fff' },
  sectionTitle: { padding: 15, fontSize: 16, color: '#666' },
  card: { marginHorizontal: 15, marginBottom: 10, borderRadius: 8, elevation: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  projectTitle: { fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 11, color: 'gray', marginBottom: 2 },
  value: { fontSize: 15, fontWeight: 'bold' },
  footerLabel: { fontSize: 10, color: 'gray' },
  footerValue: { fontSize: 14, fontWeight: '600' },
  emptyText: { textAlign: 'center', marginTop: 30, color: 'gray' },
});