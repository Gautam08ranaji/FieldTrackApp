import axios from 'axios';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useDispatch, useSelector } from 'react-redux';
import LangSelect from '../../components/onboarding/LangSelect';
import { setUser } from '../../redux/slices/userSlice';
import { RootState } from '../../redux/store';
import { useAppTheme } from '../../theme/ThemeContext';

const InputField = ({
  icon,
  placeholder,
  secureTextEntry = false,
  value,
  onChangeText,
  colors,
  styles,
}: any) => (
  <View style={styles.inputWrapper}>
    <Icon name={icon} size={18} color={colors.primary} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#888"
      secureTextEntry={secureTextEntry}
      value={value}
      onChangeText={onChangeText}
      autoCapitalize="none"
    />
  </View>
);

const Footer = ({ styles }: any) => (
  <View style={styles.footer}>
    <Text style={styles.footerText}>©Stream Digital Services</Text>
  </View>
);

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { theme } = useAppTheme();
  const colors = theme.colors;
  const dispatch = useDispatch();
  const { width, height } = useWindowDimensions();

  const user = useSelector((state: RootState) => state.user);

  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colors, width, height), [colors, width, height]);

  useEffect(() => {
    if (user?.token) {
      router.replace('/(tabs)');
    }
  }, [user]);

  const handleLogin = useCallback(async () => {
    if (!email.trim() || !password) {
      return Alert.alert(
        t('LoginScreen.validationError'),
        t('LoginScreen.enterEmailPassword')
      );
    }

    setLoading(true);
    try {
      const { data } = await axios.post(
        'http://43.230.203.249/Workforce/Services/MobileSerivce.asmx/ValidateLogin',
        new URLSearchParams({
          strLoginId: email,
          strPwd: password,
          szDeviceType: Platform.OS === 'ios' ? 'iOS' : 'Android',
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const statusMessage = data?.StatusMessage?.replace(/"/g, '');
      if (statusMessage === 'Login Success') {
        const info = data.LoginInforamtion?.[0];
        dispatch(setUser({
          name: info.contact_full_name,
          email: info.contact_emailid,
          token: info.APIKEY,
          id: info.contact_id,
          role: info.contact_role,
          loginId: info.contact_login_id,
          phone: info.contact_phone,
          mobileEnabled: info.conttact_mobile_enable,
          enabled: info.contact_enabled,
        }));
        router.replace('/(tabs)');
      } else {
        Alert.alert(t('LoginScreen.loginFailed'), statusMessage || t('LoginScreen.unexpectedError'));
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert(t('LoginScreen.error'), t('LoginScreen.unableToLogin'));
    } finally {
      setLoading(false);
    }
  }, [email, password, dispatch, t]);

  if (user?.token) return null; // Already logged in

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <View style={styles.innerContainer}>
            {/* Language Selector */}
            <View style={{ alignItems: 'flex-end', padding: 10 }}>
              <LangSelect
                style={{ marginTop: 10 }}
                onLanguageChange={() => console.log('Language changed')}
              />
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Logo */}
              <View style={styles.logoContainer}>
                <Image
                  source={require('../../assets/images/login.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.form}>
                <InputField
                  icon="envelope"
                  placeholder={t('LoginScreen.email')}
                  value={email}
                  onChangeText={setEmail}
                  colors={colors}
                  styles={styles}
                />

                <InputField
                  icon="lock"
                  placeholder={t('LoginScreen.password')}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  colors={colors}
                  styles={styles}
                />

                <TouchableOpacity onPress={() => router.push('/(auth)/forgot')}>
                  <Text style={styles.forgotText}>{t('LoginScreen.forgotPassword')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleLogin}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#000" />
                  ) : (
                    <Text style={styles.loginText}>{t('LoginScreen.login')}</Text>
                  )}
                </TouchableOpacity>


                <View style={styles.signUpContainer}>
                  <Text style={styles.signUpText}>
                    {t('LoginScreen.noAccount')}{' '}
                  </Text>
                  <TouchableOpacity onPress={() =>{
                    router.push('/(auth)/register')
                  }}>
                    <Text style={styles.signUpLink}>
                      {t('LoginScreen.signUp')}
                    </Text>
                  </TouchableOpacity>
                </View>

              </View>
            </ScrollView>

            <Footer styles={styles} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default LoginScreen;

const createStyles = (colors: any, width: number, height: number) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    innerContainer: { flex: 1, justifyContent: 'space-between' },
    scrollContent: {
      paddingHorizontal: width * 0.06,
      paddingTop: height * 0.05,
      paddingBottom: height * 0.02,
    },
    logoContainer: { alignItems: 'center', marginBottom: height * 0.04 },
    logo: { width: width * 0.6, height: width * 0.6 },
    form: { width: '100%' },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      paddingHorizontal: width * 0.03,
      height: height * 0.065,
      marginBottom: height * 0.02,
      borderWidth: 1,
      borderColor: '#ddd',
    },
    input: { flex: 1, marginLeft: width * 0.02, fontSize: width * 0.04, color: colors.text },
    forgotText: {
      alignSelf: 'flex-end',
      fontSize: width * 0.035,
      color: colors.primary,
      marginBottom: height * 0.025,
    },
    loginButton: {
      backgroundColor: colors.primary,
      paddingVertical: height * 0.018,
      borderRadius: 10,
      alignItems: 'center',
      marginBottom: height * 0.02,
    },
    loginText: { color: '#000', fontSize: width * 0.045, fontWeight: 'bold' },
    signUpText: { textAlign: 'center', fontSize: width * 0.035, color: colors.text },
    signUpLink: { fontWeight: 'bold', color: colors.primary },
    footer: { alignItems: 'center', paddingBottom: height * 0.02 },
    footerText: {
      fontSize: width * 0.038,
      color: '#888',
      fontWeight: '600',
      letterSpacing: 0.5,
    },
    signUpContainer: {
  flexDirection: 'row',
  justifyContent: 'center',
  marginTop: 20,
}
  });
