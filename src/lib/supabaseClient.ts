import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Faltan las credenciales de Supabase (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY).'
    );
  }

  let normalizedUrl = supabaseUrl.trim();
  try {
    normalizedUrl = new URL(normalizedUrl).origin;
  } catch {
    normalizedUrl = normalizedUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  }

  cachedClient = createClient(normalizedUrl, supabaseAnonKey.trim(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}
