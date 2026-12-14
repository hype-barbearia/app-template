# Segurança

Controles herdados do template e o que cada projeto precisa completar.

## Controles já presentes

| Risco                                            | Controle                                 | Onde                                                    |
| ------------------------------------------------ | ---------------------------------------- | ------------------------------------------------------- |
| Acesso a dados de outra organização              | RLS + `withUser()` + teste de isolamento | `drizzle/`, `src/lib/db/client.ts`, `tests/integration` |
| Usuário logado fazendo o que o papel não permite | `can()` em todo caso de uso              | `src/lib/auth/permissions.ts`                           |
| Server Action chamada direto                     | `authedAction` (zod + sessão)            | `src/lib/actions.ts`                                    |
| Sessão forjada                                   | `getClaims()` valida o JWT               | `src/lib/auth/session.ts`                               |
| Open redirect no login                           | `safeNextPath()`                         | `src/lib/auth/redirect.ts`                              |
| Clickjacking, sniffing, downgrade                | cabeçalhos de segurança + HSTS           | `next.config.ts`                                        |
| Vazamento em log                                 | redaction no pino                        | `src/lib/logger.ts`                                     |
| Segredo no código                                | hook do Claude + gitleaks no CI          | Engineering OS, `.github/workflows/ci.yml`              |
| Dependência vulnerável                           | `npm audit` no CI + Dependabot           | `.github/`                                              |
| Auditoria                                        | `audit_logs` só de inserção              | schema `tenancy.ts`                                     |

## Completar em cada projeto

- [ ] CSP completa (`script-src` com nonce) quando houver scripts de terceiros
- [ ] Rate limit nas ações sensíveis além do que o Supabase Auth já faz
- [ ] Confirmação de e-mail e política de senha no painel do Supabase (produção)
- [ ] Backups: plano pago do Supabase (PITR) ou `pg_dump` agendado
- [ ] Revisar dados pessoais e retenção (LGPD) em `docs/produto.md`
- [ ] Rodar o agente `revisor-seguranca` antes do primeiro deploy de produção
