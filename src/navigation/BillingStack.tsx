import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import your new billing screens
import BillingMainScreen from '../screens/Tabs/BillingScreen'; // Assuming you have a main billing tab screen
import InvoiceScreen from '../screens/Billing/Invoice';
import LedgerScreen from '../screens/Billing/Ledger';
import ReceiptsScreen from '../screens/Billing/Receipts';

const Stack = createNativeStackNavigator();

export default function BillingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* The main entry point for the Billing Tab */}
      <Stack.Screen name="BillingMain" component={BillingMainScreen} />
      
      {/* Billing Sub-screens */}
      <Stack.Screen name="Invoice" component={InvoiceScreen} />
      <Stack.Screen name="Ledger" component={LedgerScreen} />
      <Stack.Screen name="Receipts" component={ReceiptsScreen} />
    </Stack.Navigator>
  );
}