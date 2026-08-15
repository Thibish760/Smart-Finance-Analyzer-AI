import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wjmzujdbjbzrfsxtlujw.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_LMsmnL-4NHt891FdQXulnA_qNhlbqgP';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
