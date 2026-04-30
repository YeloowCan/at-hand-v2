/**
 * Crypto utilities for key generation, storage, and derivation
 *
 * Uses expo-crypto for random bytes and hashing.
 * Uses expo-secure-store for key persistence.
 */

import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const KEY_STORAGE_PREFIX = 'at_hand_key_';

/**
 * Generate a random encryption key (256-bit, base64 encoded)
 */
export async function generateEncryptionKey(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(32);
  return bytesToBase64(bytes);
}

/**
 * Store a key in SecureStore
 */
export async function storeKey(keyId: string, key: string): Promise<void> {
  await SecureStore.setItemAsync(KEY_STORAGE_PREFIX + keyId, key, {
    requireAuthentication: false,
  });
}

/**
 * Retrieve a key from SecureStore
 * Returns null if key does not exist
 */
export async function retrieveKey(keyId: string): Promise<string | null> {
  return await SecureStore.getItemAsync(KEY_STORAGE_PREFIX + keyId);
}

/**
 * Delete a key from SecureStore
 */
export async function deleteKey(keyId: string): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_STORAGE_PREFIX + keyId);
}

/**
 * Check if a key exists in SecureStore
 */
export async function hasKey(keyId: string): Promise<boolean> {
  const value = await retrieveKey(keyId);
  return value !== null;
}

/**
 * Derive an encryption key from a user password using PBKDF2-like iteration.
 *
 * Since expo-crypto does not provide native PBKDF2, this uses iterated
 * SHA-256 HMAC to approximate the behavior. The result is a 32-byte key.
 *
 * @param password - User's password
 * @param salt - Random salt (should be stored alongside encrypted data)
 * @param iterations - Number of iterations (default 100000)
 */
export async function deriveKeyFromPassword(
  password: string,
  salt: string,
  iterations: number = 100000
): Promise<string> {
  let result = password + salt;

  for (let i = 0; i < iterations; i++) {
    result = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, result + salt + i);
  }

  // result is a hex string; we need 32 bytes (64 hex chars) for AES-256
  // The SHA-256 output is already 64 hex chars = 32 bytes
  return result;
}

/**
 * Generate a random salt for password derivation
 */
export async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return bytesToBase64(bytes);
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

function bytesToBase64(bytes: Uint8Array): string {
  const binString = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return btoa(binString);
}
