import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. IMPORT SCREENS
import HomeScreen from './src/features/home/HomeScreen';
import ClientListScreen from './src/features/client/ClientListScreen';
import ClientFormScreen from './src/features/client/ClientFormScreen';
import AgencyListScreen from './src/features/agency/AgencyListScreen';
import AgencyFormScreen from './src/features/agency/AgencyFormScreen';
import ClientTransactionListScreen from './src/features/transaction/ClientTransactionListScreen';
import ClientTransactionFormScreen from './src/features/transaction/ClientTransactionFormScreen';
import ProjectListScreen from './src/features/project/ProjectListScreen';
import ProjectFormScreen from './src/features/project/ProjectFormScreen';

// 2. IMPORT WORK ORDER SCREENS (These were missing!)
import WorkOrderListScreen from './src/features/work_order/WorkOrderListScreen';
import WorkOrderFormScreen from './src/features/work_order/WorkOrderFormScreen';
import AgencyTransactionFormScreen from './src/features/transaction/AgencyTransactionFormScreen';
import AgencyDetailScreen from './src/features/agency/AgencyDetailScreen';
import AgencyProjectHistoryScreen from './src/features/agency/AgencyProjectHistoryScreen';
import ClientDetailScreen from './src/features/client/ClientDetailScreen';
import ClientProjectHistoryScreen from './src/features/client/ClientProjectHistroyScreen';
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'Overview' }} 
          />
          
          {/* CLIENT SCREENS */}
          <Stack.Screen 
            name="ClientList" 
            component={ClientListScreen} 
            options={{ title: 'Clients' }} 
          />
          <Stack.Screen 
            name="ClientForm" 
            component={ClientFormScreen} 
            options={({ route }) => ({ 
              title: route.params?.client ? 'Edit Client' : 'New Client' 
            })} 
          />

          {/* AGENCY SCREENS */}
          <Stack.Screen 
            name="AgencyList" 
            component={AgencyListScreen} 
            options={{ title: 'Agencies' }} 
          />
          <Stack.Screen 
            name="AgencyForm" 
            component={AgencyFormScreen} 
            options={({ route }) => ({ 
              title: route.params?.agency ? 'Edit Agency' : 'New Agency' 
            })} 
          />

          {/* PROJECT SCREENS */}
          <Stack.Screen 
            name="ProjectList" 
            component={ProjectListScreen} 
            options={{ title: 'Projects' }} 
          />
          <Stack.Screen 
            name="ProjectForm" 
            component={ProjectFormScreen} 
            options={({ route }) => ({ 
              title: route.params?.project ? 'Edit Project' : 'New Project' 
            })} 
          />

          {/* WORK ORDER SCREENS (Fixes your error) */}
          <Stack.Screen 
            name="WorkOrderList" 
            component={WorkOrderListScreen} 
            options={{ title: 'Project Work' }} 
          />
          <Stack.Screen 
            name="WorkOrderForm" 
            component={WorkOrderFormScreen} 
            options={{ title: 'Assign Agency' }} 
          />

          {/* TRANSACTION SCREENS */}
          <Stack.Screen 
            name="ClientTransactionList" 
            component={ClientTransactionListScreen} 
            options={{ title: 'Transactions' }} 
          />
          <Stack.Screen 
            name="ClientTransactionForm" 
            component={ClientTransactionFormScreen} 
            options={{ title: 'New Payment' }} 
          />
          <Stack.Screen 
            name="AgencyTransactionForm" 
            component={AgencyTransactionFormScreen} 
            options={{ title: 'Pay Agency' }} 
          />
          <Stack.Screen name="AgencyDetail" component={AgencyDetailScreen} options={{ title: 'Agency Details' }} />
          <Stack.Screen name="AgencyProjectHistory" component={AgencyProjectHistoryScreen} options={{ title: 'Transaction History' }} />
          <Stack.Screen name="ClientDetail" component={ClientDetailScreen} options={{ title: 'Client Details' }} />
          <Stack.Screen name="ClientProjectHistory" component={ClientProjectHistoryScreen} options={{ title: 'Project History' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}