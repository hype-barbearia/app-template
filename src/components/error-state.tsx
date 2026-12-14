"use client"

import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = {
  title?: string
  description?: string
  onRetry?: () => void
}

/** Estado de erro padrão. Nunca mostre stack trace ou mensagem interna ao usuário. */
export function ErrorState({
  title = "Algo deu errado",
  description = "Não foi possível carregar esta parte da página. Tente novamente.",
  onRetry,
}: Props) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 p-10 text-center"
    >
      <TriangleAlert className="size-8 text-destructive" aria-hidden />
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
