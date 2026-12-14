import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

import { clientEnv } from "@/lib/env/client"

/**
 * Cliente Supabase para Server Components, Server Actions e Route Handlers.
 * Usa a chave publicável + cookies do usuário: respeita RLS como o próprio usuário.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()
  const env = clientEnv()

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options)
            }
          } catch {
            // Chamado de um Server Component: não pode gravar cookies.
            // Tudo bem: o proxy.ts renova a sessão a cada requisição.
          }
        },
      },
    },
  )
}
