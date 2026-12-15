/**
 * FILE: web/src/components/UtmTracker.tsx
 * WHAT: Stores UTM/referral query parameters for attribution.
 */
import { useEffect } from 'react';
import { readString, writeString } from '../lib/storage';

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
        if (!readString('tf_utm_first_touch')) {
          writeString('tf_utm_first_touch', JSON.stringify({ ...utm, landedAt: new Date().toISOString() }));
        }
        writeString('tf_utm_last_touch', JSON.stringify({ ...utm, seenAt: new Date().toISOString() }));
      }
      const ref = params.get('ref');
      if (ref && !readString('tf_referral_code') && /^[A-Za-z0-9_-]{1,40}$/.test(ref)) {
        writeString('tf_referral_code', ref);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);
  return null;
}
