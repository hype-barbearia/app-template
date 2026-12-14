import { Building2 } from "lucide-react"
import { type Metadata } from "next"
import { Suspense } from "react"

import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { requireActorOrRedirect } from "@/lib/auth/session"
import { listMyOrganizations } from "@/modules/organizations"
import { CreateOrganizationForm } from "@/modules/organizations/ui"

import { createOrganizationAction } from "./actions"

export const metadata: Metadata = { title: "Organizações" }

const ROLE_LABEL = { owner: "Dono", admin: "Admin", member: "Membro" } as const

export default function OrganizationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Organizações"
        description="Cada organização tem seus próprios dados, isolados por RLS."
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <Suspense fallback={<OrganizationListSkeleton />}>
          <OrganizationList />
        </Suspense>
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Nova organização</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CreateOrganizationForm action={createOrganizationAction} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

async function OrganizationList() {
  const actor = await requireActorOrRedirect("/app")
  const organizations = await listMyOrganizations(actor)

  if (organizations.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="Nenhuma organização ainda"
        description="Crie a primeira ao lado para começar."
      />
    )
  }

  return (
    <ul className="space-y-2" aria-label="Suas organizações">
      {organizations.map((org) => (
        <li key={org.id} className="flex items-center justify-between rounded-lg border px-4 py-3">
          <div>
            <p className="font-medium">{org.name}</p>
            <p className="text-sm text-muted-foreground">{org.slug}</p>
          </div>
          <Badge variant="secondary">{ROLE_LABEL[org.role]}</Badge>
        </li>
      ))}
    </ul>
  )
}

function OrganizationListSkeleton() {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Carregando organizações">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  )
}
