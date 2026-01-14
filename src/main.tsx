// src/main.tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const hasEnv =
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1, gcTime: 300_000 },
    mutations: { retry: 1 },
  },
});

const Root = () => {
  if (!hasEnv) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#0b1220', color: '#e2e8f0'
      }}>
        <div style={{ maxWidth: 560, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, marginBottom: 12 }}>Configuration required</h1>
          <p style={{ opacity: 0.85, marginBottom: 8 }}>
            Supabase env vars are missing. Set these in your hosting environment:
          </p>
          <pre style={{
            background: '#0f172a', padding: 12, borderRadius: 8, textAlign: 'left',
            overflow: 'auto', border: '1px solid #1f2a44'
          }}>
            VITE_SUPABASE_URL=https://&lt;PROJECT-REF&gt;.supabase.co{'\n'}
            VITE_SUPABASE_ANON_KEY=&lt;public-anon-key&gt;
          </pre>
          <p style={{ marginTop: 12, opacity: 0.75 }}>
            After setting, redeploy (Clear cache and deploy site).
          </p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <App />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
};

const container = document.getElementById('root');
if (!container) throw new Error('Root container not found');
createRoot(container).render(<React.StrictMode><Root /></React.StrictMode>);