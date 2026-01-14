// src/utils/analytics.ts
import { supabase } from '@/integrations/supabase/client';

export type AnalyticsEvent = {
  eventType: 'profile_view' | 'nfc_tap' | 'contact_save' | 'profile_share' | 'social_click';
  profileId: string;
  userId?: string;
  metadata?: Record<string, any>;
};

// ------------------------
// Visitor + helpers
// ------------------------

export const getVisitorId = (): string => {
  if (typeof window === 'undefined') return `visitor_srv_${Date.now()}`;
  let visitorId = localStorage.getItem('synq_visitor_id');
  if (!visitorId) {
    visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('synq_visitor_id', visitorId);
  }
  return visitorId;
};

const getWithTimeout = async (url: string, ms = 4000): Promise<Response> => {
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return res;
  } finally {
    clearTimeout(to);
  }
};

// ------------------------
// Reverse geocoding (Nominatim)
// ------------------------

type ReverseGeo = {
  suburb?: string | null;
  town?: string | null;
  neighbourhood?: string | null;
  city?: string | null;
  village?: string | null;
  county?: string | null;
  state?: string | null;
  country?: string | null;
};

const reverseGeocode = async (lat: number, lon: number) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lon)}&zoom=14&addressdetails=1`;
    const res = await getWithTimeout(url, 4500);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const addr: ReverseGeo = data?.address || {};
    const pick = (v?: string | null) => (v && v.trim()) || null;
    const out = {
      suburb:
        pick(addr.suburb) ||
        pick(addr.neighbourhood) ||
        pick(addr.town) ||
        pick(addr.village),
      city: pick(addr.city) || pick(addr.town) || pick(addr.village) || null,
      region: pick(addr.state) || pick(addr.county) || null,
      country: pick(addr.country) || null,
    };
    return out;
  } catch {
    return { suburb: null, city: null, region: null, country: null };
  }
};

// ------------------------
// Geolocation pipeline (browser → IP → reverse)
// ------------------------

type LocationResult = {
  source: 'geolocation' | 'ipapi' | 'ip-api' | 'unknown';
  ip?: string;
  lat?: number | null;
  lon?: number | null;
  suburb?: string | null;
  city: string;
  country: string;
  region?: string | null;
};

const getLocationFromBrowser = (): Promise<{ lat: number; lon: number } | null> =>
  new Promise(resolve => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 60000 }
    );
  });

const getLocationFromIpApiCo = async (): Promise<{
  country?: string | null;
  city?: string | null;
  region?: string | null;
  ip?: string | null;
  lat?: number | null;
  lon?: number | null;
} | null> => {
  try {
    const res = await getWithTimeout('https://ipapi.co/json/', 4500);
    if (!res.ok) throw new Error('ipapi.co failed');
    const data = await res.json();
    return {
      country: data.country_name || null,
      city: data.city || null,
      region: data.region || null,
      ip: data.ip || null,
      lat: typeof data.latitude === 'number' ? data.latitude : null,
      lon: typeof data.longitude === 'number' ? data.longitude : null,
    };
  } catch {
    return null;
  }
};

const getLocationFromIpApiCom = async (): Promise<{
  country?: string | null;
  city?: string | null;
  region?: string | null;
  ip?: string | null;
  lat?: number | null;
  lon?: number | null;
} | null> => {
  try {
    const res = await getWithTimeout('https://ip-api.com/json/', 4500);
    const data = await res.json();
    if (data.status !== 'success') return null;
    return {
      country: data.country || null,
      city: data.city || null,
      region: data.regionName || null,
      ip: data.query || null,
      lat: typeof data.lat === 'number' ? data.lat : null,
      lon: typeof data.lon === 'number' ? data.lon : null,
    };
  } catch {
    return null;
  }
};

const cleanString = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === '' || trimmed === 'unknown' || trimmed === 'null') return null;
  return value.trim();
};

const getLocationData = async (): Promise<LocationResult> => {
  const geo = await getLocationFromBrowser();
  if (geo) {
    const addr = await reverseGeocode(geo.lat, geo.lon);
    return {
      source: 'geolocation',
      lat: geo.lat,
      lon: geo.lon,
      suburb: cleanString(addr.suburb),
      city: cleanString(addr.city) || 'Unknown',
      country: cleanString(addr.country) || 'Unknown',
      region: cleanString(addr.region),
    };
  }

  const ip1 = await getLocationFromIpApiCo();
  if (ip1) {
    let addr = {};
    let suburb: string | null = null;
    if (typeof ip1.lat === 'number' && typeof ip1.lon === 'number') {
      addr = await reverseGeocode(ip1.lat, ip1.lon);
      suburb = cleanString((addr as any).suburb) || null;
      ip1.city = cleanString((addr as any).city) || ip1.city;
      ip1.country = cleanString((addr as any).country) || ip1.country;
      ip1.region = cleanString((addr as any).region) || ip1.region;
    }
    return {
      source: 'ipapi',
      ip: ip1.ip || undefined,
      lat: ip1.lat ?? null,
      lon: ip1.lon ?? null,
      suburb,
      city: cleanString(ip1.city) || 'Unknown',
      country: cleanString(ip1.country) || 'Unknown',
      region: cleanString(ip1.region),
    };
  }

  const ip2 = await getLocationFromIpApiCom();
  if (ip2) {
    let addr = {};
    let suburb: string | null = null;
    if (typeof ip2.lat === 'number' && typeof ip2.lon === 'number') {
      addr = await reverseGeocode(ip2.lat, ip2.lon);
      suburb = cleanString((addr as any).suburb) || null;
      ip2.city = cleanString((addr as any).city) || ip2.city;
      ip2.country = cleanString((addr as any).country) || ip2.country;
      ip2.region = cleanString((addr as any).region) || ip2.region;
    }
    return {
      source: 'ip-api',
      ip: ip2.ip || undefined,
      lat: ip2.lat ?? null,
      lon: ip2.lon ?? null,
      suburb,
      city: cleanString(ip2.city) || 'Unknown',
      country: cleanString(ip2.country) || 'Unknown',
      region: cleanString(ip2.region),
    };
  }

  return {
    source: 'unknown',
    city: 'Unknown',
    country: 'Unknown',
    region: null,
    suburb: null
  };
};
// ------------------------
// Dedup (avoid spam)
// ------------------------

const shouldCountEvent = async (
  eventType: string,
  profileId: string,
  timeWindowMinutes: number = 30
): Promise<boolean> => {
  try {
    const visitorId = getVisitorId();
    const since = new Date(Date.now() - timeWindowMinutes * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('analytics_events')
      .select('id')
      .eq('profile_id', profileId)
      .eq('event_type', eventType)
      .eq('metadata->>visitor_id', visitorId)
      .gte('created_at', since)
      .limit(1);

    if (error) {
      console.error('Error checking duplicate events:', error);
      return true;
    }
    return (data || []).length === 0;
  } catch (e) {
    console.error('Error in shouldCountEvent:', e);
    return true;
  }
};

// ------------------------
// Pending (offline queue)
// ------------------------

const storePendingEvent = (event: AnalyticsEvent) => {
  try {
    const pending = JSON.parse(localStorage.getItem('pending_analytics_events') || '[]');
    pending.push({ ...event, timestamp: new Date().toISOString() });
    localStorage.setItem('pending_analytics_events', JSON.stringify(pending));
  } catch (e) {
    console.error('Error storing pending event:', e);
  }
};

// ------------------------
// Track + retry
// ------------------------

export const trackEvent = async (event: AnalyticsEvent) => {
  try {
    const dedupeTypes = ['profile_view', 'contact_save'];
    if (dedupeTypes.includes(event.eventType)) {
      const ok = await shouldCountEvent(event.eventType, event.profileId);
      if (!ok) {
        console.log(`Skipping duplicate ${event.eventType} for profile ${event.profileId}`);
        return null;
      }
    }

    // Get location with suburb/town when possible
    const loc = await getLocationData();
    const visitorId = getVisitorId();

    const { data, error } = await supabase
      .from('analytics_events')
      .insert({
        event_type: event.eventType,
        profile_id: event.profileId,
        user_id: event.userId,
        // store in dedicated columns for fast grouping
        suburb: loc.suburb,
        city: loc.city,
        country: loc.country,
        region: loc.region,
        user_agent: typeof window !== 'undefined' ? navigator.userAgent : '',
        created_at: new Date().toISOString(),
        // rich metadata for later analysis
        metadata: {
          ...event.metadata,
          location: {
            source: loc.source,
            suburb: loc.suburb,
            city: loc.city,
            country: loc.country,
            region: loc.region,
            ip: loc.ip || null,
            lat: loc.lat ?? null,
            lon: loc.lon ?? null,
          },
          visitor_id: visitorId,
        },
      })
      .select();

    if (error) {
      console.error('Error tracking event:', error);
      storePendingEvent(event);
      return null;
    }

    return data;
  } catch (e) {
    console.error('Error tracking event:', e);
    storePendingEvent(event);
    return null;
  }
};

export const retryPendingEvents = async () => {
  try {
    const pending = JSON.parse(localStorage.getItem('pending_analytics_events') || '[]');
    if (!pending.length) return;

    const sent: number[] = [];
    for (let i = 0; i < pending.length; i++) {
      try {
        await trackEvent(pending[i]);
        sent.push(i);
      } catch (e) {
        console.error('Failed to retry pending event:', e);
      }
    }
    const remaining = pending.filter((_: any, idx: number) => !sent.includes(idx));
    localStorage.setItem('pending_analytics_events', JSON.stringify(remaining));
  } catch (e) {
    console.error('Error retrying pending events:', e);
  }
};

// ------------------------
// Convenience helpers (kept from your code)
// ------------------------

export const getProfileIdByUsername = async (username: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    if (error) {
      console.error('Error fetching profile by username:', error);
      return null;
    }
    return data?.id || null;
  } catch (e) {
    console.error('Exception fetching profile by username:', e);
    return null;
  }
};

export const recordNFCTap = async (profileId: string, additionalMetadata?: Record<string, any>) => {
  return await trackEvent({
    eventType: 'nfc_tap',
    profileId,
    metadata: {
      source: 'nfc_tap',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      urlParams: typeof window !== 'undefined' ? window.location.search : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      timestamp: new Date().toISOString(),
      ...additionalMetadata,
    },
  });
};

export const recordProfileView = async (profileId: string, additionalMetadata?: Record<string, any>) => {
  return await trackEvent({
    eventType: 'profile_view',
    profileId,
    metadata: {
      source: 'profile_view',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      urlParams: typeof window !== 'undefined' ? window.location.search : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      timestamp: new Date().toISOString(),
      ...additionalMetadata,
    },
  });
};