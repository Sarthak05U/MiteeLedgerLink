import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { List, FAB, Text, Title, Divider, IconButton } from 'react-native-paper';
import api from '../../config/api';

export default function WorkOrderListScreen({ route, navigation }) {
  const { project } = route.params; 
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/work-orders/project/${project.id}`);
      setOrders(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchOrders);
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => {
    // Calculate totals locally
    const totalPaid = item.agency_transaction 
      ? item.agency_transaction.reduce((sum, txn) => sum + parseFloat(txn.amount), 0) 
      : 0;
    const balance = parseFloat(item.total_cost_agreed) - totalPaid;

    return (
      <View style={styles.card}>
        <List.Item
          title={item.agency.name}
          description={item.work_description}
          left={props => <List.Icon {...props} icon="briefcase" />}
          
          // --- THIS IS WHERE YOU CALL AGENCY TRANSACTION FORM ---
          right={props => (
            <IconButton 
              {...props} 
              icon="cash-minus" 
              color="red"
              onPress={() => navigation.navigate('AgencyTransactionForm', { workOrder: item })}
            />
          )}
          // -----------------------------------------------------
        />
        <Divider />
        <View style={styles.statsRow}>
          <View>
            <Text style={styles.label}>Agreed</Text>
            <Text style={styles.value}>₹{item.total_cost_agreed}</Text>
          </View>
          <View>
            <Text style={styles.label}>Paid</Text>
            <Text style={[styles.value, {color: 'green'}]}>₹{totalPaid}</Text>
          </View>
          <View>
            <Text style={styles.label}>Balance</Text>
            <Text style={[styles.value, {color: 'red'}]}>₹{balance}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{project.name}</Title>
        <Text>Assigned Agencies & Status</Text>
      </View>
      
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 80 }}
        ListEmptyComponent={<Text style={styles.emptyText}>No agencies assigned yet.</Text>}
      />

      <FAB
        style={styles.fab}
        icon="plus"
        label="Assign Agency"
        onPress={() => navigation.navigate('WorkOrderForm', { project })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#fff', marginBottom: 10 },
  card: { backgroundColor: '#fff', marginHorizontal: 15, marginBottom: 10, borderRadius: 8, elevation: 2, padding: 5 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 15 },
  label: { fontSize: 12, color: 'gray' },
  value: { fontSize: 16, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#6200ee' },
});