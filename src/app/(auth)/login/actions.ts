"use server"

import { redirect } from "next/navigation"
import { z } from "zod"

import { safeNextPath } from "@/lib/auth/redirect"
import { clientEnv } from "@/lib/env/client"
import { type ActionResult } from "@/lib/errors"
import { logger } from "@/lib/logger"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const credentials = z.object({
  email: z.email("Informe um e-mail válido.").max(254),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.").max(128),
  next: z.string().optional(),
})

export type Credentials = z.infer<typeof credentials>

function invalid(error: z.ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_"
    ;(fieldErrors[key] ??= []).push(issue.message)
  }
  return { ok: false, error: { code: "VALIDATION", message: "Dados inválidos.", fieldErrors } }
}

/**
 * Mensagem genérica de propósito: não revela se o e-mail existe.
 * Limite de tentativas: o Supabase Auth já aplica rate limit; ajuste em config.toml / painel.
 */
export async function signIn(raw: Credentials): Promise<ActionResult<never>> {
  const parsed = credentials.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error)

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })
  if (error) {
    logger.info({ status: error.status, code: error.code }, "Falha de login")
    return { ok: false, error: { code: "UNAUTHENTICATED", message: "E-mail ou senha incorretos." } }
  }
  redirect(safeNextPath(parsed.data.next))
}

export async function signUp(
  raw: Credentials,
): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  const parsed = credentials.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error)

  const supabase = await createSupabaseServerClient()
  const next = safeNextPath(parsed.data.next)
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${clientEnv().NEXT_PUBLIC_SITE_URL}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })
  if (error) {
    logger.info({ status: error.status, code: error.code }, "Falha de cadastro")
    return {
      ok: false,
      error: { code: "VALIDATION", message: "Não foi possível criar a conta. Confira os dados." },
    }
  }
  // Confirmação de e-mail ligada: ainda não há sessão.
  if (!data.session) return { ok: true, data: { needsConfirmation: true } }
  redirect(next)
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient()
  await supabase.auth.signOut()
  redirect("/login")
}
