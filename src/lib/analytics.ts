// src/lib/analytics.ts
import { supabase } from "@/integrations/supabase/client";

interface TrackEventParams {
  profileId: string;
  eventType:
    | "view"
    | "tap"
    | "save"
    | "share"
    | "profile_view"
    | "contact_save"
    | "profile_share"
    | "nfc_tap"
    | "link_click";
  metadata?: Record<string, any>;
  source?: "nfc" | "qr" | "link" | "social";
}

export async function trackAnalyticsEvent({
  profileId,
  eventType,
  metadata = {},
  source,
}: TrackEventParams) {
  try {
    const userAgent = navigator.userAgent;
    const deviceType = detectDeviceFromUserAgent(userAgent);

    // Get location from IP (you'd need a geolocation service)
    const locationData = await getLocationData();

    const { error } = await supabase.from("analytics_events").insert({
      profile_id: profileId,
      event_type: eventType,
      user_agent: userAgent,
      device_type: deviceType,
      source: source || metadata.source,
      country: locationData?.country,
      city: locationData?.city,
      region: locationData?.region,
      formatted_location: locationData?.formatted,
      metadata: {
        ...metadata,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        referrer: document.referrer,
      },
    });

    if (error) {
      console.error("Analytics tracking error:", error);
    }
  } catch (err) {
    console.error("Failed to track event:", err);
  }
}

function detectDeviceFromUserAgent(ua: string): string {
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Windows|Mac|Linux/i.test(ua)) return "desktop";
  return "other";
}

async function getLocationData() {
  // Implement using ipapi.co, ipgeolocation.io, or similar
  try {
    const response = await fetch("https://ipapi.co/json/");
    const data = await response.json();
    return {
      country: data.country_name,
      city: data.city,
      region: data.region,
      formatted: `${data.city}, ${data.country_name}`,
    };
  } catch {
    return null;
  }
}
