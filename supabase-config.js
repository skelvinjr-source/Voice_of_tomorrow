// Supabase Configuration
const SUPABASE_URL = 'https://aockmuqtykuszcrlvild.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvY2ttdXF0eWt1c3pjcmx2aWxkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMjQ5MTUsImV4cCI6MjA3ODcwMDkxNX0.ks3c2z1RGnbxO12IQPGQcRqeFpzv7jd46pWGQsNkbQY';

// Initialize Supabase client (using CDN version)
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Export for use in other files
window.supabaseClient = supabase;
