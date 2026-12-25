import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim() || undefined;

const isValidSupabaseUrl = (value: string | undefined): value is string => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(url.hostname))
    );
  } catch {
    return false;
  }
};

const isValidSupabaseKey = (value: string | undefined): value is string =>
  Boolean(
    value &&
      (/^sb_publishable_[A-Za-z0-9_-]{8,}$/.test(value) ||
        /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)),
  );

export const isSupabaseConfigured = Boolean(
  isValidSupabaseUrl(supabaseUrl) && isValidSupabaseKey(supabaseKey),
);

/** Path the email confirmation and OAuth providers send the visitor back to. */
export const AUTH_CALLBACK_PATH = '/auth';
/** Path used for the "set a new password" screen. */
export const RESET_PASSWORD_PATH = '/reset-password';

/**
 * Builds an absolute redirect URL for Supabase Auth.
 * Supabase only accepts redirects that are listed in
 * Authentication -> URL Configuration -> Redirect URLs.
 */
export const getAuthRedirectUrl = (path: string = AUTH_CALLBACK_PATH): string => {
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path.startsWith('/') ? path : `/${path}`}`;
};

/**
 * Removes the `#access_token=...` / `?code=...` tail Supabase adds after a redirect.
 * Only call this after Supabase has established or checked the session so PKCE code exchange isn't interrupted.
 */
export const cleanAuthUrl = (): void => {
  if (typeof window === 'undefined') return;
  const { pathname, search, hash } = window.location;
  const hasAuthPayload =
    /(?:^|[#&?])(access_token|refresh_token|error_description|type=recovery|code)=/.test(
      `${search}${hash}`,
    );
  if (!hasAuthPayload) return;
  window.history.replaceState(null, '', pathname);
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'buggyride-auth',
        flowType: 'pkce',
      },
    })
  : null;