// Sign-up screen. Ported from RegisterActivity.kt.
import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, StyleSheet, Alert,
} from 'react-native';
import { useColors } from '../theme';
import { createAccount, findAccount } from '../db/database';
import { hashPassword } from '../utils/hash';
import { haptic } from '../utils/haptics';
import { useAuth } from '../context/AuthContext';
import PressableScale from '../components/PressableScale';

export default function RegisterScreen() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { logIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleRegister = async () => {
    const name = username.trim();
    if (!name || password.length < 4) {
      haptic.error();
      Alert.alert('Invalid', 'Username is required and password must be at least 4 characters.');
      return;
    }
    if (password !== confirm) {
      haptic.error();
      Alert.alert('Mismatch', 'Password confirmation does not match.');
      return;
    }

    const existing = await findAccount(name);
    if (existing) {
      haptic.error();
      Alert.alert('Failed', 'Username is already taken.');
      return;
    }

    const hash = await hashPassword(password);
    await createAccount(name, hash);
    haptic.success();
    await logIn(name);
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Username" placeholderTextColor={c.textMuted} autoCapitalize="none" value={username} onChangeText={setUsername} />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor={c.textMuted} secureTextEntry value={password} onChangeText={setPassword} />
      <TextInput style={styles.input} placeholder="Confirm Password" placeholderTextColor={c.textMuted} secureTextEntry value={confirm} onChangeText={setConfirm} />

      <PressableScale style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Sign up</Text>
      </PressableScale>
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, padding: 24, paddingTop: 32 },
    input: { backgroundColor: c.card, color: c.text, borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 12 },
    button: { backgroundColor: c.primary, borderRadius: 10, padding: 15, alignItems: 'center', marginTop: 8 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  });
}
