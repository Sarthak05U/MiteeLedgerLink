import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
// Added Chip
import { List, FAB, Text, IconButton, Chip } from 'react-native-paper';
import api from '../../config/api';
import { useFocusEffect } from '@react-navigation/native';

export default function ProjectListScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const fetchProjects = async () => {
        try {
          const response = await api.get('/projects');
          setProjects(response.data);
        } catch (error) {
          console.log(error);
        } finally {
          setLoading(false);
        }
      };

      fetchProjects();
    }, [])
  );

  const getStatusChip = (status) => {
    if (status === 2) {
      return <Chip icon="check" style={styles.completedChip} textStyle={{color:'white'}}>Completed</Chip>;
    }
    return <Chip icon="progress-clock" style={styles.ongoingChip}>Ongoing</Chip>;
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={projects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <List.Item
            title={item.name}
            description={() => (
              <View>
                <Text style={{color:'gray', marginBottom: 4}}>
                  {item.client ? `Client: ${item.client.name}` : 'No Client Assigned'}
                </Text>
                {getStatusChip(item.status)}
              </View>
            )}
            left={props => <List.Icon {...props} icon="office-building" />}
            
            // 1. UPDATE ICON
            // Fix: Use iconColor and avoid spreading {...props} which might cause conflicts
            right={props => (
              <IconButton 
                icon="pencil" 
                iconColor="gray"
                onPress={() => navigation.navigate('ProjectForm', { project: item })}
                style={props.style} 
              />
            )}
            
            // 2. MAIN CLICK: Work Order List
            onPress={() => navigation.navigate('WorkOrderList', { project: item })}
            
            style={styles.listItem}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No projects found.</Text>}
      />
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('ProjectForm')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listItem: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 10 },
  emptyText: { textAlign: 'center', marginTop: 50, color: 'gray' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#ff0266' },
  
  // Status Styles
  ongoingChip: { backgroundColor: '#e3f2fd', alignSelf: 'flex-start', height: 26 },
  completedChip: { backgroundColor: '#4caf50', alignSelf: 'flex-start', height: 26 },
});