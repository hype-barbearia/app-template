# ADR-0001: stack herdada do app-template

- **Data:** 2026-12-14
- **Status:** aceita

## Contexto

Projeto criado a partir do `app-template` do Engineering OS.

## Decisão

Next.js 16 (App Router, Cache Components), TypeScript estrito, Supabase (Postgres, Auth),
Drizzle ORM com RLS aplicado via `withUser()`, Tailwind + shadcn/ui, Vitest, Playwright,
GitHub Actions, Docker. Monólito modular.

## Consequências

- O Drizzle conecta como usuário privilegiado: TODO acesso a dados de negócio passa por
  `withUser()`; `systemDb()` é exceção justificada. O teste de isolamento protege isso.
- Deploy é manual via workflow (GitHub Free sem regras de aprovação em repositório privado).
- O alvo de deploy é decidido neste projeto: registre em um ADR próprio.
