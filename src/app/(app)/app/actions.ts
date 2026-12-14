"use server"

import { revalidatePath } from "next/cache"

import { authedAction } from "@/lib/actions"
import {
  createOrganization,
  createOrganizationInput,
  renameOrganization,
  renameOrganizationInput,
} from "@/modules/organizations"

/**
 * Server Actions são endpoints públicos: authedAction valida a entrada e exige sessão;
 * o caso de uso faz a autorização. Nada de regra de negócio aqui.
 */
export const createOrganizationAction = authedAction(
  createOrganizationInput,
  async (input, actor) => {
    const org = await createOrganization(actor, input)
    revalidatePath("/app")
    return { id: org.id, slug: org.slug }
  },
)

export const renameOrganizationAction = authedAction(
  renameOrganizationInput,
  async (input, actor) => {
    await renameOrganization(actor, input)
    revalidatePath("/app")
  },
)
