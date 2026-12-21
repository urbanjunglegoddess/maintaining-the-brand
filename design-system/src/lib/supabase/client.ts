import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Supabase is optional at runtime. With no credentials the app falls back to
 * browser-local storage so it is usable immediately after `npm run dev`, and
 * gains accounts and sharing the moment `.env.local` is filled in.
 */
export const isSupabaseConfigured = Boolean(url && anonKey && (
  !process.env.NEXT_PUBLIC_DESIGN_HOME || process.env.NEXT_PUBLIC_DESIGN_CLOUD === "true"
));

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cached) {
    cached = createBrowserClient(url as string, anonKey as string);
  }
  return cached;
}
