// src/hooks/use-analytics-data.ts
import { useEffect, useRef, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface UseAnalyticsDataProps {
  profileId?: string;
  timeRange: string;
  realtime?: boolean;
  fallbackIntervalMs?: number;
}

interface EngagementData {
  date: string;
  views: number;
  taps: number;
  saves: number;
  shares: number;
}

interface DeviceData {
  name: string;
  value: number;
  color: string;
}

export interface LocationData {
  label: string;
  suburb?: string | null;
  city?: string | null;
  country: string;
  visits: number;
  percentage: number;
}

interface HourlyData {
  hour: string;
  engagement: number;
}

interface AnalyticsEvent {
  id: string;
  event_type: string;
  profile_id: string;
  user_id?: string | null;
  session_id?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  country?: string | null;
  city?: string | null;
  region?: string | null;
  suburb?: string | null;
  formatted_location?: string | null;
  device_type?: string | null;
  browser?: string | null;
  source?: string | null;
  referrer?: string | null;
  metadata?: any;
  created_at: string;
}

interface EngagementByHour {
  hour: number;
  engagements: number;
  event_types: string;
}

interface AnalyticsData {
  engagementData: EngagementData[];
  deviceData: DeviceData[];
  locationData: LocationData[];
  hourlyData: HourlyData[];
  engagementByHour: EngagementByHour[];
  rawEvents: AnalyticsEvent[];
}

// ============================================================================
// UTILITY FUNCTIONS (keep your existing ones)
// ============================================================================

const getStartDate = (timeRange: string): Date | null => {
  const now = new Date();
  const daysMap: Record<string, number> = {
    "24h": 1,
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "1y": 365,
  };

  if (timeRange === "all") return null;
  const days = daysMap[timeRange] || 7;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
};

const getDaysForTimeRange = (timeRange: string): number => {
  const daysMap: Record<string, number> = {
    "24h": 1,
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "1y": 365,
    all: 365,
  };
  return daysMap[timeRange] || 7;
};

const detectDeviceType = (
  deviceType: string | null | undefined,
  userAgent: string | null | undefined
): string => {
  if (deviceType) {
    const normalized = deviceType.toLowerCase();
    if (["ios", "android", "desktop", "other"].includes(normalized)) {
      return normalized;
    }
  }

  if (!userAgent) return "other";
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/android/i.test(ua)) return "android";
  if (/windows|macintosh|linux/i.test(ua)) return "desktop";
  return "other";
};

const normalizeEventType = (event: AnalyticsEvent): string => {
  const metaType = event.metadata?.type || event.metadata?.event_type;
  const rawType = (metaType || event.event_type || "").trim().toLowerCase();

  const typeMap: Record<string, string> = {
    profile_view: "profile_view",
    page_view: "profile_view",
    view: "profile_view",
    nfc_tap: "tap",
    tap: "tap",
    click: "tap",
    link_click: "tap",
    link_tap: "tap",
    contact_save: "contact_save",
    save_contact: "contact_save",
    save: "contact_save",
    add_contact: "contact_save",
    profile_share: "profile_share",
    share: "profile_share",
    share_profile: "profile_share",
  };

  return typeMap[rawType] || rawType;
};

// Processing functions (keep all your existing processing functions)
const processEngagementData = (
  events: AnalyticsEvent[],
  timeRange: string
): EngagementData[] => {
  const days = getDaysForTimeRange(timeRange);
  const result: EngagementData[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dateString = date.toISOString().split("T")[0];
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

    result.push({
      date: `${dayName} (${dateString})`,
      views: 0,
      taps: 0,
      saves: 0,
      shares: 0,
    });
  }

  events.forEach((event) => {
    const eventDate = new Date(event.created_at);
    eventDate.setHours(0, 0, 0, 0);
    const eventDateString = eventDate.toISOString().split("T")[0];
    const index = result.findIndex((day) => day.date.includes(eventDateString));
    if (index === -1) return;

    const type = normalizeEventType(event);

    switch (type) {
      case "profile_view":
        result[index].views++;
        break;
      case "tap":
        result[index].taps++;
        break;
      case "contact_save":
        result[index].saves++;
        break;
      case "profile_share":
        result[index].shares++;
        break;
    }
  });

  return result;
};

