// Light & dark theme system.
// Controllable from inside the app (System / Light / Dark) and persisted on the device.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const lightColors = {
  mode: 'light',
  primary: '#2563EB',
  primaryDark: '#1E40AF',
  bg: '#F2F2F7',
  card: '#FFFFFF',
  text: '#111111',
  textMuted: '#8A8A8E',
  danger: '#E24B4A',
  success: '#34C759',
  border: '#E5E5EA',
  track: '#E5E5EA',
};

export const darkColors = {
  mode: 'dark',
  primary: '#0A84FF',
  primaryDark: '#0A84FF',
  bg: '#000000',
  card: '#1C1C1E',
  text: '#FFFFFF',
  textMuted: '#8E8E93',
  danger: '#FF453A',
  success: '#30D158',
  border: '#38383A',
  track: '#2C2C2E',
};

const KEY = 'theme_mode';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();              // device theme
  const [mode, setModeState] = useState('system'); // 'system' | 'light' | 'dark'

  // Restore the saved theme choice on app launch.
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setModeState(v); });
  }, []);

  const setMode = (m) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m);
  };

  // Effective theme: when 'system', follow the device.
  const effective = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const colors = effective === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ mode, setMode, colors, isDark: effective === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Full hook (colors + mode setter) — used on the Account screen.
export function useTheme() {
  return useContext(ThemeContext);
}

// Lightweight hook (colors only) — used on every other screen.
export function useColors() {
  return useContext(ThemeContext).colors;
}
