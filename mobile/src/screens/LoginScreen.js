// ==========================================
// LOGIN / REGISTER & ACCOUNT PROFILE SCREEN
// Handles JWT Auth (Login, Register, Protected /api/auth/me)
// ==========================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export const LoginScreen = ({ navigation }) => {
  const {
    user,
    token,
    loading,
    error,
    login,
    register,
    refreshProfile,
    logout,
    clearError,
  } = useAuth();

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleToggleMode = (loginMode) => {
    setIsLoginMode(loginMode);
    setLocalError('');
    clearError();
  };

  const handleSubmit = async () => {
    setLocalError('');
    clearError();

    if (!isLoginMode && !name.trim()) {
      setLocalError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    const result = isLoginMode
      ? await login(email, password)
      : await register(name, email, password);

    if (result.success) {
      setName('');
      setEmail('');
      setPassword('');
    }
  };

  const handleVerifyToken = async () => {
    const res = await refreshProfile();
    if (res.success) {
      Alert.alert(
        'JWT Verified!',
        `Protected request GET /api/auth/me succeeded for ${res.data.email} (role: ${res.data.role}).`
      );
    }
  };

  // --- AUTHENTICATED PROFILE VIEW ---
  if (user) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={styles.profileContent}>
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={40} color={COLORS.primary} />
            </View>

            <Text style={styles.profileName}>{user.name}</Text>
            <Text style={styles.profileEmail}>{user.email}</Text>

            <View
              style={[
                styles.roleBadge,
                user.role === 'admin' ? styles.adminRoleBg : styles.userRoleBg,
              ]}
            >
              <Text
                style={[
                  styles.roleText,
                  user.role === 'admin'
                    ? styles.adminRoleText
                    : styles.userRoleText,
                ]}
              >
                {user.role.toUpperCase()} ACCOUNT
              </Text>
            </View>

            <View style={styles.jwtStatusBox}>
              <Ionicons name="shield-checkmark" size={18} color={COLORS.success} />
              <Text style={styles.jwtStatusText}>
                JWT Token stored securely ({token ? 'Active' : 'Missing'})
              </Text>
            </View>
          </View>

          {user.role === 'admin' && (
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('AdminTab')}
            >
              <Ionicons name="receipt-outline" size={18} color={COLORS.white} />
              <Text style={styles.browseBtnText}>Open Admin Orders Dashboard</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.verifyBtn}
            onPress={handleVerifyToken}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : (
              <>
                <Ionicons name="key-outline" size={18} color={COLORS.primary} />
                <Text style={styles.verifyBtnText}>
                  Verify JWT Session (/api/auth/me)
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => navigation.navigate('ShopTab')}
          >
            <Ionicons name="storefront-outline" size={18} color={COLORS.white} />
            <Text style={styles.browseBtnText}>Go to Products Catalog</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // --- LOGIN / REGISTER FORM VIEW ---
  const displayError = localError || error;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.authScroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand Header */}
          <View style={styles.brandHeader}>
            <View style={styles.brandIcon}>
              <Ionicons name="sparkles" size={26} color={COLORS.white} />
            </View>
            <Text style={styles.brandTitle}>
              DZELECTRO<Text style={{ color: COLORS.primary }}>Store</Text>
            </Text>
            <Text style={styles.brandSub}>
              Sign in or create an account to continue
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            {/* Mode Switcher */}
            <View style={styles.tabSwitch}>
              <TouchableOpacity
                style={[styles.tabBtn, isLoginMode && styles.tabBtnActive]}
                onPress={() => handleToggleMode(true)}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    isLoginMode && styles.tabBtnTextActive,
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, !isLoginMode && styles.tabBtnActive]}
                onPress={() => handleToggleMode(false)}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    !isLoginMode && styles.tabBtnTextActive,
                  ]}
                >
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error Alert */}
            {!!displayError && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.errorText}>{displayError}</Text>
              </View>
            )}

            {/* Name Field (Register only) */}
            {!isLoginMode && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="person-outline" size={18} color={COLORS.textMuted} />
                  <TextInput
                    style={styles.input}
                    placeholder="Abderrahmane Belheraoui"
                    placeholderTextColor={COLORS.textDim}
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </View>
            )}

            {/* Email Field */}
            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="student@ensta.dz"
                  placeholderTextColor={COLORS.textDim}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Min. 6 characters"
                  placeholderTextColor={COLORS.textDim}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitText}>
                  {isLoginMode ? 'Sign In' : 'Register'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  brandSub: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgMuted,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  tabBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabBtnTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    backgroundColor: COLORS.bgPage,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.textMain,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '700',
  },
  // Profile styles
  profileContent: {
    padding: 20,
    gap: 14,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 12,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  adminRoleBg: {
    backgroundColor: '#fef3c7',
  },
  userRoleBg: {
    backgroundColor: COLORS.primaryLight,
  },
  roleText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  adminRoleText: {
    color: '#b45309',
  },
  userRoleText: {
    color: COLORS.primary,
  },
  jwtStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  jwtStatusText: {
    color: '#065f46',
    fontSize: 12.5,
    fontWeight: '700',
  },
  verifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.primaryLight,
    paddingVertical: 14,
    borderRadius: 14,
  },
  verifyBtnText: {
    color: COLORS.primary,
    fontSize: 14.5,
    fontWeight: '700',
  },
  browseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  browseBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    borderWidth: 1,
    borderColor: '#fecaca',
    paddingVertical: 14,
    borderRadius: 14,
  },
  logoutBtnText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '700',
  },
});
