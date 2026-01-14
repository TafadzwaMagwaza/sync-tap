// components/dashboard/test-connection.tsx
'use client';

import { useEffect, useState } from 'react';

// Create a simple supabase client directly in this file
const createSupabaseClient = () => {
  // Dynamically import to avoid SSR issues
  if (typeof window === 'undefined') return null;
  
  const { createClient } = require('@supabase/supabase-js');
  const supabaseUrl = 'https://pxbbvvynokboloscntxh.supabase.co';
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4YmJ2dnlub2tib2xvc2NudHhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxOTU2MTUsImV4cCI6MjA3Mzc3MTYxNX0.8RTtBnbPYnJRK6DqUqnndxqVuCO4AkkYUr4O7c3B7MQ';
  
  return createClient(supabaseUrl, supabaseKey);
};

export default function TestConnection() {
  const [status, setStatus] = useState<'testing' | 'connected' | 'error'>('testing');
  const [tableExists, setTableExists] = useState<boolean>(false);
  const [eventCount, setEventCount] = useState<number>(0);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setStatus('testing');
      const supabase = createSupabaseClient();
      if (!supabase) {
        throw new Error('Supabase client not available');
      }
      
      // Test basic connection
      const { data, error: connectionError } = await supabase
        .from('analytics_events')
        .select('count', { count: 'exact', head: true });

      if (connectionError) {
        // Table might not exist yet, but connection works
        if (connectionError.message.includes('does not exist')) {
          setStatus('connected');
          setTableExists(false);
          return;
        }
        throw connectionError;
      }

      setStatus('connected');
      setTableExists(true);
      
      // Get event count
      const { count, error: countError } = await supabase
        .from('analytics_events')
        .select('*', { count: 'exact', head: true });

      if (!countError) {
        setEventCount(count || 0);
      }

    } catch (err: any) {
      setStatus('error');
      setError(err.message);
    }
  };

  const handleSeedData = async () => {
    try {
      const supabase = createSupabaseClient();
      if (!supabase) {
        throw new Error('Supabase client not available');
      }

      const testProfileId = 'test-profile-123';
      
      // Create a simple test event
      const { error } = await supabase
        .from('analytics_events')
        .insert({
          profile_id: testProfileId,
          event_type: 'view',
          device_type: 'Desktop',
          country: 'United States',
          user_agent: 'Test Data'
        });

      if (error) {
        alert('Error seeding data: ' + error.message);
      } else {
        alert('Test data added successfully!');
        await testConnection(); // Refresh the status
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    }
  };

  const handleCreateTable = async () => {
    const sql = `CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL,
  event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('view', 'tap', 'save', 'share')),
  device_type VARCHAR(50),
  country VARCHAR(100),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX IF NOT EXISTS idx_analytics_profile_id ON analytics_events(profile_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at);`;

    // Copy to clipboard
    try {
      await navigator.clipboard.writeText(sql);
      alert('SQL copied to clipboard! Please run it in your Supabase SQL Editor.');
    } catch (err) {
      // Fallback: show alert with SQL
      alert('Please run this SQL in your Supabase SQL Editor:\n\n' + sql);
    }
  };

  return (
    <div className="p-6 border rounded-lg space-y-4 bg-card">
      <h3 className="font-medium text-lg">Supabase Connection Test</h3>
      
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${
          status === 'testing' ? 'bg-yellow-500' :
          status === 'connected' ? 'bg-green-500' : 'bg-red-500'
        }`} />
        <span className="text-sm">
          {status === 'testing' && 'Testing connection...'}
          {status === 'connected' && 'Connected to Supabase!'}
          {status === 'error' && `Connection error: ${error}`}
        </span>
      </div>

      {status === 'connected' && (
        <div className="space-y-2">
          <div className="text-sm">
            <span className="font-medium">Table exists:</span> {tableExists ? 'Yes' : 'No'}
          </div>
          {tableExists && (
            <div className="text-sm">
              <span className="font-medium">Total events:</span> {eventCount}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        <button 
          onClick={testConnection}
          className="px-3 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Test Connection
        </button>
        
        {status === 'connected' && !tableExists && (
          <button 
            onClick={handleCreateTable}
            className="px-3 py-2 text-sm bg-green-500 text-white rounded hover:bg-green-600"
          >
            Create Table
          </button>
        )}

        {tableExists && (
          <button 
            onClick={handleSeedData}
            className="px-3 py-2 text-sm bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Add Test Data
          </button>
        )}
      </div>

      {status === 'error' && (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
          <strong>Error details:</strong> {error}
        </div>
      )}
    </div>
  );
}