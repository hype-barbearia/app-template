import Link from "next/link"

import { Button } from "@/components/ui/button"

/** Página pública. Substitua pelo conteúdo do produto. */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">Seu novo app</h1>
      <p className="text-lg text-muted-foreground">
        Base com autenticação, organizações multi-tenant, RLS e testes. Substitua esta página pelo
        conteúdo do produto.
      </p>
      <div className="flex gap-3">
        <Button render={<Link href="/app" />}>Entrar no app</Button>
        <Button variant="outline" render={<Link href="/login" />}>
          Fazer login
        </Button>
      </div>
    </main>
  )
}
