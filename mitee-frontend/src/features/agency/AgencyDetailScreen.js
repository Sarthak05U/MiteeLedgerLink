import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
// 1. Import IconButton
import { List, Text, Title, Divider, Card, Paragraph, IconButton } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../config/api';

export default function AgencyDetailScreen({ route, navigation }) {
  const { agencyId } = route.params;
  const [agencyData, setAgencyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ paidThisMonth: 0, totalPending: 0 });

  // 2. Use useFocusEffect so stats refresh when you return from making a payment
  useFocusEffect(
    useCallback(() => {
      const fetchDetails = async () => {
        try {
          // Keep loading true only on initial load to avoid flicker
          if (!agencyData) setLoading(true); 
          const response = await api.get(`/agencies/${agencyId}`);
          setAgencyData(response.data);
          calculateStats(response.data);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchDetails();
    }, [agencyId])
  );

  const calculateStats = (data) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    let monthPay = 0;
    let pendingTotal = 0;

    if (data.project_work_order) {
      data.project_work_order.forEach(order => {
        const agreed = parseFloat(order.total_cost_agreed) || 0;
        let paidForOrder = 0;

        if (order.agency_transaction) {
          order.agency_transaction.forEach(txn => {
            const amount = parseFloat(txn.amount);
            paidForOrder += amount;

            const tDate = new Date(txn.date);
            if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
              monthPay += amount;
            }
          });
        }
        pendingTotal += (agreed - paidForOrder);
      });
    }

    setStats({ paidThisMonth: monthPay, totalPending: pendingTotal });
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#6200ee" /></View>;
  if (!agencyData) return null;

  const renderProjectRow = ({ item }) => {
    const agreed = parseFloat(item.total_cost_agreed) || 0;
    const paid = item.agency_transaction 
      ? item.agency_transaction.reduce((sum, txn) => sum + parseFloat(txn.amount), 0)
      : 0;
    const balance = agreed - paid;

    return (
      <Card 
        style={styles.card} 
        // Main Click: View History
        onPress={() => navigation.navigate('AgencyProjectHistory', { workOrder: item, projectName: item.project.name })}
      >
        <Card.Content>
          {/* Header Row: Title + Payment Button */}
          <View style={styles.titleRow}>
            <View style={{flex: 1}}>
              <Title style={styles.projectTitle}>{item.project.name}</Title>
              <Paragraph style={{color:'gray', marginBottom:5}}>{item.work_description}</Paragraph>
            </View>

            {/* NEW: Pay Agency Button */}
            <IconButton 
              icon="cash-minus" 
              color="red" // Red because money is leaving your account
              size={28}
              onPress={() => navigation.navigate('AgencyTransactionForm', { workOrder: item })}
            />
          </View>
          
          <Divider style={{marginBottom:10}} />
          
          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Agreed</Text>
              <Text style={styles.value}>₹{agreed}</Text>
            </View>
            <View>
              <Text style={styles.label}>Paid</Text>
              <Text style={[styles.value, {color:'green'}]}>₹{paid}</Text>
            </View>
            <View>
              <Text style={styles.label}>Balance</Text>
              <Text style={[styles.value, {color:'red'}]}>₹{balance}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title>{agencyData.name}</Title>
        <Text style={{color: 'gray'}}>Service: {agencyData.service_type?.name}</Text>
      </View>

      {/* Financial Summary Card */}
      <Card style={styles.summaryCard}>
        <Card.Content>
          <View style={styles.row}>
            <View style={{alignItems: 'center', flex: 1}}>
              <Text style={styles.summaryLabel}>Paid This Month</Text>
              <Text style={[styles.summaryValue, {color: '#4caf50'}]}>₹ {stats.paidThisMonth}</Text>
            </View>
            <View style={{width: 1, backgroundColor: '#ccc'}} />
            <View style={{alignItems: 'center', flex: 1}}>
              <Text style={styles.summaryLabel}>Total Pending</Text>
              <Text style={[styles.summaryValue, {color: '#f44336'}]}>₹ {stats.totalPending}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>Ongoing Projects ({agencyData.project_work_order?.length || 0})</Title>
      
      <FlatList
        data={agencyData.project_work_order}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProjectRow}
        ListEmptyComponent={<Text style={styles.emptyText}>No active projects assigned.</Text>}
        contentContainerStyle={{paddingBottom: 20}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#fff', paddingBottom: 10 },
  summaryCard: { margin: 15, marginTop: 5, borderRadius: 8, elevation: 4, backgroundColor: '#fff' },
  summaryLabel: { fontSize: 12, color: 'gray', textTransform: 'uppercase' },
  summaryValue: { fontSize: 22, fontWeight: 'bold', marginTop: 5 },
  sectionTitle: { padding: 15, paddingBottom: 5, fontSize: 16, color: '#666' },
  card: { marginHorizontal: 15, marginBottom: 10, borderRadius: 8, elevation: 2 },
  
  // New Header Style
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  
  projectTitle: { fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 12, color: 'gray' },
  value: { fontSize: 16, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 30, color: 'gray' },
});