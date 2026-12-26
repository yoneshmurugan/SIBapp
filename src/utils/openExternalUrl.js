import { Capacitor } from '@capacitor/core';

/**
 * Open an external URL (e.g. https://wa.me/...) safely on both native iOS/Android
 * (Capacitor WKWebView) and desktop/mobile web browsers.
 *
 * Note: @capacitor/app v8 does not expose App.openUrl. On native platforms we try
 * window.open first and fall back to window.location.href so Universal Links /
 * external schemes like wa.me hand off cleanly instead of being silently dropped.
 */
export function openExternalUrl(url) {
  if (!url) return;

  if (Capacitor.isNativePlatform()) {
    const opened = window.open(url, '_system', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = url;
    }
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}
