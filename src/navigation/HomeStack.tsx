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
import NotificationScreen from '../screens/NotificationScreen';

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        // ATTRACTIVE: Standard smooth slide
        animation: 'slide_from_right',
        animationDuration: 350,
        contentStyle: { backgroundColor: 'white' } 
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="StudentList" component={StudentListScreen} />
      <Stack.Screen name="Subscription" component={Subscription} />
      <Stack.Screen name="LeaveApplications" component={LeaveApplicationsScreen}  />
      <Stack.Screen name="Complaints" component={ComplaintsScreen} />
      <Stack.Screen name="ReferContacts" component={ReferContactsScreen} />
      <Stack.Screen name="TeacherChange" component={TeacherChangeScreen} />
      <Stack.Screen name="TimeChange" component={TimeChangeScreen} />
      <Stack.Screen name="Invoice" component={InvoiceScreen} />
      <Stack.Screen name="Ledger" component={LedgerScreen} />
      <Stack.Screen name="Receipts" component={ReceiptsScreen} />
      <Stack.Screen name="SubscriptionDetails" component={SubscriptionDetailsScreen} />
      <Stack.Screen name="StudentDetails" component={StudentDetailsScreen} />
      
      {/* Notifications feel more attractive popping up from the bottom */}
      <Stack.Screen 
        name="NotificationScreen" 
        component={NotificationScreen} 
        options={{ animation: 'slide_from_bottom' }} 
      />
    </Stack.Navigator>
  );
}