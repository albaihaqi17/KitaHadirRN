// Holds the login state and provides it across the app.
// Ported from SessionLogin.kt (Android version).
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'current_username';
const LAST_KEY = 'last_username'; // for biometric login
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session on app launch.
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved) setUsername(saved);
      setLoading(false);
    })();
  }, []);

  const logIn = async (name) => {
    await AsyncStorage.setItem(KEY, name);
    await AsyncStorage.setItem(LAST_KEY, name); // remember the last user
    setUsername(name);
  };

  // Logout only clears the active session BUT still remembers the last user
  // so the next biometric login knows who to sign in as.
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

// Get the last username that logged in (used for the biometric button).
export async function getLastUsername() {
  return await AsyncStorage.getItem(LAST_KEY);
}
