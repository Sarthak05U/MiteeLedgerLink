import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { List, Text, Title, Divider } from 'react-native-paper';

export default function AgencyProjectHistoryScreen({ route }) {
  const { workOrder, projectName } = route.params;
  const transactions = workOrder.agency_transaction || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{projectName}</Title>
        <Text>Payment History for {workOrder.work_description}</Text>
      </View>
      <Divider />

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={`₹ ${item.amount}`}
            description={`${new Date(item.date).toDateString()} • ${item.mode_of_payment}`}
            right={props => <Text {...props} style={styles.note}>{item.notes}</Text>}
            left={props => <List.Icon {...props} icon="arrow-top-right" color="red" />} // Red arrow for money OUT
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No payments made yet.</Text>}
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