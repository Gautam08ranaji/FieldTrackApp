import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../../theme/ThemeContext';

export default function AboutScreen() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { theme, mode } = useAppTheme();
  const colors = theme.colors;
  const dark = mode === 'dark';

  // Dynamic scaling based on screen width
  const scaleFont = (size: number) => size * (width / 375);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Ionicons name="information-circle-outline" size={26} color={colors.primary} />
        <Text style={[styles.headerTitle, { fontSize: scaleFont(20), color: colors.primary }]}>
          {t('AboutScreen.title', 'About')}
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom: Platform.OS === 'ios' ? 120 : 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* About Section */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <Text style={[styles.title, { color: colors.primary, fontSize: scaleFont(22) }]}>
            {t('AboutScreen.title', 'About Field Tracking App')}
          </Text>
          <Text style={[styles.text, { color: colors.text, fontSize: scaleFont(15) }]}>
            {t(
              'AboutScreen.description',
              'Our Field Tracking App helps organizations monitor and manage their field agents in real-time. From tracking live locations to monitoring task status and managing attendance, everything is in one place.'
            )}
          </Text>
        </View>

        {/* Features Section */}
        <View style={[styles.card, { backgroundColor: dark ? colors.surface : colors.background, shadowColor: colors.shadow }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="star-outline" size={20} color={colors.primary} style={styles.sectionIcon} />
            <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: scaleFont(18) }]}>
              {t('AboutScreen.featuresTitle', 'Key Features')}
            </Text>
          </View>
          {[
            'Live location tracking of agents',
            'Real-time task status updates',
            'Attendance management with calendar view',
            'Expense reporting and approvals',
            'In-app communication and notifications',
          ].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle-outline"
                size={16}
                color={colors.primary}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.feature, { color: colors.text, fontSize: scaleFont(14) }]}>
                • {feature}
              </Text>
            </View>
          ))}
        </View>

        {/* Mission Section */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="flag-outline" size={20} color={colors.primary} style={styles.sectionIcon} />
            <Text style={[styles.sectionTitle, { color: colors.primary, fontSize: scaleFont(18) }]}>
              {t('AboutScreen.missionTitle', 'Our Mission')}
            </Text>
          </View>
          <Text style={[styles.text, { color: colors.text, fontSize: scaleFont(15) }]}>
            {t(
              'AboutScreen.mission',
              'We aim to simplify field operations by providing a single platform to track, manage, and analyze workforce productivity while ensuring transparency and accountability.'
            )}
          </Text>
        </View>

        {/* Footer */}
        <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.muted }]}>© 2025 Field Tracking App</Text>
          <Text style={[styles.footerVersion, { color: colors.primary }]}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontWeight: 'bold',
    marginLeft: 8,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  text: {
    lineHeight: 22,
    opacity: 0.9,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionIcon: {
    marginRight: 6,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  feature: {},
  footer: {
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'center',
    margin: -12,
  },
  footerText: {
    fontSize: 12,
  },
  footerVersion: {
    fontSize: 12,
    marginTop: 2,
  },
});
