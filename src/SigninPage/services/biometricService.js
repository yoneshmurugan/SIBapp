import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import { Preferences } from '@capacitor/preferences';

const LEGACY_STORAGE_KEY = 'user_biometric_data';
const BIOMETRIC_SERVER = 'api.senguntharinbusiness.in';

// 1. Check Availability
export const checkBiometricAvailability = async () => {
  try {
    const result = await NativeBiometric.isAvailable();
    return Boolean(result?.isAvailable);
  } catch {
    return false;
  }
};

// 2. Save Credentials (Native Keychain / Keystore vault)
export const saveCredentialsForBiometric = async (username, password) => {
  try {
    const isAvailable = await checkBiometricAvailability();
    if (!isAvailable) {
      await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
      return;
    }

    if (typeof NativeBiometric.setCredentials === 'function') {
      await NativeBiometric.setCredentials({
        username,
        password,
        server: BIOMETRIC_SERVER,
      });
    }

    // Always remove legacy plaintext Preferences entry
    await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
  } catch (error) {
    console.error('Failed to save biometric credentials:', error?.message || error);
  }
};

// 3. Get Credentials (Biometric-gated native vault with one-time legacy migration)
export const getCredentialsFromBiometric = async () => {
  // First verify user identity with FaceID / TouchID / Biometrics
  await NativeBiometric.verifyIdentity({
    reason: 'Authenticate to log in',
    title: 'Biometric Login',
    subtitle: 'Verify your identity',
    description: 'Use FaceID or Fingerprint to continue',
  });

  // Try secure native vault first
  if (typeof NativeBiometric.getCredentials === 'function') {
    try {
      const credentials = await NativeBiometric.getCredentials({ server: BIOMETRIC_SERVER });
      if (credentials?.username && credentials?.password) {
        await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
        return { username: credentials.username, password: credentials.password };
      }
    } catch {
      // Fall through to check legacy plaintext migration key once
    }
  }

  // One-time migration from legacy plaintext Preferences storage
  const { value } = await Preferences.get({ key: LEGACY_STORAGE_KEY });
  if (!value) {
    throw new Error('No saved credentials found.');
  }

  let data;
  try {
    data = JSON.parse(value);
  } catch {
    await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
    throw new Error('No saved credentials found.');
  }

  if (!data?.username || !data?.password) {
    await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
    throw new Error('No saved credentials found.');
  }

  if (typeof NativeBiometric.setCredentials === 'function') {
    await NativeBiometric.setCredentials({
      username: data.username,
      password: data.password,
      server: BIOMETRIC_SERVER,
    }).catch(() => {});
  }
  await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});

  return { username: data.username, password: data.password };
};

// 4. Clear stored biometric credentials (called on logout / password update)
export const deleteBiometricCredentials = async () => {
  try {
    if (typeof NativeBiometric.deleteCredentials === 'function') {
      await NativeBiometric.deleteCredentials({ server: BIOMETRIC_SERVER }).catch(() => {});
    }
  } catch {
    // Ignore if no credentials were stored
  }
  await Preferences.remove({ key: LEGACY_STORAGE_KEY }).catch(() => {});
};

export const clearBiometricCredentials = deleteBiometricCredentials;