const processDeviceData = (events: AnalyticsEvent[]): DeviceData[] => {
  const deviceCounts: Record<string, number> = {
    ios: 0,
    android: 0,
    desktop: 0,
    other: 0,
  };

  events.forEach((e) => {
    const type = detectDeviceType(e.device_type, e.user_agent);
    deviceCounts[type]++;
  });

  const total = Object.values(deviceCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  if (total === 0) {
    return [
      { name: "iOS", value: 0, color: "#3b82f6" },
      { name: "Android", value: 0, color: "#10b981" },
      { name: "Desktop", value: 0, color: "#8b5cf6" },
      { name: "Other", value: 0, color: "#64748b" },
    ];
  }

  const pct = (v: number) => Math.round((v / total) * 100);

  return [
    { name: "iOS", value: pct(deviceCounts.ios), color: "#3b82f6" },
    { name: "Android", value: pct(deviceCounts.android), color: "#10b981" },
    { name: "Desktop", value: pct(deviceCounts.desktop), color: "#8b5cf6" },
    { name: "Other", value: pct(deviceCounts.other), color: "#64748b" },
  ];
};

const processLocationData = (events: AnalyticsEvent[]): LocationData[] => {
  if (events.length === 0) return getEmptyLocationData();

  const counts = new Map<
    string,
    {
      suburb?: string | null;
      city?: string | null;
      country: string;
      visits: number;
    }
  >();

  const normalize = (str?: string | null): string => {
    const s = (str || "").trim().toLowerCase();
    return s === "" || s === "unknown" ? "" : s;
  };

  const titleCase = (s: string): string =>
    s.trim().replace(/\b\w/g, (c) => c.toUpperCase());

  events.forEach((e) => {
    if (e.formatted_location) {
      const label = titleCase(e.formatted_location);
      const existing = counts.get(label);

      if (existing) {
        existing.visits++;
      } else {
        counts.set(label, {
          suburb: e.suburb ? titleCase(e.suburb) : null,
          city: e.city ? titleCase(e.city) : null,
          country: e.country ? titleCase(e.country) : "",
          visits: 1,
        });
      }
      return;
    }

    const country = normalize(
      e.country || e.metadata?.location?.country || e.metadata?.country
    );
    const city = normalize(
      e.city || e.metadata?.location?.city || e.metadata?.city
    );
    const suburb = normalize(
      e.suburb ||
        e.metadata?.location?.suburb ||
        e.metadata?.location?.town ||
        e.metadata?.suburb ||
        e.metadata?.town
    );

    if (!country && !city && !suburb) return;

    const parts: string[] = [];
    if (suburb) parts.push(titleCase(suburb));
    if (city) parts.push(titleCase(city));
    if (country) parts.push(titleCase(country));

    const label = parts.length > 0 ? parts.join(", ") : "Unknown Location";

    const existing = counts.get(label);
    if (existing) {
      existing.visits++;
    } else {
      counts.set(label, {
        suburb: suburb ? titleCase(suburb) : null,
        city: city ? titleCase(city) : null,
        country: country ? titleCase(country) : "",
        visits: 1,
      });
    }
  });

  const total = Array.from(counts.values()).reduce(
    (sum, v) => sum + v.visits,
    0
  );
  if (total === 0) return getEmptyLocationData();

  const sorted = Array.from(counts.entries())
    .map(([label, data]) => ({
      label,
      ...data,
      percentage: Math.round((data.visits / total) * 100),
    }))
    .sort((a, b) => b.visits - a.visits);

  const top5 = sorted.slice(0, 5);
  const othersCount = sorted.slice(5).reduce((sum, x) => sum + x.visits, 0);

  if (othersCount > 0) {
    top5.push({
      label: "Others",
      suburb: null,
      city: null,
      country: "Others",
      visits: othersCount,
      percentage: Math.round((othersCount / total) * 100),
    });
  }

  return top5;
};

const getEmptyLocationData = (): LocationData[] => [
  {
    label: "Cape Town, South Africa",
    suburb: null,
    city: "Cape Town",
    country: "South Africa",
    visits: 0,
    percentage: 0,
  },
  {
    label: "Johannesburg, South Africa",
    suburb: null,
    city: "Johannesburg",
    country: "South Africa",
    visits: 0,
    percentage: 0,
  },
  {
    label: "Pretoria, South Africa",
    suburb: null,
    city: "Pretoria",
    country: "South Africa",
    visits: 0,
    percentage: 0,
  },
  {
    label: "Harare, Zimbabwe",
    suburb: null,
    city: "Harare",
    country: "Zimbabwe",
    visits: 0,
    percentage: 0,
  },
  {
    label: "Gaborone, Botswana",
    suburb: null,
    city: "Gaborone",
    country: "Botswana",
    visits: 0,
    percentage: 0,
  },
  {
    label: "Others",
    suburb: null,
    city: null,
    country: "Others",
    visits: 0,
    percentage: 0,
  },
];

const processHourlyData = (events: AnalyticsEvent[]): HourlyData[] => {
  const hourLabels = [
    "6 AM",
    "7 AM",
    "8 AM",
    "9 AM",
    "10 AM",
    "11 AM",
    "12 PM",
    "1 PM",
    "2 PM",
    "3 PM",
    "4 PM",
    "5 PM",
    "6 PM",
    "7 PM",
    "8 PM",
    "9 PM",
    "10 PM",
    "11 PM",
  ];

  const counts: Record<string, number> = {};
  hourLabels.forEach((h) => (counts[h] = 0));

  if (events.length === 0) {
    return hourLabels.map((h) => ({ hour: h, engagement: 0 }));
  }

  const hourMap: Record<number, string> = {
    6: "6 AM",
    7: "7 AM",
    8: "8 AM",
    9: "9 AM",
    10: "10 AM",
    11: "11 AM",
    12: "12 PM",
    13: "1 PM",
    14: "2 PM",
    15: "3 PM",
    16: "4 PM",
    17: "5 PM",
    18: "6 PM",
    19: "7 PM",
    20: "8 PM",
    21: "9 PM",
    22: "10 PM",
    23: "11 PM",
  };

  events.forEach((e) => {
    const hour = new Date(e.created_at).getHours();
    const label = hourMap[hour];
    if (label) {
      counts[label]++;
    }
  });

  return hourLabels.map((label) => ({
    hour: label,
    engagement: counts[label] || 0,
  }));
};

const processEngagementByHour = (
  events: AnalyticsEvent[]
): EngagementByHour[] => {
  const hourData: EngagementByHour[] = Array.from(
    { length: 24 },
    (_, hour) => ({
      hour,
      engagements: 0,
      event_types: "No activity",
    })
  );

  events.forEach((e) => {
    const hour = new Date(e.created_at).getHours();
    const existing = hourData[hour];
    const type = normalizeEventType(e);

    hourData[hour] = {
      hour,
      engagements: existing.engagements + 1,
      event_types:
        existing.event_types === "No activity"
          ? type
          : `${existing.event_types}, ${type}`,
    };
  });

  return hourData;
};

// ============================================================================
// MAIN HOOK - FIXED VERSION
// ============================================================================

export const useAnalyticsData = ({
  profileId,
  timeRange,
  realtime = true,
  fallbackIntervalMs = 30000,
}: UseAnalyticsDataProps) => {
  const queryClient = useQueryClient();

  // ✅ ALWAYS call useRef - never conditionally
  const channelRef = useRef<RealtimeChannel | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Memoize query function to prevent recreating on every render
  const queryFn = useCallback(async (): Promise<AnalyticsData | null> => {
    if (!profileId) {
      console.log("⏭️ Skipping analytics fetch: no profileId");
      return null;
    }

    console.log(
      `📊 Fetching analytics for profile: ${profileId}, range: ${timeRange}`
    );

    const startDate = getStartDate(timeRange);

    let query = supabase
      .from("analytics_events")
      .select(
        `
        id,
        event_type,
        profile_id,
        user_agent,
        device_type,
        country,
        city,
        region,
        suburb,
        formatted_location,
        metadata,
        created_at
      `
      )
      .eq("profile_id", profileId)
      .order("created_at", { ascending: true });

    if (startDate) {
      query = query.gte("created_at", startDate.toISOString());
    }

    const { data: events, error } = await query;

    if (error) {
      console.error("❌ Error fetching analytics:", error);
      throw error;
    }

    console.log(`✅ Fetched ${events?.length || 0} analytics events`);

    const eventsArray: AnalyticsEvent[] = (events || []) as AnalyticsEvent[];

    const engagementData = processEngagementData(eventsArray, timeRange);
    const deviceData = processDeviceData(eventsArray);
    const locationData = processLocationData(eventsArray);
    const hourlyData = processHourlyData(eventsArray);
    const engagementByHour = processEngagementByHour(eventsArray);

    return {
      engagementData,
      deviceData,
      locationData,
      hourlyData,
      engagementByHour,
      rawEvents: eventsArray,
    };
  }, [profileId, timeRange]);

  // ✅ ALWAYS call useQuery - never conditionally
  const query = useQuery({
    queryKey: ["analytics", profileId, timeRange],
    queryFn,
    enabled: !!profileId,
    refetchInterval: realtime ? fallbackIntervalMs : false,
    staleTime: 5000,
    gcTime: 5 * 60 * 1000,
  });

  // ✅ ALWAYS call useEffect - never conditionally
  useEffect(() => {
    // Early return is OK inside useEffect
    if (!realtime || !profileId) {
      if (channelRef.current) {
        console.log("🔌 Removing realtime channel");
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      return;
    }

    if (channelRef.current) {
      console.log("⏭️ Channel already exists, skipping");
      return;
    }

    console.log(`🔔 Setting up realtime for profile: ${profileId}`);

    const channel = supabase
      .channel(`analytics-events-${profileId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "analytics_events",
          filter: `profile_id=eq.${profileId}`,
        },
        (payload) => {
          console.log("📊 New analytics event:", payload.new);

          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
          }

          debounceTimerRef.current = setTimeout(() => {
            console.log("🔄 Invalidating analytics queries");
            queryClient.invalidateQueries({
              queryKey: ["analytics", profileId],
            });
          }, 1000);
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("✅ Realtime subscription active");
        } else if (status === "CHANNEL_ERROR") {
          console.error("❌ Realtime subscription error");
        } else if (status === "TIMED_OUT") {
          console.warn("⏱️ Realtime subscription timed out");
        } else {
          console.log(`🔔 Subscription status: ${status}`);
        }
      });

    channelRef.current = channel;

    return () => {
      console.log("🧹 Cleaning up realtime subscription");
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [realtime, profileId, queryClient]);

  return query;
};
