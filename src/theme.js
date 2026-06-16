// Sistem tema terang & gelap.
// Bisa diatur dari dalam aplikasi (Sistem / Terang / Gelap) dan tersimpan di perangkat.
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
  const system = useColorScheme();              // tema perangkat
  const [mode, setModeState] = useState('system'); // 'system' | 'light' | 'dark'

  // Pulihkan pilihan tema saat aplikasi dibuka.
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setModeState(v); });
  }, []);

  const setMode = (m) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m);
  };

  // Tema efektif: kalau 'system', ikuti perangkat.
  const effective = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const colors = effective === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ mode, setMode, colors, isDark: effective === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook lengkap (warna + pengatur mode) — dipakai di layar Akun.
export function useTheme() {
  return useContext(ThemeContext);
}

// Hook ringkas (hanya warna) — dipakai di semua layar lain.
export function useColors() {
  return useContext(ThemeContext).colors;
}
