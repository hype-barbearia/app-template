/**
 * Valida o parâmetro ?next= para evitar open redirect.
 * Só aceita caminhos internos ("/algo"); nada de "//host", "/\host" ou URLs absolutas.
 */
export function safeNextPath(next: unknown, fallback = "/app"): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 512) return fallback
  if (!next.startsWith("/")) return fallback
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback
  // Caracteres de controle (incl. tab/quebra de linha) podem enganar parsers de URL.
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback
  return next
}
