import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Clean up URL if it has double https: or other issues
  if (url && url.startsWith('https:https://')) {
    url = url.replace('https:https://', 'https://');
  }

  // If variables are missing, return a dummy client or null to prevent crash
  if (!url || !key) {
    console.warn('Supabase credentials missing or invalid in .env.local');
    return new Proxy({}, {
      get: () => () => ({ data: null, error: { message: 'Supabase configuration is missing' } })
    }) as any;
  }

  return createBrowserClient(url, key);
}
