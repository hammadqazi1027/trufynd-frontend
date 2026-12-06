import { useEffect } from 'react';

/** First-touch UTM + referral capture, stored locally for attribution. */
export function UtmTracker() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utm: Record<string, string> = {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((key) => {
        const value = params.get(key);
        if (value) utm[key] = value;
      });
      if (Object.keys(utm).length) {
        const existing = localStorage.getItem('tf_utm_first_touch');
        if (!existing) {
          localStorage.setItem('tf_utm_first_touch', JSON.stringify({ ...utm, landedAt: new Date().toISOString() }));
        }
        localStorage.setItem('tf_utm_last_touch', JSON.stringify({ ...utm, seenAt: new Date().toISOString() }));
      }
      const ref = params.get('ref');
      if (ref) localStorage.setItem('tf_referral_code', ref);
    } catch {
      // ignore storage restrictions
    }
  }, []);
  return null;
}
