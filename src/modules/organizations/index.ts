// API pública do módulo (lado do servidor). O resto do app importa só daqui.
// Componentes de UI ficam em "@/modules/organizations/ui" (pode ir para o navegador).
export {
  createOrganization,
  listMyOrganizations,
  renameOrganization,
} from "./application/organizations"
export {
  createOrganizationInput,
  renameOrganizationInput,
  type CreateOrganizationInput,
  type RenameOrganizationInput,
} from "./domain/organization"
