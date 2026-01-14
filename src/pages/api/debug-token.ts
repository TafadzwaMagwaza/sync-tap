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
    return res.status(401).json({ 
      error: 'Unauthorized - No Bearer token',
      receivedHeader: authHeader || 'None'
    });
  }

  const token = authHeader.substring(7);
  
  try {
    // Verify the user's JWT
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return res.status(401).json({ 
        error: 'Invalid token',
        supabaseError: authError?.message 
      });
    }

    // Return token info
    res.status(200).json({
      tokenValid: true,
      user: {
        id: user.id,
        email: user.email,
      },
      tokenPreview: token.substring(0, 20) + '...',
      tokenLength: token.length,
      message: 'Token is valid!'
    });
  } catch (error) {
    console.error('Debug token error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}