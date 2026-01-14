// lib/analytics-api.ts
import { supabase } from './supabase-client';

export interface AnalyticsData {
  engagementData: EngagementData[];
  deviceData: DeviceData[];
  locationData: LocationData[];
  hourlyData: HourlyData[];
  totals: {
    views: number;
    taps: number;
    saves: number;
    shares: number;
  };
}

export interface EngagementData {
  date: string;
  views: number;
  taps: number;
  saves: number;
  shares: number;
}

export interface DeviceData {
  name: string;
  value: number;
  color: string;
}

export interface LocationData {
  country: string;
  visits: number;
  percentage: number;
}

export interface HourlyData {
  hour: string;
  engagement: number;
}

// Helper functions
function getStartDate(timeRange: string): Date {
  const now = new Date();
  switch (timeRange) {
    case '30d': return new Date(now.setDate(now.getDate() - 30));
    case '90d': return new Date(now.setDate(now.getDate() - 90));
    case '1y': return new Date(now.setFullYear(now.getFullYear() - 1));
    default: return new Date(now.setDate(now.getDate() - 7));
  }
}

export const analyticsAPI = {
  async fetchAnalyticsData(profileId: string, timeRange: string): Promise<AnalyticsData> {
    try {
      const startDate = getStartDate(timeRange);
      
      const { data: events, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('profile_id', profileId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Supabase error:', error);
        throw new Error(`Database error: ${error.message}`);
      }

      if (!events || events.length === 0) {
        return {
          engagementData: getDefaultEngagementData(),
          deviceData: getDefaultDeviceData(),
          locationData: getDefaultLocationData(),
          hourlyData: getDefaultHourlyData(),
          totals: { views: 0, taps: 0, saves: 0, shares: 0 }
        };
      }

      const engagementData = this.processEngagementData(events);
      const deviceData = this.processDeviceData(events);
      const locationData = this.processLocationData(events);
      const hourlyData = this.processHourlyData(events);

      return {
        engagementData,
        deviceData,
        locationData,
        hourlyData,
        totals: {
          views: engagementData.reduce((sum, day) => sum + day.views, 0),
          taps: engagementData.reduce((sum, day) => sum + day.taps, 0),
          saves: engagementData.reduce((sum, day) => sum + day.saves, 0),
          shares: engagementData.reduce((sum, day) => sum + day.shares, 0),
        }
      };

    } catch (error) {
      console.error('Error in fetchAnalyticsData:', error);
      throw error;
    }
  },

  processEngagementData(events: any[]): EngagementData[] {
    const groupedByDate: Record<string, EngagementData> = events.reduce((acc, event) => {
      const date = new Date(event.created_at).toLocaleDateString('en-US', { 
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      
      if (!acc[date]) {
        acc[date] = { date, views: 0, taps: 0, saves: 0, shares: 0 };
      }
      
      if (event.event_type === 'view') acc[date].views += 1;
      if (event.event_type === 'tap') acc[date].taps += 1;
      if (event.event_type === 'save') acc[date].saves += 1;
      if (event.event_type === 'share') acc[date].shares += 1;
      
      return acc;
    }, {} as Record<string, EngagementData>);

    return Object.values(groupedByDate);
  },

  processDeviceData(events: any[]): DeviceData[] {
    const deviceCounts: Record<string, number> = events.reduce((acc, event) => {
      const device = event.device_type || 'Unknown';
      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(deviceCounts).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(deviceCounts).map(([name, count]) => ({
      name,
      value: total > 0 ? Math.round((count / total) * 100) : 0,
      color: getDeviceColor(name)
    }));
  },

  processLocationData(events: any[]): LocationData[] {
    const locationCounts: Record<string, number> = events.reduce((acc, event) => {
      const country = event.country || 'Unknown';
      acc[country] = (acc[country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(locationCounts).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(locationCounts)
      .map(([country, visits]) => ({
        country,
        visits,
        percentage: total > 0 ? Math.round((visits / total) * 100) : 0
      }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 6);
  },

  processHourlyData(events: any[]): HourlyData[] {
    const hourlyCounts: Record<string, number> = events.reduce((acc, event) => {
      const hour = new Date(event.created_at).getHours();
      const hourLabel = formatHour(hour);
      acc[hourLabel] = (acc[hourLabel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const allHours = [
      '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', 
      '4 PM', '5 PM', '6 PM', '7 PM', '8 PM'
    ];

    return allHours.map(hour => ({
      hour,
      engagement: hourlyCounts[hour] || 0
    }));
  }
};

// Helper functions
function getDeviceColor(deviceType: string): string {
  const colors = {
    'iOS': 'hsl(var(--primary))',
    'Android': 'hsl(var(--secondary))',
    'Desktop': 'hsl(var(--accent))',
    'Tablet': 'hsl(var(--muted))',
    'Mobile': 'hsl(var(--primary))',
    'Unknown': 'hsl(var(--muted))'
  };
  return colors[deviceType as keyof typeof colors] || 'hsl(var(--muted))';
}

function formatHour(hour: number): string {
  return hour === 0 ? '12 AM' : 
         hour < 12 ? `${hour} AM` : 
         hour === 12 ? '12 PM' : 
         `${hour - 12} PM`;
}

function getDefaultEngagementData(): EngagementData[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({ date: day, views: 0, taps: 0, saves: 0, shares: 0 }));
}

function getDefaultDeviceData(): DeviceData[] {
  return [
    { name: "iOS", value: 0, color: "hsl(var(--primary))" },
    { name: "Android", value: 0, color: "hsl(var(--secondary))" },
    { name: "Desktop", value: 0, color: "hsl(var(--accent))" },
    { name: "Other", value: 0, color: "hsl(var(--muted))" }
  ];
}

function getDefaultLocationData(): LocationData[] {
  return [
    { country: "United States", visits: 0, percentage: 0 },
    { country: "United Kingdom", visits: 0, percentage: 0 },
    { country: "Canada", visits: 0, percentage: 0 },
    { country: "Germany", visits: 0, percentage: 0 },
    { country: "Australia", visits: 0, percentage: 0 },
    { country: "Others", visits: 0, percentage: 0 }
  ];
}

function getDefaultHourlyData(): HourlyData[] {
  return [
    { hour: "9 AM", engagement: 0 },
    { hour: "10 AM", engagement: 0 },
    { hour: "11 AM", engagement: 0 },
    { hour: "12 PM", engagement: 0 },
    { hour: "1 PM", engagement: 0 },
    { hour: "2 PM", engagement: 0 },
    { hour: "3 PM", engagement: 0 },
    { hour: "4 PM", engagement: 0 },
    { hour: "5 PM", engagement: 0 },
    { hour: "6 PM", engagement: 0 },
    { hour: "7 PM", engagement: 0 },
    { hour: "8 PM", engagement: 0 }
  ];
}
