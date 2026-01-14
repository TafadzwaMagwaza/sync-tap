import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Get the authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  const { profileId, range } = req.query;

  // Validate profileId
  if (!profileId || typeof profileId !== 'string') {
    return res.status(400).json({ error: 'Invalid profile ID' });
  }

  try {
    // Verify the user's JWT using Supabase authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Verify user owns this profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('id', profileId)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    if (profile.user_id !== user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Calculate date range
    const timeFilter = getDateRange(range as string || '7d');
    
    // Get analytics data
    const [views, taps, saves, shares, timeSeries, devices, locations] = await Promise.all([
      getViews(profileId, timeFilter),
      getTaps(profileId, timeFilter),
      getSaves(profileId, timeFilter),
      getShares(profileId, timeFilter),
      getTimeSeriesData(profileId, timeFilter),
      getDeviceData(profileId, timeFilter),
      getLocationData(profileId, timeFilter)
    ]);

    // Return aggregated data
    res.status(200).json({
      totals: {
        views: views.count || 0,
        taps: taps.count || 0,
        saves: saves.count || 0,
        shares: shares.count || 0
      },
      timeSeries,
      devices,
      locations
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Helper function to calculate date range
function getDateRange(range: string): string {
  const now = new Date();
  switch (range) {
    case '24h':
      return new Date(now.setHours(now.getHours() - 24)).toISOString();
    case '7d':
      return new Date(now.setDate(now.getDate() - 7)).toISOString();
    case '30d':
      return new Date(now.setDate(now.getDate() - 30)).toISOString();
    case '90d':
      return new Date(now.setDate(now.getDate() - 90)).toISOString();
    case '1y':
      return new Date(now.setFullYear(now.getFullYear() - 1)).toISOString();
    default:
      return new Date(now.setDate(now.getDate() - 7)).toISOString();
  }
}

// Helper functions to get data from Supabase
async function getViews(profileId: string, timeFilter: string): Promise<{ count: number }> {
  const { count, error } = await supabase
    .from('analytics_views')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching views:', error);
    return { count: 0 };
  }

  return { count: count || 0 };
}

async function getTaps(profileId: string, timeFilter: string): Promise<{ count: number }> {
  const { count, error } = await supabase
    .from('analytics_taps')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching taps:', error);
    return { count: 0 };
  }

  return { count: count || 0 };
}

async function getSaves(profileId: string, timeFilter: string): Promise<{ count: number }> {
  const { count, error } = await supabase
    .from('analytics_saves')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching saves:', error);
    return { count: 0 };
  }

  return { count: count || 0 };
}

async function getShares(profileId: string, timeFilter: string): Promise<{ count: number }> {
  const { count, error } = await supabase
    .from('analytics_shares')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching shares:', error);
    return { count: 0 };
  }

  return { count: count || 0 };
}

async function getTimeSeriesData(profileId: string, timeFilter: string): Promise<any[]> {
  // For views time series (grouped by day)
  const { data: viewsData, error: viewsError } = await supabase
    .from('analytics_views')
    .select('created_at')
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter)
    .order('created_at', { ascending: true });

  if (viewsError) {
    console.error('Error fetching time series data:', viewsError);
    return [];
  }

  // Group data by date (simplified example)
  const groupedData = viewsData?.reduce((acc, item) => {
    const date = new Date(item.created_at).toISOString().split('T')[0];
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Convert to array format
  return Object.entries(groupedData || {}).map(([date, count]) => ({
    date,
    views: count,
  }));
}

async function getDeviceData(profileId: string, timeFilter: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('analytics_views')
    .select('device_type')
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching device data:', error);
    return [];
  }

  // Count devices by type
  const deviceCounts = data?.reduce((acc, item) => {
    const deviceType = item.device_type || 'unknown';
    acc[deviceType] = (acc[deviceType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(deviceCounts || {}).map(([device, count]) => ({
    device,
    count
  }));
}

async function getLocationData(profileId: string, timeFilter: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('analytics_views')
    .select('country, city')
    .eq('profile_id', profileId)
    .gte('created_at', timeFilter);

  if (error) {
    console.error('Error fetching location data:', error);
    return [];
  }

  // Count by country
  const locationCounts = data?.reduce((acc, item) => {
    const country = item.country || 'unknown';
    acc[country] = (acc[country] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(locationCounts || {}).map(([country, count]) => ({
    country,
    count
  }));
}