import { createClient } from "@supabase/supabase-js";

/** Publishable (client-safe) credentials for the project's Supabase instance. */
export const SUPABASE_URL =
  (import.meta.env['VITE_SUPABASE_URL'] as string | undefined) ??
  "https://oxokmbqiaucplynsomzz.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  (import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] as string | undefined) ??
  "sb_publishable_Ms0ZK_uijMFh-TC2gQ9AEg_7TZxYUMd";

const isBrowser = typeof window !== "undefined";

/**
 * Where auth callbacks should land. Uses the URL the user is actually on, so
 * Vercel/preview/production each redirect back to themselves instead of the
 * Supabase "Site URL" default (which is often http://localhost:3000).
 * Set VITE_SITE_URL to force a specific origin.
 */
export function appOrigin() {
  const configured = (import.meta.env['VITE_SITE_URL'] as string | undefined)?.replace(/\/$/, "");
  if (configured) return configured;
  return isBrowser ? window.location.origin : "";
}


export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    // Sessions must persist so chat history and protected routes survive a refresh.
    persistSession: isBrowser,
    autoRefreshToken: isBrowser,
    detectSessionInUrl: isBrowser,
    storageKey: "sv.auth",
    flowType: "pkce",
  },
});
