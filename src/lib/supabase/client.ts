"use client"

import { createBrowserClient } from "@supabase/ssr"

import { clientEnv } from "@/lib/env/client"

/** Cliente Supabase no navegador. Só chave publicável; nunca a service role. */
export function createSupabaseBrowserClient() {
  const env = clientEnv()
  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
}
