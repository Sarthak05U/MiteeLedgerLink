import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { List, Text, Title, Divider } from 'react-native-paper';

export default function ClientProjectHistoryScreen({ route }) {
  const { project, clientName } = route.params;
  const transactions = project.client_transaction || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{project.name}</Title>
        <Text>Received from: {clientName}</Text>
      </View>
      <Divider />

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={`₹ ${item.amount}`}
            description={`${new Date(item.date).toDateString()} • Mode: ${item.mode_of_payment === 1 ? 'Cash' : item.mode_of_payment === 2 ? 'UPI' : item.mode_of_payment === 3 ? 'Cheque' : 'Net Banking'}`}
            right={props => <Text {...props} style={styles.note}>{item.notes}</Text>}
            left={props => <List.Icon {...props} icon="arrow-bottom-left" color="green" />} // Green arrow for money IN
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No payments received for this project yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20, backgroundColor: '#f9f9f9' },
  listItem: { borderBottomWidth: 1, borderBottomColor: '#eee' },
  note: { alignSelf: 'center', color: 'gray', maxWidth: 100, textAlign: 'right' },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' }
});