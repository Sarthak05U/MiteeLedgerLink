import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Alert, ActivityIndicator } from 'react-native';
// Added IconButton
import { List, FAB, Text, IconButton } from 'react-native-paper';
import api from '../../config/api';
import { useIsFocused } from '@react-navigation/native';

export default function ClientListScreen({ navigation }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) fetchClients();
  }, [isFocused]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={clients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={item.contact_person || item.contact || "No Contact Info"}
            left={props => <List.Icon {...props} icon="account" />}
            
            // 2. RIGHT SIDE: Pen Icon for Editing
            right={props => (
              <IconButton 
                {...props} 
                icon="pencil" 
                color="gray"
                onPress={() => navigation.navigate('ClientForm', { client: item })}
              />
            )}

            // 3. MAIN CLICK: Go to Details (Drill Down)
            onPress={() => navigation.navigate('ClientDetail', { clientId: item.id })}
            
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No clients found. Add one!</Text>}
      />
      
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('ClientForm')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listItem: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 5 },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#6200ee' },
});