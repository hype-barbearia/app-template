import { existsSync } from "node:fs"

// O @next/env ignora .env.local quando NODE_ENV=test, então carregamos à mão.
// Variáveis já definidas (ex.: no CI) têm prioridade: loadEnvFile não sobrescreve.
if (existsSync(".env.local")) process.loadEnvFile(".env.local")
