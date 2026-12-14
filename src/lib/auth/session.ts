import "server-only"
import { redirect } from "next/navigation"
import { cache } from "react"

import { type Actor } from "@/lib/db"
import { UnauthenticatedError } from "@/lib/errors"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Data Access Layer da sessão. ÚNICO lugar que transforma cookies em um Actor.
 * getClaims() valida o JWT (assinatura e expiração); nunca use getSession() para
 * decidir identidade no servidor.
 *
 * Com cacheComponents, quem chama isto precisa estar dentro de um <Suspense>.
 */
export const getCurrentActor = cache(async (): Promise<Actor | null> => {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims?.sub) return null
  const email = typeof data.claims.email === "string" ? data.claims.email : null
  return { userId: data.claims.sub, email }
})

/** Para páginas: manda para o login se não houver sessão. */
export async function requireActorOrRedirect(next?: string): Promise<Actor> {
  const actor = await getCurrentActor()
  if (!actor) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login")
  return actor
}

/** Para Server Actions e casos de uso: lança erro tipado se não houver sessão. */
export async function requireActor(): Promise<Actor> {
  const actor = await getCurrentActor()
  if (!actor) throw new UnauthenticatedError()
  return actor
}
