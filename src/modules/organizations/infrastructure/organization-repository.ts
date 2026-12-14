import "server-only"
import { and, eq } from "drizzle-orm"

import { type Transaction } from "@/lib/db"
import { auditLogs, memberships, organizations, type MemberRole } from "@/lib/db/schema"

/**
 * Persistência de organizações. Recebe sempre uma transação aberta por withUser,
 * então TODAS as consultas aqui passam pelo RLS do usuário.
 */

export async function insertOrganization(
  tx: Transaction,
  data: { id: string; name: string; slug: string; createdBy: string },
): Promise<void> {
  // Sem RETURNING: o criador ainda não é membro e não poderia ler a linha.
  await tx.insert(organizations).values(data)
}

export async function insertMembership(
  tx: Transaction,
  data: { organizationId: string; userId: string; role: MemberRole },
): Promise<void> {
  await tx.insert(memberships).values(data)
}

export async function listOrganizationsForUser(tx: Transaction, userId: string) {
  return tx
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(organizations, eq(organizations.id, memberships.organizationId))
    .where(eq(memberships.userId, userId))
    .orderBy(organizations.name)
}

export async function findRole(
  tx: Transaction,
  organizationId: string,
  userId: string,
): Promise<MemberRole | null> {
  const [row] = await tx
    .select({ role: memberships.role })
    .from(memberships)
    .where(and(eq(memberships.organizationId, organizationId), eq(memberships.userId, userId)))
    .limit(1)
  return row?.role ?? null
}

export async function updateOrganizationName(
  tx: Transaction,
  organizationId: string,
  name: string,
): Promise<number> {
  const rows = await tx
    .update(organizations)
    .set({ name })
    .where(eq(organizations.id, organizationId))
    .returning({ id: organizations.id })
  return rows.length
}

export async function recordAudit(
  tx: Transaction,
  entry: {
    organizationId: string | null
    actorId: string
    action: string
    entity: string
    entityId?: string
    metadata?: Record<string, unknown>
  },
): Promise<void> {
  await tx.insert(auditLogs).values(entry)
}
