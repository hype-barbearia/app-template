import { sql } from "drizzle-orm"
import {
  index,
  jsonb,
  pgEnum,
  pgPolicy,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { authenticatedRole, authUid, authUsers } from "drizzle-orm/supabase"

/**
 * Base multi-tenant do Engineering OS.
 *
 * - Toda tabela de negócio tem organization_id NOT NULL + RLS.
 * - As políticas usam funções do schema "private" (security definer), definidas na
 *   migration 0000_rls_helpers.sql, para evitar recursão de RLS entre tabelas.
 * - IDs de organização são gerados pela aplicação (crypto.randomUUID), porque
 *   o criador ainda não é membro no momento do INSERT e não poderia usar RETURNING.
 */

export const memberRole = pgEnum("member_role", ["owner", "admin", "member"])

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

const isMember = (orgId: unknown) => sql`private.is_org_member(${orgId})`
const hasRole = (orgId: unknown, roles: string) =>
  sql`private.has_org_role(${orgId}, ${sql.raw(roles)})`

export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => authUsers.id, { onDelete: "restrict" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("organizations_slug_key").on(t.slug),
    index("organizations_created_by_idx").on(t.createdBy),
    pgPolicy("organizations_select_members", {
      for: "select",
      to: authenticatedRole,
      using: isMember(t.id),
    }),
    pgPolicy("organizations_insert_self", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.createdBy} = ${authUid}`,
    }),
    pgPolicy("organizations_update_admins", {
      for: "update",
      to: authenticatedRole,
      using: hasRole(t.id, "array['owner','admin']::text[]"),
      withCheck: hasRole(t.id, "array['owner','admin']::text[]"),
    }),
    pgPolicy("organizations_delete_owner", {
      for: "delete",
      to: authenticatedRole,
      using: hasRole(t.id, "array['owner']::text[]"),
    }),
  ],
).enableRLS()

export const memberships = pgTable(
  "memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("member"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("memberships_org_user_key").on(t.organizationId, t.userId),
    index("memberships_user_id_idx").on(t.userId),
    pgPolicy("memberships_select_same_org", {
      for: "select",
      to: authenticatedRole,
      using: isMember(t.organizationId),
    }),
    // Admins adicionam membros; o criador da organização se torna o primeiro owner.
    pgPolicy("memberships_insert", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${hasRole(t.organizationId, "array['owner','admin']::text[]")}
        or (${t.userId} = ${authUid} and ${t.role} = 'owner' and private.can_bootstrap_org(${t.organizationId}))`,
    }),
    pgPolicy("memberships_update_admins", {
      for: "update",
      to: authenticatedRole,
      using: hasRole(t.organizationId, "array['owner','admin']::text[]"),
      withCheck: hasRole(t.organizationId, "array['owner','admin']::text[]"),
    }),
    pgPolicy("memberships_delete_admins", {
      for: "delete",
      to: authenticatedRole,
      using: hasRole(t.organizationId, "array['owner','admin']::text[]"),
    }),
  ],
).enableRLS()

/**
 * Auditoria de operações críticas. Somente inserção (append-only):
 * não há política de UPDATE nem DELETE, então ninguém altera o histórico.
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    actorId: uuid("actor_id").notNull(),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_org_created_idx").on(t.organizationId, t.createdAt),
    pgPolicy("audit_logs_select_admins", {
      for: "select",
      to: authenticatedRole,
      using: hasRole(t.organizationId, "array['owner','admin']::text[]"),
    }),
    pgPolicy("audit_logs_insert_self", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.actorId} = ${authUid} and (${t.organizationId} is null or ${isMember(t.organizationId)})`,
    }),
  ],
).enableRLS()

export type Organization = typeof organizations.$inferSelect
export type Membership = typeof memberships.$inferSelect
export type MemberRole = (typeof memberRole.enumValues)[number]
