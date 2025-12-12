import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
// 1. Add Button to imports
import { Card, Title, Paragraph, Avatar, Button } from 'react-native-paper';
// 2. Add Linking to imports (to open browser)
import { Linking } from 'react-native';
// 3. Import your BASE_URL to get the correct IP
import { BASE_URL } from '../../config/api';

export default function HomeScreen({ navigation }) {
  
  // --- EXCEL DOWNLOAD FUNCTION ---
  const handleDownload = () => {
    // This opens the browser on your phone and triggers the download
    const downloadUrl = `${BASE_URL}/reports/download`;
    console.log("Downloading from:", downloadUrl);
    Linking.openURL(downloadUrl);
  };
  // -------------------------------

  const DashboardCard = ({ title, subtitle, icon, route, color }) => (
    <Card 
      style={[styles.card, { borderLeftColor: color, borderLeftWidth: 5 }]}
      onPress={() => navigation.navigate(route)}
    >
      <Card.Content style={styles.cardContent}>
        <Avatar.Icon size={48} icon={icon} style={{ backgroundColor: color }} />
        <View style={styles.textContainer}>
          <Title>{title}</Title>
          <Paragraph>{subtitle}</Paragraph>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Architect Dashboard</Title>
        <Paragraph>Welcome back, Admin</Paragraph>
      </View>

      {/* --- EXCEL EXPORT BUTTON --- */}
      <Button 
        mode="contained" 
        icon="microsoft-excel" 
        onPress={handleDownload} 
        style={styles.exportButton}
        buttonColor="#217346" // Excel Green
      >
        Export Full Report
      </Button>
      {/* --------------------------- */}

      <View style={styles.grid}>
        <DashboardCard 
          title="Clients" 
          subtitle="Manage your clients" 
          icon="account-group" 
          route="ClientList"
          color="#6200ee"
        />
        
        <DashboardCard 
          title="Agencies" 
          subtitle="Vendors & Contractors" 
          icon="hammer-wrench" 
          route="AgencyList" 
          color="#03dac6"
        />

        <DashboardCard 
          title="Projects" 
          subtitle="Sites & Work Orders" 
          icon="office-building" 
          route="ProjectList" 
          color="#ff0266"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 15 },
  header: { marginBottom: 15, marginTop: 10 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  // Style for the new button
  exportButton: { marginBottom: 20 },
  card: { marginBottom: 15, elevation: 4 },
  cardContent: { flexDirection: 'row', alignItems: 'center' },
  textContainer: { marginLeft: 15 }
});