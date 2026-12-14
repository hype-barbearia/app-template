import { type Metadata } from "next"
import { Suspense } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

import { LoginForm } from "./login-form"

export const metadata: Metadata = { title: "Entrar" }

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>Entrar</h1>
          </CardTitle>
          <CardDescription>Use seu e-mail e senha.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* useSearchParams exige Suspense com Cache Components. */}
          <Suspense fallback={<Skeleton className="h-48 w-full" />}>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  )
}
