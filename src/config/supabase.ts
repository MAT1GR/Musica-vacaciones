export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Mock configuration for development without Supabase
export const mockMode = !supabaseUrl || !supabaseAnonKey;

export const createSupabaseClient = async () => {
  if (mockMode) {
    console.warn('Running in mock mode - Supabase not configured');
    return null;
  }
  
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(supabaseUrl, supabaseAnonKey);
};