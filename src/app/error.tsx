"use client"

import { useEffect } from "react"

import { ErrorState } from "@/components/error-state"

/** Fronteira de erro das rotas. Não mostra detalhes internos; o digest liga ao log do servidor. */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-6 py-16">
      <ErrorState
        description={
          error.digest
            ? `Não foi possível carregar esta página. Código: ${error.digest}`
            : undefined
        }
        onRetry={reset}
      />
    </main>
  )
}
