import { createClient } from '@supabase/supabase-js';
import { projectConfig, PROJECT_REF, PROJECT_URL } from './config';

export const supabase = projectConfig.ready ? createClient(PROJECT_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { storageKey: `operacao911-${PROJECT_REF}-auth`, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;
