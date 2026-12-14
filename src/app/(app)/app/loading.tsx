import { Skeleton } from "@/components/ui/skeleton"

/** Carregamento padrão da área logada (aparece durante a navegação entre páginas). */
export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}
