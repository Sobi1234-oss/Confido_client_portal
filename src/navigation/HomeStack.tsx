import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/Tabs/HomeScreen';
import StudentListScreen from '../screens/StudentList';
import Subscription from '../screens/Subscription';
import LeaveApplicationsScreen from '../screens/Requests/LeaveApplication';
import ComplaintsScreen from '../screens/Requests/Complaints';
import ReferContactsScreen from '../screens/Requests/ReferContacts';
import TeacherChangeScreen from '../screens/Requests/TeacherChange';
import TimeChangeScreen from '../screens/Requests/TimeChange';
import ReceiptsScreen from '../screens/Billing/Receipts';
import LedgerScreen from '../screens/Billing/Ledger';
import InvoiceScreen from '../screens/Billing/Invoice';
import SubscriptionDetailsScreen from '../screens/SubscriptionDetails';
import StudentDetailsScreen from '../screens/StudentsDetails';
const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="StudentList" component={StudentListScreen} />
      <Stack.Screen name="Subscription" component={Subscription} />
      <Stack.Screen name="LeaveApplications" component={LeaveApplicationsScreen} />
      <Stack.Screen name="Complaints" component={ComplaintsScreen} />
      <Stack.Screen name="ReferContacts" component={ReferContactsScreen} />
      <Stack.Screen name="TeacherChange" component={TeacherChangeScreen} />
      <Stack.Screen name="TimeChange" component={TimeChangeScreen} />
      <Stack.Screen name="Invoice" component={InvoiceScreen} />
      <Stack.Screen name="Ledger" component={LedgerScreen} />
      <Stack.Screen name="Receipts" component={ReceiptsScreen} />
       <Stack.Screen name="SubscriptionDetails" component={SubscriptionDetailsScreen} />
       <Stack.Screen name="StudentDetails" component={StudentDetailsScreen} />
    </Stack.Navigator>
  );
}