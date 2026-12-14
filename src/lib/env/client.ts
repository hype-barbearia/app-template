import { z } from "zod"

/**
 * Variáveis públicas (vão para o navegador). Só o que começa com NEXT_PUBLIC_.
 * Cada variável é lida por nome literal para o Next conseguir embuti-la no build.
 * Nunca coloque segredos aqui.
 */
const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
})

export type ClientEnv = z.infer<typeof clientSchema>

let cached: ClientEnv | undefined

export function clientEnv(): ClientEnv {
  if (cached) return cached
  const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  })
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ")
    throw new Error(`Variáveis públicas inválidas ou ausentes: ${missing}. Veja .env.example.`)
  }
  cached = parsed.data
  return cached
}
