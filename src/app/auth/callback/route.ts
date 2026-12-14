import { NextResponse, type NextRequest } from "next/server"

import { safeNextPath } from "@/lib/auth/redirect"
import { logger } from "@/lib/logger"
import { createSupabaseServerClient } from "@/lib/supabase/server"

/**
 * Retorno de links de e-mail (confirmação de cadastro, magic link, OAuth) no fluxo PKCE.
 * Troca o ?code= por uma sessão e segue para ?next= (validado contra open redirect).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get("code")
  const next = safeNextPath(searchParams.get("next"))

  if (code) {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL(next, origin))
    logger.warn({ code: error.code }, "Falha ao trocar código de autenticação")
  }

  return NextResponse.redirect(new URL("/login?erro=link-invalido", origin))
}
