import "server-only"

import { can } from "@/lib/auth/permissions"
import { withUser, type Actor } from "@/lib/db"
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors"

import {
  createOrganizationInput,
  renameOrganizationInput,
  slugWithSuffix,
  toSlug,
  type CreateOrganizationInput,
  type RenameOrganizationInput,
} from "../domain/organization"
import {
  findRole,
  insertMembership,
  insertOrganization,
  listOrganizationsForUser,
  recordAudit,
  updateOrganizationName,
} from "../infrastructure/organization-repository"

/**
 * Casos de uso de organizações (camada de aplicação).
 * Padrão de todo caso de uso:
 *   1. valida a entrada (mesmo que a action já tenha validado: defesa em profundidade);
 *   2. checa autorização com can() — autenticação sozinha NÃO basta;
 *   3. faz o trabalho numa transação withUser (RLS ativo);
 *   4. registra auditoria das operações críticas na mesma transação.
 */

const MAX_SLUG_ATTEMPTS = 5

export async function createOrganization(actor: Actor, raw: CreateOrganizationInput) {
  const { name } = createOrganizationInput.parse(raw)
  const baseSlug = toSlug(name)

  for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = slugWithSuffix(baseSlug, attempt)
    const id = crypto.randomUUID()
    try {
      await withUser(actor, async (tx) => {
        await insertOrganization(tx, { id, name, slug, createdBy: actor.userId })
        await insertMembership(tx, { organizationId: id, userId: actor.userId, role: "owner" })
        await recordAudit(tx, {
          organizationId: id,
          actorId: actor.userId,
          action: "organization.created",
          entity: "organization",
          entityId: id,
          metadata: { name, slug },
        })
      })
      return { id, name, slug }
    } catch (err) {
      if (isUniqueViolation(err, "organizations_slug_key")) continue
      throw err
    }
  }
  throw new ConflictError("Não foi possível gerar um endereço único para esta organização.")
}

export async function listMyOrganizations(actor: Actor) {
  return withUser(actor, (tx) => listOrganizationsForUser(tx, actor.userId))
}

export async function renameOrganization(actor: Actor, raw: RenameOrganizationInput) {
  const { organizationId, name } = renameOrganizationInput.parse(raw)

  return withUser(actor, async (tx) => {
    const role = await findRole(tx, organizationId, actor.userId)
    // Não revela se a organização existe para quem não é membro.
    if (!role) throw new NotFoundError("Organização não encontrada.")
    if (!can(role, "organization:update")) throw new ForbiddenError()

    const updated = await updateOrganizationName(tx, organizationId, name)
    if (updated === 0) throw new NotFoundError("Organização não encontrada.")

    await recordAudit(tx, {
      organizationId,
      actorId: actor.userId,
      action: "organization.renamed",
      entity: "organization",
      entityId: organizationId,
      metadata: { name },
    })
    return { id: organizationId, name }
  })
}

function isUniqueViolation(err: unknown, constraint: string): boolean {
  // O driver postgres.js expõe code/constraint_name; o Drizzle pode embrulhar em .cause.
  const candidates = [err, (err as { cause?: unknown } | null)?.cause]
  return candidates.some((e) => {
    const pg = e as { code?: string; constraint_name?: string } | null
    return pg?.code === "23505" && pg.constraint_name === constraint
  })
}
