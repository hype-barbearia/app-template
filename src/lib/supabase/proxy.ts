import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { clientEnv } from "@/lib/env/client"

/** Rotas que exigem login. Checagem otimista: a autorização real fica nos casos de uso. */
const PROTECTED_PREFIXES = ["/app"]

/**
 * Renova a sessão do Supabase a cada requisição e redireciona visitantes
 * sem login para /login nas rotas protegidas.
 * Não faça autorização aqui (docs do Next: proxy não é camada de autorização).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const env = clientEnv()

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    },
  )

  // Não coloque código entre createServerClient e getClaims: isso pode
  // causar logouts aleatórios difíceis de depurar (orientação do @supabase/ssr).
  const { data } = await supabase.auth.getClaims()
  const isLoggedIn = Boolean(data?.claims?.sub)

  const { pathname } = request.nextUrl
  if (
    !isLoggedIn &&
    PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  ) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  return response
}
