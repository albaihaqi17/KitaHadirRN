// Hashes a password with SHA-256 so it is never stored as plain text.
// (The Android version stored passwords as-is — this is a security improvement.)
import * as Crypto from 'expo-crypto';

export async function hashPassword(password) {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
}
