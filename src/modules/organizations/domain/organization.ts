import { z } from "zod"

/**
 * Regras de negócio puras de organizações. Sem banco, sem framework:
 * por isso são testadas com testes unitários rápidos.
 */

export const organizationNameSchema = z
  .string()
  .trim()
  .min(2, "O nome precisa ter pelo menos 2 caracteres.")
  .max(80, "O nome pode ter no máximo 80 caracteres.")

export const createOrganizationInput = z.object({ name: organizationNameSchema })
export type CreateOrganizationInput = z.infer<typeof createOrganizationInput>

export const renameOrganizationInput = z.object({
  organizationId: z.uuid(),
  name: organizationNameSchema,
})
export type RenameOrganizationInput = z.infer<typeof renameOrganizationInput>

const SLUG_MAX = 48

/** "Barbearia São João!" -> "barbearia-sao-joao" */
export function toSlug(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "")
  return slug || "organizacao"
}

/** Variação para colisão de slug: "loja" -> "loja-2", "loja-3"... */
export function slugWithSuffix(slug: string, attempt: number): string {
  if (attempt <= 1) return slug
  const suffix = `-${attempt}`
  return `${slug.slice(0, SLUG_MAX - suffix.length)}${suffix}`
}

/**
 * Uma organização nunca pode ficar sem owner.
 * Retorna true se a remoção/rebaixamento de um membro com `role` é permitida.
 */
export function keepsAtLeastOneOwner(ownerCount: number, roleBeingRemoved: string): boolean {
  if (roleBeingRemoved !== "owner") return true
  return ownerCount > 1
}
