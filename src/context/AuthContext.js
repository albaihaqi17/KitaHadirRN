// Menyimpan status login & menyediakannya ke seluruh aplikasi.
// Pengganti SessionLogin.kt versi Android.
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'current_username';
const LAST_KEY = 'last_username'; // untuk login biometrik
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(null);
  const [loading, setLoading] = useState(true);

  // Pulihkan sesi saat aplikasi dibuka.
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved) setUsername(saved);
      setLoading(false);
    })();
  }, []);

  const logIn = async (name) => {
    await AsyncStorage.setItem(KEY, name);
    await AsyncStorage.setItem(LAST_KEY, name); // ingat user terakhir
    setUsername(name);
  };

  // Logout hanya menghapus sesi aktif, TAPI tetap mengingat user terakhir
  // supaya login biometrik berikutnya tahu harus masuk sebagai siapa.
  const logOut = async () => {
    await AsyncStorage.removeItem(KEY);
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ username, loading, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

// Ambil username terakhir yang pernah login (dipakai untuk tombol biometrik).
export async function getLastUsername() {
  return await AsyncStorage.getItem(LAST_KEY);
}
