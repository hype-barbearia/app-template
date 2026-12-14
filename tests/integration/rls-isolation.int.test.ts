/**
 * Teste de isolamento multi-tenant (obrigatório no Engineering OS).
 * Roda contra um Postgres real com as migrations aplicadas (Supabase local ou CI).
 *
 *   npx supabase start && npm run db:migrate && npm run test:integration
 *
 * Prova que autenticação NÃO basta: um usuário logado não enxerga nem altera
 * dados de uma organização da qual não é membro.
 */
import { loadEnvConfig } from "@next/env"
import { inArray, sql } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

loadEnvConfig(process.cwd())

const { closeDb, systemDb, withUser } = await import("@/lib/db")
const { auditLogs, memberships, organizations } = await import("@/lib/db/schema")
const { createOrganization, listMyOrganizations, renameOrganization } =
  await import("@/modules/organizations")

const url = process.env.DATABASE_URL ?? ""
if (!/@(127\.0\.0\.1|localhost|db|postgres)[:/]/.test(url)) {
  throw new Error("Testes de integração só rodam contra banco local. DATABASE_URL não é local.")
}

const alice = { userId: crypto.randomUUID(), email: `alice-${Date.now()}@teste.local` }
const bob = { userId: crypto.randomUUID(), email: `bob-${Date.now()}@teste.local` }
let aliceOrgId = ""

// systemDb: preparação e limpeza do teste (justificado: cria usuários em auth.users).
beforeAll(async () => {
  for (const u of [alice, bob]) {
    await systemDb().execute(
      sql`insert into auth.users (id, email) values (${u.userId}, ${u.email})`,
    )
  }
  const org = await createOrganization(alice, { name: "Empresa da Alice" })
  aliceOrgId = org.id
})

afterAll(async () => {
  const ids = [alice.userId, bob.userId]
  await systemDb().delete(auditLogs).where(inArray(auditLogs.actorId, ids))
  await systemDb().delete(organizations).where(inArray(organizations.createdBy, ids))
  for (const id of ids) await systemDb().execute(sql`delete from auth.users where id = ${id}`)
  await closeDb()
})

describe("isolamento entre organizações (RLS)", () => {
  it("a dona vê a própria organização como owner", async () => {
    const orgs = await listMyOrganizations(alice)
    expect(orgs).toEqual([expect.objectContaining({ id: aliceOrgId, role: "owner" })])
  })

  it("outro usuário autenticado não vê a organização", async () => {
    expect(await listMyOrganizations(bob)).toEqual([])
    const visible = await withUser(bob, (tx) => tx.select().from(organizations))
    expect(visible.find((o) => o.id === aliceOrgId)).toBeUndefined()
  })

  it("outro usuário não consegue renomear (e não descobre que ela existe)", async () => {
    await expect(
      renameOrganization(bob, { organizationId: aliceOrgId, name: "Invadida" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" })
  })

  it("UPDATE direto, contornando o caso de uso, não afeta nenhuma linha", async () => {
    const rows = await withUser(bob, (tx) =>
      tx
        .update(organizations)
        .set({ name: "Invadida" })
        .where(sql`${organizations.id} = ${aliceOrgId}`)
        .returning({ id: organizations.id }),
    )
    expect(rows).toHaveLength(0)
  })

  it("não consegue se colocar como membro de organização alheia", async () => {
    await expect(
      withUser(bob, (tx) =>
        tx
          .insert(memberships)
          .values({ organizationId: aliceOrgId, userId: bob.userId, role: "owner" }),
      ),
    ).rejects.toThrow()
  })

  it("membro comum não pode renomear: autorização por papel", async () => {
    // systemDb: simula um convite já aceito (fluxo de convite fica fora do template).
    await systemDb()
      .insert(memberships)
      .values({ organizationId: aliceOrgId, userId: bob.userId, role: "member" })

    await expect(
      renameOrganization(bob, { organizationId: aliceOrgId, name: "Sem permissão" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" })

    await systemDb().execute(
      sql`delete from ${memberships} where user_id = ${bob.userId} and organization_id = ${aliceOrgId}`,
    )
  })

  it("log de auditoria é só de inserção: nem a dona apaga", async () => {
    const deleted = await withUser(alice, (tx) =>
      tx
        .delete(auditLogs)
        .where(sql`${auditLogs.organizationId} = ${aliceOrgId}`)
        .returning({ id: auditLogs.id }),
    )
    expect(deleted).toHaveLength(0)
  })
})
