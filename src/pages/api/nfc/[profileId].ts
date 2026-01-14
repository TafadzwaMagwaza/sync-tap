// pages/api/nfc/tap/[profileId].ts
import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Function to get location from IP on server side
const getServerLocationData = async (ip: string): Promise<{ country: string; city?: string; region?: string }> => {
  try {
    const response = await fetch(`http://ip-api.com/json/${ip}`);
    const data = await response.json();
    
    if (data.status === 'success') {
      return {
        country: data.country || 'Unknown',
        city: data.city,
        region: data.regionName,
      };
    }
    return { country: 'Unknown' };
  } catch (error) {
    console.error('Error getting location:', error);
    return { country: 'Unknown' };
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { profileId } = req.query;

  if (!profileId || typeof profileId !== 'string') {
    return res.status(400).json({ error: 'Invalid profile ID' });
  }

  try {
    // Get client IP and location
    const clientIP = getClientIP(req);
    const locationData = await getServerLocationData(clientIP);

    // Record the NFC tap event with location
    const { error } = await supabase
      .from('analytics_events')
      .insert({
        event_type: 'nfc_tap',
        profile_id: profileId,
        user_agent: req.headers['user-agent'] || '',
        metadata: {
          source: 'nfc',
          user_agent: req.headers['user-agent'],
          ip_address: clientIP,
          location: locationData,
        },
        country: locationData.country,
        city: locationData.city,
        region: locationData.region,
        created_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error recording NFC tap:', error);
      // Still redirect even if analytics fails
    }

    // Redirect to the profile page
    res.redirect(302, `/profile/${profileId}`);
  } catch (error) {
    console.error('NFC tap error:', error);
    // Still redirect even if there's an error
    res.redirect(302, `/profile/${profileId}`);
  }
}

function getClientIP(req: NextApiRequest): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    (req.headers['x-real-ip'] as string) ||
    req.socket.remoteAddress ||
    'unknown'
  );
}