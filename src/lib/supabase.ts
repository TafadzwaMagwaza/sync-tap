// lib/supabase-client.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://pxbbvvynokboloscntxh.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4YmJ2dnlub2tib2xvc2NudHhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxOTU2MTUsImV4cCI6MjA3Mzc3MTYxNX0.8RTtBnbPYnJRK6DqUqnndxqVuCO4AkkYUr4O7c3B7MQ'

export const supabase = createClient(supabaseUrl, supabaseKey)