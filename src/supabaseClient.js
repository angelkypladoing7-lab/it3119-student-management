
import { createClient } from '@supabase/supabase-js';

// Supabase project credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Check if credentials are available
if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'Missing Supabase URL or publishable key. Check your .env.local file.'
    );
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);
