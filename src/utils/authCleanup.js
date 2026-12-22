import { Preferences } from '@capacitor/preferences';
import { deleteBiometricCredentials } from '../SigninPage/services/biometricService';

const HEADER_CACHE_KEYS = [
  'header_auth_user',
  'header_auth_user_ts',
  'header_user_profile',
  'header_user_profile_ts',
  'header_chapter_overview',
  'header_chapter_overview_ts',
];

export async function clearAuthStorage() {
  try {
    HEADER_CACHE_KEYS.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {}
    });
    localStorage.removeItem('fcmToken');
    localStorage.removeItem('user_biometric_data');
  } catch {}
}

export async function clearSessionData(queryClient, options = {}) {
  const { clearBiometric = true } = options;

  await clearAuthStorage();
  try {
    sessionStorage.clear();
  } catch {}

  await Preferences.remove({ key: 'sib_session_token' }).catch(() => {});
  await Preferences.remove({ key: 'user_biometric_data' }).catch(() => {});

  if (clearBiometric) {
    await deleteBiometricCredentials().catch(() => {});
  }

  try {
    localStorage.clear();
  } catch {}

  if (queryClient && typeof queryClient.clear === 'function') {
    queryClient.clear();
  }
}
