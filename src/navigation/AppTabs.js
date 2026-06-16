// Main tab navigation after login. Ported from BottomNavigation in MainActivity.kt.
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme';
import DashboardScreen from '../screens/DashboardScreen';
import AbsenScreen from '../screens/AbsenScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AttendanceDetailScreen from '../screens/AttendanceDetailScreen';
import CalendarScreen from '../screens/CalendarScreen';
import AccountScreen from '../screens/AccountScreen';

const Tab = createBottomTabNavigator();
const HistoryStack = createNativeStackNavigator();

// The "History" tab has its own stack so it can open the Detail page.
function HistoryStackScreen() {
  return (
    <HistoryStack.Navigator>
      <HistoryStack.Screen name="History" component={HistoryScreen} />
      <HistoryStack.Screen name="Detail" component={AttendanceDetailScreen} options={{ title: 'Attendance Detail' }} />
    </HistoryStack.Navigator>
  );
}

export default function AppTabs() {
  const c = useColors();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
        headerStyle: { backgroundColor: c.bg },
        headerTintColor: c.text,
        tabBarIcon: ({ color, size }) => {
          const icons = { Home: 'home', Attendance: 'camera', HistoryTab: 'time', Calendar: 'calendar', Account: 'person' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Attendance" component={AbsenScreen} />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryStackScreen}
        options={{ headerShown: false, title: 'History' }}
      />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}
