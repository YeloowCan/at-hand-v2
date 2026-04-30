/**
 * Authentication Store
 *
 * Manages PIN code storage and verification using SecureStore.
 * Provides biometric authentication support via expo-local-authentication.
 */

import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

const PIN_KEY = 'at_hand_pin_code';
const PIN_SALT_KEY = 'at_hand_pin_salt';
const SETTINGS_KEY = 'at_hand_security_settings';

interface SecuritySettings {
  pinEnabled: boolean;
  biometricEnabled: boolean;
  clipboardAutoClear: boolean;
}

interface AuthState {
  // State
  isUnlocked: boolean;
  pinEnabled: boolean;
  biometricEnabled: boolean;
  clipboardAutoClear: boolean;
  isInitialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  setPin: (pin: string) => Promise<void>;
  removePin: () => Promise<void>;
  toggleBiometric: (enabled: boolean) => Promise<void>;
  toggleClipboardAutoClear: (enabled: boolean) => Promise<void>;
  unlock: () => void;
  lock: () => void;
  authenticateWithBiometric: () => Promise<boolean>;
  isBiometricAvailable: () => Promise<{ available: boolean; type: string }>;
}

// Hash PIN with salt for secure storage
async function hashPin(pin: string, salt: string): Promise<string> {
  // Simple hash for PIN verification (not crypto-grade, but sufficient for local PIN)
  // In production, would use proper PBKDF2
  const combined = pin + salt;
  let hash = '';
  for (let i = 0; i < 10000; i++) {
    // Simple iteration to slow down brute force
    const input = combined + hash + i;
    // Use a simple hash simulation (in real app would use expo-crypto)
    hash = simpleHash(input);
  }
  return hash;
}

function simpleHash(input: string): string {
  // Simple deterministic hash for PIN storage
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  // Convert to hex string
  return Math.abs(hash).toString(16).padStart(8, '0');
}

async function generatePinSalt(): Promise<string> {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let salt = '';
  for (let i = 0; i < 32; i++) {
    salt += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return salt;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isUnlocked: false,
  pinEnabled: false,
  biometricEnabled: false,
  clipboardAutoClear: false,
  isInitialized: false,

  initialize: async () => {
    try {
      // Load settings from SecureStore
      const settingsJson = await SecureStore.getItemAsync(SETTINGS_KEY);
      if (settingsJson) {
        const settings: SecuritySettings = JSON.parse(settingsJson);
        set({
          pinEnabled: settings.pinEnabled,
          biometricEnabled: settings.biometricEnabled,
          clipboardAutoClear: settings.clipboardAutoClear,
        });
      }

      // Check if PIN exists
      const pinHash = await SecureStore.getItemAsync(PIN_KEY);
      const hasPin = pinHash !== null;
      set({ pinEnabled: hasPin });

      // If no PIN enabled, app is unlocked by default
      if (!hasPin) {
        set({ isUnlocked: true });
      }

      set({ isInitialized: true });
    } catch (error) {
      console.error('[AuthStore] Initialization failed:', error);
      // On error, set unlocked state for safety
      set({ isUnlocked: true, isInitialized: true });
    }
  },

  verifyPin: async (pin: string) => {
    try {
      const storedHash = await SecureStore.getItemAsync(PIN_KEY);
      const salt = await SecureStore.getItemAsync(PIN_SALT_KEY);

      if (!storedHash || !salt) {
        return false;
      }

      const inputHash = await hashPin(pin, salt);
      const isValid = inputHash === storedHash;

      if (isValid) {
        set({ isUnlocked: true });
      }

      return isValid;
    } catch (error) {
      console.error('[AuthStore] PIN verification failed:', error);
      return false;
    }
  },

  setPin: async (pin: string) => {
    try {
      const salt = await generatePinSalt();
      const hash = await hashPin(pin, salt);

      await SecureStore.setItemAsync(PIN_KEY, hash);
      await SecureStore.setItemAsync(PIN_SALT_KEY, salt);

      // Update settings
      const currentSettings = {
        pinEnabled: true,
        biometricEnabled: get().biometricEnabled,
        clipboardAutoClear: get().clipboardAutoClear,
      };
      await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(currentSettings));

      set({ pinEnabled: true });
    } catch (error) {
      console.error('[AuthStore] Setting PIN failed:', error);
      throw error;
    }
  },

  removePin: async () => {
    try {
      await SecureStore.deleteItemAsync(PIN_KEY);
      await SecureStore.deleteItemAsync(PIN_SALT_KEY);

      // Update settings
      const currentSettings = {
        pinEnabled: false,
        biometricEnabled: false, // Disable biometric when PIN is removed
        clipboardAutoClear: get().clipboardAutoClear,
      };
      await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(currentSettings));

      set({ pinEnabled: false, biometricEnabled: false, isUnlocked: true });
    } catch (error) {
      console.error('[AuthStore] Removing PIN failed:', error);
      throw error;
    }
  },

  toggleBiometric: async (enabled: boolean) => {
    try {
      // Check if biometric is available before enabling
      if (enabled) {
        const { available } = await get().isBiometricAvailable();
        if (!available) {
          throw new Error('Biometric authentication is not available on this device');
        }
        // Biometric requires PIN to be enabled
        if (!get().pinEnabled) {
          throw new Error('PIN must be enabled before enabling biometric');
        }
      }

      const currentSettings = {
        pinEnabled: get().pinEnabled,
        biometricEnabled: enabled,
        clipboardAutoClear: get().clipboardAutoClear,
      };
      await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(currentSettings));

      set({ biometricEnabled: enabled });
    } catch (error) {
      console.error('[AuthStore] Toggle biometric failed:', error);
      throw error;
    }
  },

  toggleClipboardAutoClear: async (enabled: boolean) => {
    try {
      const currentSettings = {
        pinEnabled: get().pinEnabled,
        biometricEnabled: get().biometricEnabled,
        clipboardAutoClear: enabled,
      };
      await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(currentSettings));

      set({ clipboardAutoClear: enabled });
    } catch (error) {
      console.error('[AuthStore] Toggle clipboard auto-clear failed:', error);
      throw error;
    }
  },

  unlock: () => {
    set({ isUnlocked: true });
  },

  lock: () => {
    set({ isUnlocked: false });
  },

  authenticateWithBiometric: async () => {
    try {
      const { available } = await get().isBiometricAvailable();
      if (!available) {
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: '解锁即取',
        fallbackLabel: '使用PIN码',
        cancelLabel: '取消',
        disableDeviceFallback: false,
      });

      if (result.success) {
        set({ isUnlocked: true });
        return true;
      }

      return false;
    } catch (error) {
      console.error('[AuthStore] Biometric authentication failed:', error);
      return false;
    }
  },

  isBiometricAvailable: async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        return { available: false, type: 'none' };
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        return { available: false, type: 'none' };
      }

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      let type = 'biometric';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        type = 'face';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        type = 'fingerprint';
      }

      return { available: true, type };
    } catch (error) {
      console.error('[AuthStore] Checking biometric availability failed:', error);
      return { available: false, type: 'none' };
    }
  },
}));