"use client"

import { useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { signIn, signUp } from "./actions"

type Mode = "entrar" | "cadastrar"

export function LoginForm() {
  const next = useSearchParams().get("next") ?? undefined
  const [mode, setMode] = useState<Mode>("entrar")
  const [pending, startTransition] = useTransition()
  const [errors, setErrors] = useState<Record<string, string[]>>({})

  // onSubmit em vez de <form action>: a action do React limpa o formulário ao terminar,
  // e depois de um erro o usuário teria que redigitar o e-mail.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const input = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      next,
    }
    startTransition(async () => {
      setErrors({})
      const result = mode === "entrar" ? await signIn(input) : await signUp(input)
      // Sucesso com sessão faz redirect no servidor; só chegamos aqui nos outros casos.
      if (result.ok) {
        toast.success("Conta criada. Confira seu e-mail para confirmar o cadastro.")
        return
      }
      setErrors(result.error.fieldErrors ?? {})
      toast.error(result.error.message)
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="email">E-mail</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <FieldError errors={errors.email.map((message) => ({ message }))} />}
        </Field>
        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="password">Senha</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "entrar" ? "current-password" : "new-password"}
            required
            minLength={8}
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && (
            <FieldError errors={errors.password.map((message) => ({ message }))} />
          )}
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Aguarde…" : mode === "entrar" ? "Entrar" : "Criar conta"}
        </Button>
        <Button
          type="button"
          variant="link"
          onClick={() => setMode(mode === "entrar" ? "cadastrar" : "entrar")}
        >
          {mode === "entrar" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entre"}
        </Button>
      </FieldGroup>
    </form>
  )
}
