const AUTH_STORAGE_KEYS = [
  'header_auth_user',
  'header_user_profile',
  'header_chapter_overview',
  'fcmToken',
];

/**
 * Clears session-scoped auth/PII caches while preserving user theme preferences.
 */
export function clearClientAuthState(queryClient) {
  try {
    AUTH_STORAGE_KEYS.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore storage errors (private mode / quota)
      }
    });
    // Remove any remaining header_* cached entries without touching theme prefs
    try {
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('header_')) toRemove.push(k);
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore
    }
    try {
      sessionStorage.clear();
    } catch {
      // Ignore
    }
  } finally {
    if (queryClient && typeof queryClient.clear === 'function') {
      queryClient.clear();
    }
  }
}
