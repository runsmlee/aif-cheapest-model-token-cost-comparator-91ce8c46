/**
 * Tracks an analytics event via the AI Founders analytics SDK.
 * Safe no-op if the SDK is not loaded.
 */
export function trackEvent(event: string, props?: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && window.aif?.track) {
    window.aif.track(event, props);
  }
}
