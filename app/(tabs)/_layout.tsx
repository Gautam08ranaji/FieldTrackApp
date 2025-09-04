import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import NotificationBadge from '../../components/ui/NotificationIcon';
import { useAppTheme } from '../../theme/ThemeContext';

export default function TabLayout() {
  const { theme } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.text + '80',
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          position: 'absolute',
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      {/* 
      <Tabs.Screen
        name="(requests)"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color, size }) => (
            <NotificationBadge count={7}>
              <Ionicons name="document-text" size={size} color={color} />
            </NotificationBadge>
          ),
        }}
      /> */}

<Tabs.Screen
        name="(expenses)"
        options={{
          title: 'Enrollment',
          tabBarIcon: ({ color, size }) => (
            <NotificationBadge count={101}>
              <Ionicons name="person-add" size={size} color={color} />
            </NotificationBadge>
          ),
        }}
      />

      <Tabs.Screen
        name="(attendence)"
        options={{
          title: 'Attendence',
          tabBarIcon: ({ color, size }) => (
            // <Ionicons name="add-circle-outline" size={size} color={color} />
            <NotificationBadge count={7}>
              <Ionicons name="add-circle-outline" size={size} color={color} />
            </NotificationBadge>
          ),
        }}
      />

      

      <Tabs.Screen
        name="(setting)"
        options={{
          title: 'Setting',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
