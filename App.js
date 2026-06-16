// Titik masuk aplikasi: inisialisasi database & atur navigasi berdasarkan status login.
import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { initDatabase } from './src/db/database';
import { ThemeProvider, useTheme, useColors } from './src/theme';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import AppTabs from './src/navigation/AppTabs';

const Stack = createNativeStackNavigator();

function Loading() {
  const c = useColors();
  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: c.bg }}>
      <ActivityIndicator size="large" color={c.primary} />
    </View>
  );
}

function Router() {
  const { username, loading } = useAuth();
  if (loading) return <Loading />;

  return (
    <Stack.Navigator>
      {username ? (
        <Stack.Screen name="Main" component={AppTabs} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Daftar' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

// Bagian dalam: butuh akses tema, jadi diletakkan di dalam ThemeProvider.
function AppInner() {
  const { isDark } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await initDatabase();
      setReady(true);
    })();
  }, []);

  if (!ready) return <Loading />;

  return (
    <AuthProvider>
      <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Router />
      </NavigationContainer>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppInner />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
