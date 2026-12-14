import { Building2, LogOut } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { getCurrentActor } from "@/lib/auth/session"

import { signOut } from "../../(auth)/login/actions"

/**
 * Shell da área logada. O proxy já redireciona visitantes sem sessão (checagem otimista);
 * cada página e caso de uso confere de novo perto dos dados. Nunca autorize só no layout.
 */
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Link href="/app" className="px-2 py-1 text-lg font-semibold">
            App
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Geral</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<Link href="/app" />}>
                    <Building2 aria-hidden />
                    <span>Organizações</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Suspense fallback={<Skeleton className="h-9 w-full" />}>
            <UserMenu />
          </Suspense>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center border-b px-4">
          <SidebarTrigger aria-label="Abrir ou fechar menu" />
        </header>
        <div className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

async function UserMenu() {
  const actor = await getCurrentActor()
  if (!actor) return null
  return (
    <div className="flex items-center justify-between gap-2 px-2">
      <span className="truncate text-sm text-muted-foreground" title={actor.email ?? undefined}>
        {actor.email ?? "Usuário"}
      </span>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Sair">
          <LogOut aria-hidden />
        </Button>
      </form>
    </div>
  )
}
