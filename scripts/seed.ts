/**
 * Seed de DESENVOLVIMENTO. Cria um usuário de demonstração e uma organização.
 * Recusa rodar contra qualquer banco que não seja local.
 *
 *   npx supabase start && npm run db:migrate && npm run db:seed
 */
import { loadEnvConfig } from "@next/env"
import { createClient } from "@supabase/supabase-js"

loadEnvConfig(process.cwd())

const LOCAL = /^(https?:\/\/)?(127\.0\.0\.1|localhost)(:\d+)?/
const dbUrl = process.env.DATABASE_URL ?? ""
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""

if (!/@(127\.0\.0\.1|localhost):/.test(dbUrl) || !LOCAL.test(supabaseUrl)) {
  console.error("Seed recusado: DATABASE_URL e NEXT_PUBLIC_SUPABASE_URL precisam ser locais.")
  process.exit(1)
}
if (!serviceKey) {
  console.error("Defina SUPABASE_SERVICE_ROLE_KEY no .env.local (veja `npx supabase status`).")
  process.exit(1)
}

const DEMO = { email: "demo@exemplo.local", password: "demo-senha-123" }

async function main() {
  // Admin API: só aqui, no servidor/script, com a chave de serviço.
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
  const { data: list } = await admin.auth.admin.listUsers()
  let user = list?.users.find((u) => u.email === DEMO.email)
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({ ...DEMO, email_confirm: true })
    if (error) throw error
    user = data.user
  }

  const { closeDb } = await import("@/lib/db")
  const { createOrganization, listMyOrganizations } = await import("@/modules/organizations")
  const actor = { userId: user.id, email: user.email }
  if ((await listMyOrganizations(actor)).length === 0) {
    await createOrganization(actor, { name: "Organização Demo" })
  }
  await closeDb()
  console.info(`Seed ok. Login: ${DEMO.email} / ${DEMO.password}`)
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})
