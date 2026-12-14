import "server-only"
import pino from "pino"

/**
 * Logger estruturado (JSON). Campos sensíveis são substituídos por [oculto]
 * automaticamente, mesmo que alguém passe o objeto inteiro por engano.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: process.env.SERVICE_NAME ?? "app" },
  redact: {
    paths: [
      "password",
      "*.password",
      "token",
      "*.token",
      "accessToken",
      "*.accessToken",
      "refreshToken",
      "*.refreshToken",
      "authorization",
      "*.authorization",
      "headers.cookie",
      "*.headers.cookie",
      "cpf",
      "*.cpf",
      "cardNumber",
      "*.cardNumber",
      "secret",
      "*.secret",
    ],
    censor: "[oculto]",
  },
})
