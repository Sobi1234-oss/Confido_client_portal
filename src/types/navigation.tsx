export type RootStackParamList = {
  Welcome: undefined;  
  Onboarding:undefined;
  Signin:undefined;
  MainTabs: { screen?: keyof TabParamList }; // Allows us to pass the target tab
  StudentList: undefined;
  Subscription: undefined;
  LeaveApplications: undefined;
  SubscriptionDetails: { subscriptionId: string
};
};
export type TabParamList = {
  Home: undefined;
  Requests: undefined;
  Billing: undefined;
  Profile: undefined;
};
