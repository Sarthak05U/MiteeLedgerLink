import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
// 1. Added IconButton to imports
import { List, FAB, Text, Chip, IconButton } from 'react-native-paper';
import api from '../../config/api';
import { useIsFocused } from '@react-navigation/native';

export default function AgencyListScreen({ navigation }) {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  const fetchAgencies = async () => {
    try {
      setLoading(true);
      const response = await api.get('/agencies');
      setAgencies(response.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) fetchAgencies();
  }, [isFocused]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={agencies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={() => (
               <View style={{flexDirection: 'row', marginTop: 5, alignItems: 'center'}}>
                  <Text style={{color: 'gray', marginRight: 10}}>
                    {item.agency_contact_person?.[0]?.name || 'No Contact'}
                  </Text>
                  {item.service_type && (
                    <Chip style={{height: 24}} textStyle={{fontSize: 10, marginVertical: 0, marginHorizontal: 8}}>{item.service_type.name}</Chip>
                  )}
               </View>
            )}
            left={props => <List.Icon {...props} icon="briefcase" />}
            
            // 2. RIGHT SIDE: Pen Icon for Editing
            right={props => (
              <IconButton 
                {...props} 
                icon="pencil" 
                color="gray"
                onPress={() => navigation.navigate('AgencyForm', { agency: item })} // Go to Edit Form
              />
            )}

            // 3. MAIN CLICK: Go to Details (Drill Down)
            onPress={() => navigation.navigate('AgencyDetail', { agencyId: item.id })}
            
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No agencies found.</Text>}
      />
      
      {/* FAB for Adding New Agency */}
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('AgencyForm')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listItem: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 5 },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#03dac6' },
});