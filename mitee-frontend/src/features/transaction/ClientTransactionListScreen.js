import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { List, FAB, Text, Divider, Title } from 'react-native-paper';
import api from '../../config/api';

export default function ClientTransactionListScreen({ route, navigation }) {
  // ---------------------------------------------------------
  // 1. SAFETY CHECK: Ensure a client was actually passed
  // ---------------------------------------------------------
  const client = route.params?.client;

  useEffect(() => {
    if (!client) {
      Alert.alert("Error", "No client selected!");
      navigation.goBack();
    }
  }, [client, navigation]);

  // If client is missing, stop rendering immediately to prevent crash
  if (!client) return null;


  // ---------------------------------------------------------
  // 2. MAIN LOGIC (Only runs if client exists)
  // ---------------------------------------------------------
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/transactions/client/${client.id}`);
      setTransactions(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    // Refresh list when returning from "Add Payment" screen
    const unsubscribe = navigation.addListener('focus', fetchHistory);
    return unsubscribe;
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{client.name}</Title>
        <Text>Payment History</Text>
      </View>
      <Divider />

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={`₹ ${item.amount}`}
            description={`${new Date(item.date).toDateString()} - ${item.mode_of_payment}`}
            right={props => <Text {...props} style={{alignSelf:'center', color:'gray'}}>{item.notes || ''}</Text>}
            left={props => <List.Icon {...props} icon="cash" color="green" />}
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No payments recorded yet.</Text>}
      />
      
      {/* FAB to Add New Payment */}
      <FAB
        style={styles.fab}
        icon="plus"
        label="Add Payment"
        onPress={() => navigation.navigate('ClientTransactionForm', { client })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#f9f9f9' },
  listItem: { borderBottomWidth: 1, borderBottomColor: '#eee' },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#4caf50' },
});