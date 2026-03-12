import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jctzcsclxhsjnwzbsswx.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpjdHpjc2NseGhzam53emJzc3d4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MDQzMTksImV4cCI6MjA4ODM4MDMxOX0.l4_1ESAvWpocfF4uO_-BpxyOPaKNJirG-e4jJR5SJbk';

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase URL or Anon Key is missing. Sync will not work.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
