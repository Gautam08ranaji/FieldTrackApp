import { useTheme } from '@react-navigation/native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');

  const handleSendResetLink = () => {
    if (!email.trim()) {
      Alert.alert(t('ForgotPassword.enterEmail'));
      return;
    }
    // TODO: integrate API call for sending reset link
    Alert.alert(t('ForgotPassword.linkSent'), `${t('ForgotPassword.sentTo')} ${email}`);
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Icon + Title */}
      <View style={styles.header}>
        <Icon name="lock" size={50} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>
          {t('ForgotPassword.title')}
        </Text>
        <Text style={[styles.subtitle, { color: `${colors.text}99` }]}>
          {t('ForgotPassword.subtitle')}
        </Text>
      </View>

      {/* Email Input */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
  <Text style={[styles.label, { color: colors.text }]}>{t('ForgotPassword.email')}</Text>
  
  <View style={[styles.inputWrapper, { borderColor: colors.border }]}>
    <Icon name="envelope" size={18} color={colors.primary} style={styles.inputIcon} />
    <TextInput
      style={[styles.input, { color: colors.text }]}
      placeholder={t('ForgotPassword.emailPlaceholder')}
      placeholderTextColor={`${colors.text}88`}
      keyboardType="email-address"
      autoCapitalize="none"
      value={email}
      onChangeText={setEmail}
    />
  </View>
</View>


      {/* Send Button */}
      <TouchableOpacity
        style={[styles.sendButton, { backgroundColor: colors.primary }]}
        onPress={handleSendResetLink}
      >
        <Text style={styles.sendButtonText}>{t('ForgotPassword.sendLink')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
inputWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  borderWidth: 1,
  borderRadius: 10,
  paddingHorizontal: 10,
  height: 44,
},
inputIcon: {
  marginRight: 8,
},
input: {
  flex: 1,
  fontSize: 15,
},

  sendButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
