/**
 * AES-256-CBC encryption/decryption utilities
 *
 * Uses crypto-js for cross-platform AES encryption in Expo/React Native.
 * Each encryption uses a random IV generated via expo-crypto (not crypto-js internal).
 *
 * Ciphertext format: "base64(iv):base64(ciphertext)"
 */

import CryptoJS from 'crypto-js';
import * as ExpoCrypto from 'expo-crypto';
import { generateEncryptionKey, retrieveKey, storeKey } from './crypto';

const MASTER_KEY_ID = 'master_encryption_key';
const IV_LENGTH = 16; // 128 bits for AES block size

// ------------------------------------------------------------------
// Key management
// ------------------------------------------------------------------

/**
 * Get or create the master encryption key from SecureStore.
 * If no key exists, generates a new 256-bit key and stores it.
 */
export async function getOrCreateMasterKey(): Promise<string> {
  let key = await retrieveKey(MASTER_KEY_ID);
  if (!key) {
    key = await generateEncryptionKey();
    await storeKey(MASTER_KEY_ID, key);
    console.log('[Encryption] New master key generated and stored');
  }
  return key;
}

/**
 * Delete the master encryption key (use with caution)
 */
export async function deleteMasterKey(): Promise<void> {
  const { deleteKey } = await import('./crypto');
  await deleteKey(MASTER_KEY_ID);
}

// ------------------------------------------------------------------
// Encryption
// ------------------------------------------------------------------

/**
 * Generate random bytes using expo-crypto and convert to CryptoJS WordArray
 */
async function getRandomWordArray(length: number): Promise<CryptoJS.lib.WordArray> {
  const bytes = await ExpoCrypto.getRandomBytesAsync(length);
  // Convert Uint8Array to WordArray
  const words: number[] = [];
  for (let i = 0; i < bytes.length; i += 4) {
    words.push(
      (bytes[i] << 24) |
      (bytes[i + 1] << 16) |
      (bytes[i + 2] << 8) |
      bytes[i + 3]
    );
  }
  return CryptoJS.lib.WordArray.create(words, length);
}

/**
 * Encrypt plaintext using AES-256-CBC.
 *
 * @param plaintext - Text to encrypt
 * @param key - 256-bit key as base64 string (32 bytes)
 * @returns Ciphertext in format "base64(iv):base64(ciphertext)"
 */
export async function encrypt(plaintext: string, key: string): Promise<string> {
  const keyWA = CryptoJS.enc.Base64.parse(key);
  // Use expo-crypto for random IV (crypto-js internal random doesn't work in RN)
  const iv = await getRandomWordArray(IV_LENGTH);

  const encrypted = CryptoJS.AES.encrypt(plaintext, keyWA, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const ivBase64 = CryptoJS.enc.Base64.stringify(iv);
  const ciphertextBase64 = CryptoJS.enc.Base64.stringify(encrypted.ciphertext);

  return `${ivBase64}:${ciphertextBase64}`;
}

/**
 * Decrypt ciphertext using AES-256-CBC.
 *
 * @param ciphertext - Text in format "base64(iv):base64(ciphertext)"
 * @param key - 256-bit key as base64 string (32 bytes)
 * @returns Decrypted plaintext
 * @throws Error if format is invalid or decryption fails (wrong key / corrupted data)
 */
export function decrypt(ciphertext: string, key: string): string {
  const parts = ciphertext.split(':');
  if (parts.length !== 2) {
    throw new Error('Invalid ciphertext format: expected "iv:ciphertext"');
  }

  const [ivBase64, cipherBase64] = parts;
  const keyWA = CryptoJS.enc.Base64.parse(key);
  const iv = CryptoJS.enc.Base64.parse(ivBase64);
  const ciphertextWA = CryptoJS.enc.Base64.parse(cipherBase64);

  const decrypted = CryptoJS.AES.decrypt(
    CryptoJS.lib.CipherParams.create({ ciphertext: ciphertextWA }),
    keyWA,
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  const result = decrypted.toString(CryptoJS.enc.Utf8);

  // crypto-js returns empty string for invalid UTF-8 (wrong key or corrupted data)
  // We also guard against encrypting empty strings by treating it as a failure
  // unless the ciphertext itself is minimal (IV + empty block padding)
  if (!result && cipherBase64.length > 24) {
    throw new Error('Decryption failed: wrong key or corrupted data');
  }

  return result;
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

/**
 * Check if a string looks like a valid encrypted payload
 */
export function isEncrypted(text: string): boolean {
  return text.includes(':') && text.split(':').length === 2;
}