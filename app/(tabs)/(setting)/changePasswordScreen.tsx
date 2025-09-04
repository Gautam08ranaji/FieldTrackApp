import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@react-navigation/native'; // <-- added
import axios from 'axios';
import { useRouter } from 'expo-router';
import qs from 'qs';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { clearUser } from '../../../redux/slices/userSlice';
import { persistor, RootState } from '../../../redux/store';

const ChangePasswordScreen = () => {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const { colors } = useTheme(); // <-- theme hook

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [secureEntry, setSecureEntry] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleTogglePasswordVisibility = () => setSecureEntry(!secureEntry);

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert('Error', t('changePassword.errorFill'));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert('Error', t('changePassword.errorMismatch'));
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        'http://43.230.203.249/Workforce/Services/MobileSerivce.asmx/ChangedPassword',
        qs.stringify({
          strUserId: user.id,
          strOldPwd: currentPassword,
          strNewPwd: newPassword,
          strConfrimNewPwd: confirmNewPassword,
          szDeviceType: Platform.OS,
        }),
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          responseType: 'text',
        }
      );

      const parsed = JSON.parse(response.data);
      if (
        parsed?.StatusCode === 200 &&
        parsed?.StatusMessage?.toLowerCase().includes('update user password successfully')
      ) {
        dispatch(clearUser());
        await persistor.purge();
        router.replace('/(auth)/login');
      } else {
        Alert.alert('Error', parsed?.StatusMessage || 'Failed');
      }
    } catch (error) {
      Alert.alert('Error', t('changePassword.errorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  const logoSize = width * 0.52;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/images/login.png')}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
          />
        </View>

        {/* Current Password */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('changePassword.current')}
          </Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={t('changePassword.placeholderCurrent')}
              placeholderTextColor={colors.border}
              secureTextEntry={secureEntry}
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
            <Pressable onPress={handleTogglePasswordVisibility}>
              <Ionicons name={secureEntry ? 'eye-off' : 'eye'} size={20} color={colors.border} />
            </Pressable>
          </View>
        </View>

        {/* New Password */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('changePassword.new')}
          </Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={t('changePassword.placeholderNew')}
              placeholderTextColor={colors.border}
              secureTextEntry={secureEntry}
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <Pressable onPress={handleTogglePasswordVisibility}>
              <Ionicons name={secureEntry ? 'eye-off' : 'eye'} size={20} color={colors.border} />
            </Pressable>
          </View>
        </View>

        {/* Confirm Password */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: colors.text }]}>
            {t('changePassword.confirm')}
          </Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder={t('changePassword.placeholderConfirm')}
              placeholderTextColor={colors.border}
              secureTextEntry={secureEntry}
              value={confirmNewPassword}
              onChangeText={setConfirmNewPassword}
            />
            <Pressable onPress={handleTogglePasswordVisibility}>
              <Ionicons name={secureEntry ? 'eye-off' : 'eye'} size={20} color={colors.border} />
            </Pressable>
          </View>
        </View>

        <Pressable
          style={[
            styles.button,
            { backgroundColor: colors.primary },
            loading && { opacity: 0.7 },
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t('changePassword.update')}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ChangePasswordScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { padding: 20, paddingBottom: 100 },
  logoContainer: { alignItems: 'center', marginBottom: 20 },
  inputContainer: { marginBottom: 20 },
  label: { marginBottom: 6, fontSize: 14 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: { flex: 1, height: 48, fontSize: 16 },
  button: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
