// Mengubah password menjadi hash SHA-256 supaya tidak disimpan sebagai teks polos.
// (Versi Android menyimpan password apa adanya — ini perbaikan keamanan.)
import * as Crypto from 'expo-crypto';

export async function hashPassword(password) {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
}
