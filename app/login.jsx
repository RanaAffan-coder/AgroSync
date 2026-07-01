import { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Dimensions, KeyboardAvoidingView,
  Platform, ScrollView, Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    fullName: '', email: '', phone: '', farmName: '', password: '', confirmPassword: ''
  });
  const [errors, setErrors] = useState({});

  const validateLogin = () => {
    const newErrors = {};
    if (!loginData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(loginData.email)) newErrors.email = 'Invalid email';
    if (!loginData.password) newErrors.password = 'Password is required';
    else if (loginData.password.length < 6) newErrors.password = 'Min 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateRegister = () => {
    const newErrors = {};
    if (!registerData.fullName) newErrors.fullName = 'Full name is required';
    if (!registerData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(registerData.email)) newErrors.email = 'Invalid email';
    if (!registerData.phone) newErrors.phone = 'Phone is required';
    if (!registerData.farmName) newErrors.farmName = 'Farm name is required';
    if (!registerData.password) newErrors.password = 'Password is required';
    else if (registerData.password.length < 6) newErrors.password = 'Min 6 characters';
    if (registerData.password !== registerData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = () => {
    if (validateLogin()) router.replace('/(tabs)/home');
  };

  const handleRegister = () => {
    if (validateRegister()) router.replace('/(tabs)/home');
  };

  return (
    <LinearGradient colors={['#0a2e0a', '#1a5c1a']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logoIcon}>🌾</Text>
            <Text style={styles.logoText}>AgroSync</Text>
            <Text style={styles.welcomeText}>
              {activeTab === 'login' ? 'Welcome Back, Farmer!' : 'Join AgroSync Today'}
            </Text>
          </View>

          {/* Tab Switcher */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'login' && styles.activeTab]}
              onPress={() => { setActiveTab('login'); setErrors({}); }}
            >
              <Text style={[styles.tabText, activeTab === 'login' && styles.activeTabText]}>
                Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'register' && styles.activeTab]}
              onPress={() => { setActiveTab('register'); setErrors({}); }}
            >
              <Text style={[styles.tabText, activeTab === 'register' && styles.activeTabText]}>
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {activeTab === 'login' ? (
              <>
                <InputField
                  icon="mail-outline"
                  placeholder="Email Address"
                  value={loginData.email}
                  onChangeText={(t) => setLoginData({ ...loginData, email: t })}
                  error={errors.email}
                  keyboardType="email-address"
                />
                <InputField
                  icon="lock-closed-outline"
                  placeholder="Password"
                  value={loginData.password}
                  onChangeText={(t) => setLoginData({ ...loginData, password: t })}
                  error={errors.password}
                  secureTextEntry={!showPassword}
                  rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  onRightIconPress={() => setShowPassword(!showPassword)}
                />
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitButton} onPress={handleLogin}>
                  <LinearGradient colors={['#4caf50', '#2e7d32']} style={styles.submitGradient}>
                    <Text style={styles.submitText}>Login to AgroSync</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <InputField
                  icon="person-outline"
                  placeholder="Full Name"
                  value={registerData.fullName}
                  onChangeText={(t) => setRegisterData({ ...registerData, fullName: t })}
                  error={errors.fullName}
                />
                <InputField
                  icon="mail-outline"
                  placeholder="Email Address"
                  value={registerData.email}
                  onChangeText={(t) => setRegisterData({ ...registerData, email: t })}
                  error={errors.email}
                  keyboardType="email-address"
                />
                <InputField
                  icon="call-outline"
                  placeholder="Phone Number"
                  value={registerData.phone}
                  onChangeText={(t) => setRegisterData({ ...registerData, phone: t })}
                  error={errors.phone}
                  keyboardType="phone-pad"
                />
                <InputField
                  icon="leaf-outline"
                  placeholder="Farm Name"
                  value={registerData.farmName}
                  onChangeText={(t) => setRegisterData({ ...registerData, farmName: t })}
                  error={errors.farmName}
                />
                <InputField
                  icon="lock-closed-outline"
                  placeholder="Password"
                  value={registerData.password}
                  onChangeText={(t) => setRegisterData({ ...registerData, password: t })}
                  error={errors.password}
                  secureTextEntry={!showPassword}
                  rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  onRightIconPress={() => setShowPassword(!showPassword)}
                />
                <InputField
                  icon="lock-closed-outline"
                  placeholder="Confirm Password"
                  value={registerData.confirmPassword}
                  onChangeText={(t) => setRegisterData({ ...registerData, confirmPassword: t })}
                  error={errors.confirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  rightIcon={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  onRightIconPress={() => setShowConfirmPassword(!showConfirmPassword)}
                />
                <TouchableOpacity style={styles.submitButton} onPress={handleRegister}>
                  <LinearGradient colors={['#4caf50', '#2e7d32']} style={styles.submitGradient}>
                    <Text style={styles.submitText}>Create Account</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>

          <Text style={styles.footerText}>
            Empowering Pakistani Farmers 🇵🇰
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// Reusable Input Component
function InputField({ icon, placeholder, error, rightIcon, onRightIconPress, ...props }) {
  return (
    <View style={styles.inputWrapper}>
      <View style={[styles.inputContainer, error && styles.inputError]}>
        <Ionicons name={icon} size={20} color="#7ed957" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#5a8a5a"
          autoCapitalize="none"
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress}>
            <Ionicons name={rightIcon} size={20} color="#5a8a5a" />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>⚠ {error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 30 },
  logoIcon: { fontSize: 50 },
  logoText: { fontSize: 36, fontFamily: 'Poppins_700Bold', color: '#fff', letterSpacing: 2 },
  welcomeText: { fontSize: 16, fontFamily: 'Poppins_400Regular', color: '#a8d5a8', marginTop: 4 },
  tabContainer: {
    flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12, padding: 4, marginBottom: 24,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#2e7d32' },
  tabText: { fontFamily: 'Poppins_400Regular', color: '#5a8a5a', fontSize: 14 },
  activeTabText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20,
    padding: 24, borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)',
  },
  inputWrapper: { marginBottom: 16 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)',
  },
  inputError: { borderColor: '#ff6b6b' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14 },
  errorText: { color: '#ff6b6b', fontSize: 12, fontFamily: 'Poppins_400Regular', marginTop: 4, marginLeft: 4 },
  forgotPassword: { alignSelf: 'flex-end', marginBottom: 20, marginTop: -8 },
  forgotText: { color: '#7ed957', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  submitButton: { borderRadius: 12, overflow: 'hidden', marginTop: 8 },
  submitGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 8,
  },
  submitText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 16 },
  footerText: {
    textAlign: 'center', color: 'rgba(255,255,255,0.4)',
    fontFamily: 'Poppins_400Regular', fontSize: 12, marginTop: 24,
  },
});