import ProfileHeader from '@/components/ProfileHeader';
import colors from '@/theme/Colors';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useDispatch } from 'react-redux';
import i18n from '../../../i18n';
import { clearUser } from '../../../redux/slices/userSlice';
import { persistor } from '../../../redux/store';
import { useAppTheme } from '../../../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

const SettingsScreen: React.FC = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { theme, toggleTheme, mode } = useAppTheme();
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const colors = theme.colors;
  const dark = mode === 'dark';
  const iconColor = colors.primary;

  const handleLogout = () => {
    dispatch(clearUser());
    persistor.purge();
    router.replace('/(auth)/login');
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ProfileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('SettingsScreen.account')}
          </Text>

          <TouchableOpacity style={[styles.settingItem, { backgroundColor: colors.card }]}
            onPress={() => {
              router.push('/(tabs)/(setting)/editProfileScreen')
            }}
          >
            <Icon name="user" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.editProfile')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: colors.card }]}
            onPress={() => router.push('/(tabs)/(setting)/changePasswordScreen')}
          >
            <Icon name="lock" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.changePassword')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.settingItem, { backgroundColor: colors.card }]}
            onPress={() => router.push('/(tabs)/(setting)/barcodeScannerScreen')}
          >
            <Icon name="qrcode" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
               {t('SettingsScreen.scanner')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('SettingsScreen.preferences')}
          </Text>

          <View style={[styles.settingItem, { backgroundColor: colors.card }]}>
            <Icon name="bell" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.notifications')}
            </Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              thumbColor={iconColor}
              trackColor={{ false: '#999', true: iconColor }}
            />
          </View>

          <View style={[styles.settingItem, { backgroundColor: colors.card }]}>
            <Icon name="moon-o" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.darkMode')}
            </Text>
            <Switch
              value={dark}
              onValueChange={toggleTheme}
              thumbColor={iconColor}
              trackColor={{ false: '#999', true: iconColor }}
            />
          </View>
        </View>

        {/* Language Change Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('SettingsScreen.language')}
          </Text>
          <View style={[styles.dropdownContainer, { backgroundColor: colors.card }]}>
            <Picker
              selectedValue={i18n.language}
              dropdownIconColor={colors.text}
              style={{
                color: colors.text,
                backgroundColor: colors.card, // only affects iOS & closed picker
              }}
              mode={Platform.OS === 'android' ? 'dialog' : 'dropdown'}
              onValueChange={(value) => changeLanguage(value)}
            >
              <Picker.Item label="English" value="en" />
              <Picker.Item label="हिन्दी" value="hi" />
              <Picker.Item label="मराठी" value="mr" />
              <Picker.Item label="தமிழ்" value="ta" />
              <Picker.Item label="తెలుగు" value="te" />
              <Picker.Item label="বাংলা" value="bn" />
            </Picker>

          </View>

        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('SettingsScreen.support')}
          </Text>

          <TouchableOpacity style={[styles.settingItem, { backgroundColor: colors.card }]}>
            <Icon name="question-circle" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.helpSupport')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingItem, { backgroundColor: colors.card }]}
            onPress={() => {
              router.push('/(tabs)/(setting)/about')
            }}
          >
            <Icon name="info-circle" size={20} color={iconColor} />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.aboutApp')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingItem, { backgroundColor: colors.card }]}
            onPress={() => router.push("/(tabs)/(setting)/chatBotScreen")
            }
          >

            <Icon name="comment" size={20} color={iconColor}
            />
            <Text style={[styles.settingText, { color: colors.text }]}>
              {t('SettingsScreen.chatBot')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>{t('SettingsScreen.logOut')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    paddingHorizontal: width * 0.05,
    paddingBottom: 70,
    marginTop: height * 0.03,
  },
  section: {
    marginBottom: height * 0.035,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    marginBottom: height * 0.012,
    fontWeight: 'bold',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.04,
    borderRadius: 10,
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  settingText: {
    flex: 1,
    marginLeft: 15,
    fontSize: width * 0.042,
  },
  langButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  logoutButton: {
    backgroundColor: colors.primary,
    paddingVertical: height * 0.018,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 40,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: width * 0.045,
    fontWeight: 'bold',
  },
  dropdownContainer: {
    borderRadius: 10,
    overflow: 'hidden',
  },
});
