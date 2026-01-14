// lib/supabase-client.ts
import { createClient } from '@supabase/supabase-js'

// Use environment variables for security
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pxbbvvynokboloscntxh.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4YmJ2dnlub2tib2xvc2NudHhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxOTU2MTUsImV4cCI6MjA3Mzc3MTYxNX0.8RTtBnbPYnJRK6DqUqnndxqVuCO4AkkYUr4O7c3B7MQ'

// Singleton instance
class SupabaseClient {
  private static instance: ReturnType<typeof createClient> | null = null

  static getInstance() {
    if (!this.instance) {
      this.instance = createClient(supabaseUrl, supabaseKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          storageKey: 'supabase.auth.token' // Consistent storage key
        }
      })
    }
    return this.instance
  }
}

// Export the singleton instance
export const supabase = SupabaseClient.getInstance()