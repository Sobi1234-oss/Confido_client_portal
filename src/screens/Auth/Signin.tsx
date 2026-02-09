import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableWithoutFeedback, 
  Keyboard, 
  ScrollView, 
  ActivityIndicator,
  Alert,
  StatusBar 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useNavigation, CommonActions } from '@react-navigation/native';

// API & Store Imports
import { useLoginMutation } from '../../apis/mutations'; // This should use your loginUser function
import useAuthStore from '../../store/authStore';
import { Colors, Typography } from '../../constants/Theme';

export default function SignInScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  
  // 1. Hook into your Global Auth Store
  const setUser = useAuthStore((state) => state.setUser);
  
  // 2. Hook into your Mutation
  const loginMutation = useLoginMutation();

  const [form, setForm] = useState({ username: '', password: '' });

  const handleSignIn = () => {
    // Basic Client-side Validation
    if (!form.username.trim() || !form.password.trim()) {
      Alert.alert("Input Required", "Please enter both username and password.");
      return;
    }

    // 3. Call the API through the mutation
    loginMutation.mutate(
      { username: form.username, password: form.password },
      {
        onSuccess: (data) => {
          // Store user info in your AuthStore
          setUser(data);

          // 4. Production Navigation: Reset stack to Home/Main
          // This prevents user from going "Back" to Login after success
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'MainTabs' }], // Change 'MainTabs' to your home route name
            })
          );
        },
        onError: (error) => {
          // Handles the "throw new Error" from your apifunction
          Alert.alert("Login Failed", error.message || "Invalid Credentials");
        }
      }
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: Colors.white }]}>
      <StatusBar barStyle="dark-content" />
      
      {/* 5. FIXED HEADER: Respects the notch/top insets */}
      <View style={[styles.headerContainer, { paddingTop: insets.top }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Feather name="chevron-left" size={26} color={Colors.textDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sign In</Text>
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.inner}
        >
          <ScrollView 
            contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.headerBody}>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Please sign in to manage your account and view updates.</Text>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>User Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your user name"
                  placeholderTextColor="#A0A0A0"
                  autoCapitalize="none"
                  value={form.username}
                  onChangeText={(text) => setForm({ ...form, username: text })}
                  editable={!loginMutation.isPending} // Disable while loading
                />
              </View>
              
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#A0A0A0"
                  secureTextEntry
                  value={form.password}
                  onChangeText={(text) => setForm({ ...form, password: text })}
                  editable={!loginMutation.isPending} // Disable while loading
                />
              </View>

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.8}
                style={[
                  styles.signInButton, 
                  loginMutation.isPending && { opacity: 0.7 }
                ]} 
                onPress={handleSignIn}
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.signInText}>Sign In</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1 },
  headerContainer: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: 10,
  },
  backButton: {
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Typography.fontBold,
    color: Colors.textDark,
  },
  headerSpacer: { width: 45 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: '8%',
    paddingTop: 30,
  },
  headerBody: { marginBottom: 40 },
  title: {
    fontSize: 32,
    fontFamily: Typography.fontBold,
    color: Colors.textDark,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMedium,
    fontFamily: Typography.regular,
    lineHeight: 22,
  },
  formContainer: { width: '100%' },
  inputWrapper: { marginBottom: 20 },
  label: {
    fontSize: 14,
    fontFamily: Typography.fontBold,
    color: Colors.textMedium,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 15,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: Colors.textDark,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontFamily: Typography.regular,
  },
  forgotPassword: { alignSelf: 'flex-end', marginBottom: 30 },
  forgotPasswordText: { 
    color: Colors.primary, 
    fontFamily: Typography.fontMedium, 
    fontSize: 14 
  },
  signInButton: {
    backgroundColor: Colors.primary, 
    borderRadius: 15,
    paddingVertical: 18,
    alignItems: 'center',
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  signInText: { 
    color: Colors.white, 
    fontSize: 18, 
    fontFamily: Typography.fontBold 
  },
});