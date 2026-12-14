import { loadEnvConfig } from "@next/env"
import { defineConfig } from "drizzle-kit"

// Lê .env, .env.local etc. com as mesmas regras do Next.
loadEnvConfig(process.cwd())

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL não definida. Copie .env.example para .env.local.")

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: { url },
  schemaFilter: ["public"],
  // Os papéis (anon, authenticated, service_role) já existem no Supabase: não gerenciar.
  entities: { roles: { provider: "supabase" } },
  migrations: { table: "__drizzle_migrations", schema: "drizzle" },
  strict: true,
  verbose: true,
})
