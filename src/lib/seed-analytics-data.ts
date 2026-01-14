// lib/seed-analytics-data.ts
import { supabase } from './supabase-client';

// Define the type for analytics events
interface AnalyticsEvent {
  profile_id: string;
  event_type: string;
  device_type: string;
  country: string;
  user_agent: string;
  created_at: string;
}

export async function seedTestData(profileId: string) {
  try {
    const events: AnalyticsEvent[] = [];
    const now = new Date();
    const countries = ['United States', 'United Kingdom', 'Canada', 'Germany', 'Australia', 'France', 'Japan'];
    const devices = ['iOS', 'Android', 'Desktop', 'Mobile'];
    
    // Create events for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Create realistic event distribution (more events on weekdays)
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const baseEvents = isWeekend ? 8 : 15;
      const eventsPerDay = Math.floor(Math.random() * 10) + baseEvents;
      
      for (let j = 0; j < eventsPerDay; j++) {
        const eventDate = new Date(date);
        // Distribute events throughout the day (more during business hours)
        const hour = Math.floor(Math.random() * 12) + 8; // 8 AM to 8 PM
        eventDate.setHours(hour);
        eventDate.setMinutes(Math.floor(Math.random() * 60));
        
        const eventTypes = ['view', 'view', 'view', 'tap', 'save', 'share']; // More views
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        
        const deviceType = devices[Math.floor(Math.random() * devices.length)];
        const country = countries[Math.floor(Math.random() * countries.length)];
        
        events.push({
          profile_id: profileId,
          event_type: eventType,
          device_type: deviceType,
          country: country,
          user_agent: 'Mozilla/5.0 (Test Data)',
          created_at: eventDate.toISOString()
        });
      }
    }
    
    console.log(`Inserting ${events.length} test events...`);
    
    // Insert in batches to avoid timeout
    const batchSize = 50;
    for (let i = 0; i < events.length; i += batchSize) {
      const batch = events.slice(i, i + batchSize);
      const { error } = await supabase
        .from('analytics_events')
        .insert(batch as any); // Use type assertion as a workaround
      
      if (error) {
        console.error('Error inserting batch:', error);
        return false;
      }
    }
    
    console.log('Successfully inserted test data!');
    return true;
  } catch (error) {
    console.error('Error seeding data:', error);
    return false;
  }
}