import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, StatusBar as RNStatusBar, View } from 'react-native';
import 'react-native-reanimated';

import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider as AppThemeProvider, useAppTheme } from '../theme/ThemeContext';

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from '../redux/store';

import AuthGate from '../components/AuthGate';
import { LocationProvider } from '../hooks/LocationContext';

import { Provider as PaperProvider } from 'react-native-paper';

// ✅ Import i18n provider
import { CameraPermissionProvider } from '@/context/CameraPermissionProvider';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    Barlow: require('../assets/fonts/Barlow-Regular.ttf'),
    BarlowSemiBold: require('../assets/fonts/Barlow-SemiBold.ttf'),
    BarlowBold: require('../assets/fonts/Barlow-Bold.ttf'),
    BarlowMedium: require('../assets/fonts/Barlow-Medium.ttf'),

  });

  if (!loaded) return null;

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <I18nextProvider i18n={i18n}>
            <AppThemeProvider>
              <LocationProvider>
                <CameraPermissionProvider>
                <ThemedNavigation />
                </CameraPermissionProvider>
              </LocationProvider>
            </AppThemeProvider>
          </I18nextProvider>
        </GestureHandlerRootView>
      </PersistGate>
    </Provider>
  );
}

function ThemedNavigation() {
  const { theme, mode } = useAppTheme();

  return (
    <PaperProvider theme={theme}>
      <NavigationThemeProvider value={theme}>
        <SafeAreaProvider>
          {Platform.OS === 'android' && (
            <View style={{ height: RNStatusBar.currentHeight, backgroundColor: theme.colors.background }} />
          )}
          <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <AuthGate>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: theme.colors.background },
                }}
              />
              <StatusBar translucent style={mode === 'dark' ? 'light' : 'dark'} />
            </AuthGate>
          </View>
        </SafeAreaProvider>
      </NavigationThemeProvider>
    </PaperProvider>
  );
}
