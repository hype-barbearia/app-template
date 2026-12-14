import "server-only"
import { type z } from "zod"

import { requireActor } from "@/lib/auth/session"
import { type Actor } from "@/lib/db"
import { AppError, type ActionResult } from "@/lib/errors"
import { logger } from "@/lib/logger"

type Handler<S extends z.ZodType, T> = (input: z.infer<S>, actor: Actor) => Promise<T>

/**
 * Envolve uma Server Action com o padrão do Engineering OS:
 * 1. valida a entrada com zod (Server Actions são endpoints públicos);
 * 2. exige sessão válida (autenticação);
 * 3. o handler chama o caso de uso, que faz a AUTORIZAÇÃO;
 * 4. erros conhecidos viram respostas seguras; erros inesperados são logados
 *    e o cliente recebe só uma mensagem genérica.
 *
 * Uso: export const createThing = authedAction(schema, (input, actor) => useCase(actor, input))
 */
export function authedAction<S extends z.ZodType, T>(schema: S, handler: Handler<S, T>) {
  return async (rawInput: unknown): Promise<ActionResult<T>> => {
    const parsed = schema.safeParse(rawInput)
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "_"
        ;(fieldErrors[key] ??= []).push(issue.message)
      }
      return { ok: false, error: { code: "VALIDATION", message: "Dados inválidos.", fieldErrors } }
    }

    try {
      const actor = await requireActor()
      const data = await handler(parsed.data, actor)
      return { ok: true, data }
    } catch (err) {
      if (err instanceof AppError) {
        return {
          ok: false,
          error: { code: err.code, message: err.message, fieldErrors: err.fieldErrors },
        }
      }
      // Erros de redirect/notFound do Next precisam continuar subindo.
      if (isNextControlFlow(err)) throw err
      logger.error({ err }, "Erro inesperado em Server Action")
      return {
        ok: false,
        error: { code: "INTERNAL", message: "Algo deu errado. Tente novamente em instantes." },
      }
    }
  }
}

function isNextControlFlow(err: unknown): boolean {
  const digest = (err as { digest?: unknown } | null)?.digest
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_REDIRECT") || digest.startsWith("NEXT_HTTP_ERROR_FALLBACK"))
  )
}
