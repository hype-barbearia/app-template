"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { type ActionResult } from "@/lib/errors"

import { createOrganizationInput, type CreateOrganizationInput } from "../domain/organization"

type Props = {
  /** Server Action injetada pela página (a UI não conhece a camada de apresentação). */
  action: (input: CreateOrganizationInput) => Promise<ActionResult<{ id: string; slug: string }>>
}

/**
 * Padrão de formulário do Engineering OS: react-hook-form + zod no cliente
 * (feedback rápido) e a mesma validação de novo no servidor (segurança).
 */
export function CreateOrganizationForm({ action }: Props) {
  const [pending, startTransition] = useTransition()
  const form = useForm<CreateOrganizationInput>({
    resolver: zodResolver(createOrganizationInput),
    defaultValues: { name: "" },
  })

  function onSubmit(values: CreateOrganizationInput) {
    startTransition(async () => {
      const result = await action(values)
      if (result.ok) {
        toast.success("Organização criada.")
        form.reset()
        return
      }
      for (const [field, messages] of Object.entries(result.error.fieldErrors ?? {})) {
        if (field === "name") form.setError("name", { message: messages[0] })
      }
      toast.error(result.error.message)
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="organization-name">Nome da organização</FieldLabel>
              <Input
                {...field}
                id="organization-name"
                placeholder="Ex.: Minha Empresa"
                autoComplete="organization"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Criando…" : "Criar organização"}
        </Button>
      </FieldGroup>
    </form>
  )
}
