// pages/api/nfc/tap/[profileId].ts
import { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/integrations/supabase/client'; // Adjust path as needed

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { profileId } = req.query;

  if (!profileId || typeof profileId !== 'string') {
    return res.status(400).json({ error: 'Invalid profile ID' });
  }

  try {
    // Record the NFC tap event
    const { error } = await supabase
      .from('analytics_events')
      .insert({
        event_type: 'nfc_tap',
        profile_id: profileId,
        user_agent: req.headers['user-agent'] || '',
        metadata: {
          source: 'nfc',
          user_agent: req.headers['user-agent'],
          ip_address: getClientIP(req),
        },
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

// Helper function to get client IP address
function getClientIP(req: NextApiRequest): string {
  return (
    (req.headers['x-forwarded-for'] as string) ||
    (req.headers['x-real-ip'] as string) ||
    req.socket.remoteAddress ||
    'unknown'
  );
}