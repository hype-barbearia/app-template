# CLAUDE.md — projeto

Criado a partir do `app-template` do Engineering OS. Regras gerais em `~/.claude/CLAUDE.md`;
padrões detalhados em `~/.engineering-os/docs/`. Este arquivo tem só o que é deste projeto.

@AGENTS.md

## Produto

Leia `docs/produto.md` antes de mudar regra de negócio. Se algo não estiver lá, pergunte;
não invente regra.

## Comandos

| Para                           | Rode                                                                |
| ------------------------------ | ------------------------------------------------------------------- |
| Subir banco/auth local         | `npx supabase start` (precisa do Docker)                            |
| Aplicar migrations             | `npm run db:migrate`                                                |
| Dados de exemplo               | `npm run db:seed`                                                   |
| Desenvolver                    | `npm run dev`                                                       |
| Checar antes de dizer "pronto" | `npm run check && npm run build`                                    |
| Testes de integração (RLS)     | `npm run test:integration` (banco local no ar)                      |
| E2E + acessibilidade           | `npm run test:e2e`                                                  |
| Nova migration                 | altere `src/lib/db/schema/*` → `npm run db:generate` → revise o SQL |

## Arquitetura (o lint impõe)

```
src/app/            apresentação: páginas, layouts, Server Actions finas
src/modules/<x>/
  domain/           regras puras (TS + zod). Sem framework, banco ou I/O
  application/      casos de uso: validam, AUTORIZAM, abrem transação, auditam
  infrastructure/   consultas Drizzle; recebem a transação pronta
  ui/               componentes do módulo
  index.ts          API pública do servidor (o app importa daqui)
src/lib/            infraestrutura compartilhada (db, auth, env, logger, supabase)
src/components/     UI compartilhada; components/ui é gerado pelo shadcn (não edite à mão)
```

- O app importa `@/modules/<x>` ou `@/modules/<x>/ui`, nunca o interior do módulo.
- `src/app` nunca importa `@/lib/db` nem `drizzle-orm`.

## Regras que não se quebram

1. **Dados de negócio só via `withUser(actor, tx => …)`**: aplica o RLS como o usuário.
   `systemDb()` ignora o RLS: só com comentário justificando (seed, job, webhook assinado).
2. **Autenticação não é autorização.** Todo caso de uso confere o papel com `can()`.
   O `proxy.ts` e os layouts fazem só checagem otimista.
3. **Server Action = endpoint público.** Use `authedAction(schema, handler)`; valide com zod.
4. **Toda tabela nova**: RLS ligado + políticas na mesma migration + teste de isolamento
   em `tests/integration`.
5. **Identidade no servidor**: `getCurrentActor()` (usa `getClaims()`). Nunca `getSession()`.
6. **Segredos**: só em `.env.local` e nos secrets do CI. `NEXT_PUBLIC_*` vai para o navegador:
   nunca coloque chave de serviço ali. Atualize `.env.example` ao criar variável.
7. **Cache Components ligado**: leitura de cookies/sessão dentro de `<Suspense>`.
8. Mensagens de erro ao usuário são genéricas; detalhes vão para o `logger` (com redaction).
9. Nunca rode `drizzle-kit push` nem altere schema pelo painel do Supabase.

## Antes de terminar uma tarefa

`npm run check && npm run build`, e `npm run test:integration` se mexeu em banco ou permissão.
Diga o que rodou e o resultado. Se algo não pôde ser validado, diga isso.
