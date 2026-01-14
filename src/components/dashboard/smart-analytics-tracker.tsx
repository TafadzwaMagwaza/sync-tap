// components/smart-analytics-tracker.tsx
'use client';

import { useEffect } from 'react';
import { recordNFCTap, recordProfileView, getProfileIdByUsername, retryPendingEvents } from '@/utils/analytics';

interface SmartAnalyticsTrackerProps {
  username: string;
}

export function SmartAnalyticsTracker({ username }: SmartAnalyticsTrackerProps) {
  useEffect(() => {
    const trackVisit = async () => {
      try {
        // Get profile ID from username
        const profileId = await getProfileIdByUsername(username);
        
        if (!profileId) {
          console.error('❌ Profile not found for username:', username);
          return;
        }

        // Check URL parameters for NFC source
        const urlParams = new URLSearchParams(window.location.search);
        const source = urlParams.get('source');
        const medium = urlParams.get('medium');
        
        // Determine if this is an NFC tap
        const isNFCTap = source === 'nfc' || medium === 'tap';

        console.log('🔍 Visit Details:', {
          username,
          profileId,
          isNFCTap,
          source,
          medium,
          referrer: document.referrer,
          urlParams: window.location.search
        });

        // Record the appropriate event using your existing trackEvent system
        if (isNFCTap) {
          console.log('📱 NFC TAP DETECTED - Recording NFC event');
          await recordNFCTap(profileId, {
            url_source: source,
            url_medium: medium,
            is_nfc: true,
          });
        } else {
          console.log('🖱️ MANUAL VISIT - Recording profile view');
          await recordProfileView(profileId, {
            url_source: source,
            url_medium: medium,
            is_nfc: false,
          });
        }

        // Retry any pending events that failed previously
        await retryPendingEvents();

      } catch (error) {
        console.error('❌ Error tracking profile analytics:', error);
      }
    };

    // Small delay to ensure the page is loaded
    const timer = setTimeout(trackVisit, 100);

    return () => clearTimeout(timer);
  }, [username]);

  return null;
}