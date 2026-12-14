/**
 * Erros de aplicação. Casos de uso lançam estes erros; a camada de ações
 * converte em respostas seguras para o cliente (sem detalhes internos).
 */
export type ErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL"

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = "AppError"
  }
}

export class UnauthenticatedError extends AppError {
  constructor(message = "Faça login para continuar.") {
    super("UNAUTHENTICATED", message)
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Você não tem permissão para esta ação.") {
    super("FORBIDDEN", message)
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Registro não encontrado.") {
    super("NOT_FOUND", message)
  }
}

export class ValidationError extends AppError {
  constructor(message = "Dados inválidos.", fieldErrors?: Record<string, string[]>) {
    super("VALIDATION", message, fieldErrors)
  }
}

export class ConflictError extends AppError {
  constructor(message = "Este registro já existe.") {
    super("CONFLICT", message)
  }
}

/** Resultado padrão de toda Server Action: nunca lança para o cliente. */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | {
      ok: false
      error: { code: ErrorCode; message: string; fieldErrors?: Record<string, string[]> }
    }
