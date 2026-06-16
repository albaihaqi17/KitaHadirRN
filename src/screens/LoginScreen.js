// Login screen. Ported from LoginActivity.kt.
import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useColors } from '../theme';
import { authenticate } from '../db/database';
import { hashPassword } from '../utils/hash';
import { haptic } from '../utils/haptics';
import { useAuth, getLastUsername } from '../context/AuthContext';
import PressableScale from '../components/PressableScale';

export default function LoginScreen({ navigation }) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { logIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Biometric state.
  const [lastUser, setLastUser] = useState(null);
  const [biometricReady, setBiometricReady] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const last = await getLastUsername();
      setLastUser(last);
      setBiometricReady(hasHardware && enrolled && !!last);
    })();
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      haptic.error();
      Alert.alert('Missing fields', 'Please enter your username and password.');
      return;
    }
    setLoading(true);
    try {
      const hash = await hashPassword(password);
      const ok = await authenticate(username.trim(), hash);
      if (ok) {
        haptic.success();
        await logIn(username.trim());
      } else {
        haptic.error();
        Alert.alert('Failed', 'Incorrect username or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBiometric = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: `Sign in as ${lastUser}`,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });
    if (result.success) {
      haptic.success();
      await logIn(lastUser);
    } else {
      haptic.error();
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.duration(500)} style={styles.logo}>
        <Ionicons name="person-circle" size={48} color="#fff" />
      </Animated.View>
      <Animated.Text entering={FadeInDown.delay(100).duration(500)} style={styles.title}>
        KitaHadir
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(150).duration(500)} style={styles.subtitle}>
        Quick & easy attendance
      </Animated.Text>

      <Animated.View entering={FadeInDown.delay(250).duration(500)} style={{ width: '100%' }}>
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={c.textMuted}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={c.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <PressableScale
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Signing in…' : 'Sign in'}</Text>
        </PressableScale>

        {biometricReady && (
          <PressableScale style={styles.bioButton} onPress={handleBiometric}>
            <Ionicons name="finger-print" size={20} color={c.primary} />
            <Text style={styles.bioText}>Sign in as {lastUser}</Text>
          </PressableScale>
        )}
      </Animated.View>

      <Animated.View entering={FadeIn.delay(400)}>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Don't have an account? Sign up</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
    logo: { width: 84, height: 84, borderRadius: 20, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    title: { fontSize: 28, fontWeight: '600', color: c.text },
    subtitle: { fontSize: 14, color: c.textMuted, marginBottom: 28 },
    input: { width: '100%', backgroundColor: c.card, color: c.text, borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 12 },
    button: { width: '100%', backgroundColor: c.primary, borderRadius: 10, padding: 15, alignItems: 'center', marginTop: 8 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    bioButton: { width: '100%', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, borderRadius: 10, padding: 13, marginTop: 12, borderWidth: 1, borderColor: c.primary },
    bioText: { color: c.primary, fontSize: 15, fontWeight: '600' },
    link: { color: c.primary, fontSize: 14, marginTop: 20 },
  });
}
