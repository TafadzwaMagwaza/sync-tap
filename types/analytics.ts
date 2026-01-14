// src/types/analytics.ts

export interface EngagementData {
  date: string;  // e.g. "Mon"
  views: number;
  taps: number;
  saves: number;
  shares: number;
}

export interface DeviceData { name: string; value: number; color: string; }
export interface LocationData { country: string; visits: number; percentage: number; }

export interface ApiHourlyData { hour: string; engagement: number; }
export interface UiHourlyData extends ApiHourlyData {
  period: 'morning' | 'afternoon' | 'evening';
}

// Response shape used by the dashboard
export interface AnalyticsData {
  engagementData: EngagementData[];
  deviceData: DeviceData[];
  locationData: LocationData[];
  hourlyData: ApiHourlyData[];
  // Keep rawEvents as a number to avoid ".length" mistakes
  rawEvents: number;
  // Optional ISO date string from the API; if missing, the hook will fill it
  lastUpdated?: string;
}