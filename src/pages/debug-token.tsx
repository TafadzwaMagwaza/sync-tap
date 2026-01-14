// src/pages/debug-token.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function DebugToken() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
    };
    getSession();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Session Debug - Copy Your Token</h2>
      {session ? (
        <>
          <p><strong>User ID:</strong> {session.user.id}</p>
          <p><strong>Full Token:</strong> {session.access_token}</p>
          <p><strong>Short Token:</strong> {session.access_token.substring(0, 25)}...</p>
          <button onClick={() => navigator.clipboard.writeText(session.access_token)}>
            Copy Token to Clipboard
          </button>
        </>
      ) : (
        <p>No active session. Please log in first.</p>
      )}
    </div>
  );
}