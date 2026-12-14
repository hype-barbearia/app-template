/**
 * RBAC: papéis por organização e o que cada um pode fazer.
 * Este é o ÚNICO lugar onde permissões são definidas. Casos de uso perguntam
 * "can(role, permissão)" em vez de comparar papéis espalhados pelo código.
 * O RLS no banco repete a regra como rede de segurança.
 */
export const ROLES = ["owner", "admin", "member"] as const
export type Role = (typeof ROLES)[number]

export const PERMISSIONS = {
  "organization:read": ["owner", "admin", "member"],
  "organization:update": ["owner", "admin"],
  "organization:delete": ["owner"],
  "members:read": ["owner", "admin", "member"],
  "members:manage": ["owner", "admin"],
  "audit:read": ["owner", "admin"],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false
  return (PERMISSIONS[permission] as readonly Role[]).includes(role)
}
