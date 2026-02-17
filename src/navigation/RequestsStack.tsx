import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RequestsScreen from '../screens/Tabs/RequestsScreen';
import LeaveApplicationsScreen from '../screens/Requests/LeaveApplication';
import ComplaintsScreen from '../screens/Requests/Complaints';
import ReferContactsScreen from '../screens/Requests/ReferContacts';
import TeacherChangeScreen from '../screens/Requests/TeacherChange';
import TimeChangeScreen from '../screens/Requests/TimeChange';

const Stack = createNativeStackNavigator();

export default function RequestsStack() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        // ATTRACTIVE: "Modal" style animation (Bottom to Top)
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: 'white' }
      }}
    >
      <Stack.Screen name="RequestsMain" component={RequestsScreen} />
      <Stack.Screen name="LeaveApplications" component={LeaveApplicationsScreen} />
      <Stack.Screen name="Complaints" component={ComplaintsScreen} />
      <Stack.Screen name="ReferContacts" component={ReferContactsScreen} />
      <Stack.Screen name="TeacherChange" component={TeacherChangeScreen} />
      <Stack.Screen name="TimeChange" component={TimeChangeScreen} />
    </Stack.Navigator>
  );
}