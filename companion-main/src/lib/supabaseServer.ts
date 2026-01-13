import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export function supabaseServer() {
  const cookieStore = cookies();
  const accessToken = cookieStore.get("sb-access-token")?.value;
  const refreshToken = cookieStore.get("sb-refresh-token")?.value;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables");
  }

  // If we have tokens, use them directly to create an authenticated client
  if (accessToken && refreshToken) {
    console.log("[supabaseServer] Found tokens in cookies, creating authenticated client");
    
    const client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });

    // Set the session directly
    client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    } as any);

    return client;
  }

  // Fallback to SSR approach if no tokens
  console.log("[supabaseServer] No tokens found, using SSR client");
  
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: any) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch (error) {
          // Silently fail
        }
      },
      remove(name: string, options: any) {
        try {
          cookieStore.delete(name);
        } catch (error) {
          // Silently fail
        }
      },
    },
  });
}
