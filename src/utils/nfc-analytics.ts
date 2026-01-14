// utils/nfc-analytics.ts
import { supabase } from '@/integrations/supabase/client';

export const recordNFCTap = async (profileId: string, metadata?: any) => {
  try {
    const { data, error } = await supabase
      .from('analytics_events')
      .insert([
        {
          event_type: 'nfc_tap',
          profile_id: profileId,
          metadata: metadata || {},
          created_at: new Date().toISOString(),
        }
      ])
      .select();

    if (error) {
      console.error('Error recording NFC tap:', error);
      return { success: false, error };
    }

    console.log('NFC tap recorded successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Exception recording NFC tap:', error);
    return { success: false, error };
  }
};  