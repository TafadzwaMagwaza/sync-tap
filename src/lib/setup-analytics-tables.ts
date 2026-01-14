import { supabase } from './supabase';

export async function setupAnalyticsTables() {
  try {
    // Create analytics tables if they don't exist
    const { error: viewsError } = await supabase.rpc('create_analytics_tables');
    
    if (viewsError) {
      console.error('Error creating tables:', viewsError);
      return false;
    }

    console.log('Analytics tables setup successfully');
    return true;
  } catch (error) {
    console.error('Setup failed:', error);
    return false;
  }
}

// Run this function once to set up the database
// setupAnalyticsTables();