import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BillingMainScreen from '../screens/Tabs/BillingScreen';
import InvoiceScreen from '../screens/Billing/Invoice';
import LedgerScreen from '../screens/Billing/Ledger';
import ReceiptsScreen from '../screens/Billing/Receipts';

const Stack = createNativeStackNavigator();

export default function BillingStack() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        // ATTRACTIVE: Premium subtle fade transition
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: 'white' }
      }}
    >
      <Stack.Screen name="BillingMain" component={BillingMainScreen} />
      <Stack.Screen name="Invoice" component={InvoiceScreen} />
      <Stack.Screen name="Ledger" component={LedgerScreen} />
      <Stack.Screen name="Receipts" component={ReceiptsScreen} />
    </Stack.Navigator>
  );
}