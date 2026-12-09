import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Server Component, Server Action, Route Handler theke Supabase call korar jonno
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321",
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) || "not-configured",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component theke cookie set korar try hole eta ignore kora
            // jay - middleware already session refresh handle kore
          }
        },
      },
    },
  );
}
