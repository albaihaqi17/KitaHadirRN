// Navigasi tab utama setelah login. Pengganti BottomNavigation di MainActivity.kt.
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

// Tab "Riwayat" punya stack sendiri agar bisa membuka halaman Detail.
function HistoryStackScreen() {
  return (
    <HistoryStack.Navigator>
      <HistoryStack.Screen name="Riwayat" component={HistoryScreen} />
      <HistoryStack.Screen name="Detail" component={AttendanceDetailScreen} options={{ title: 'Detail Absensi' }} />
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
          const icons = { Beranda: 'home', Absen: 'camera', RiwayatTab: 'time', Kalender: 'calendar', Akun: 'person' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Beranda" component={DashboardScreen} />
      <Tab.Screen name="Absen" component={AbsenScreen} />
      <Tab.Screen
        name="RiwayatTab"
        component={HistoryStackScreen}
        options={{ headerShown: false, title: 'Riwayat' }}
      />
      <Tab.Screen name="Kalender" component={CalendarScreen} />
      <Tab.Screen name="Akun" component={AccountScreen} />
    </Tab.Navigator>
  );
}
