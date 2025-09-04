import { DarkTheme, DefaultTheme } from '@react-navigation/native';

export const lightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,

    // Base colors
    background: '#ffffffff',   // soft light gray-blue background
    card: '#FFFFFF',         // white cards for clarity
    text: '#222222',         // primary text
    border: '#E6E8EC',       // subtle border color
    primary: '#FF6B00',      // vibrant orange accent
    shadow: 'rgba(0, 0, 0, 0.15)',   // soft black shadow for light backgrounds
    surface: '#f8f9fa',
    // Additional custom colors
    tabBar: '#FFFFFF',         // white to blend with cards
    tabBarActive: '#FF6B00',   // same as primary
    tabBarInactive: '#9A9AA1', // neutral gray for inactive

    // Buttons and highlights
    button: '#FF6B00',         // primary button background
    buttonText: '#FFFFFF',     // button text color
    cardShadow: 'rgba(0,0,0,0.08)', // subtle card shadow
    secondaryCard: '#FAFAFC',  // secondary card background
    highlight: '#FFF3E6',      // soft highlight (orange tint)
  },
};
export const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#121212',
    card: '#1E1E1E',
    text: '#FFFFFF',
    border: '#2C2C2C',
    primary: '#FF6B00',
    shadow: 'rgba(0, 0, 0, 0.7)',    // deeper black shadow for dark backgrounds
    surface: '#1f1f1f',              // slightly lighter than background for cards

    tabBar: '#1A1A1A',
    tabBarActive: '#FF6B00',
    tabBarInactive: '#777777',
  },
};
