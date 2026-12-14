# Nome do app

> Uma frase dizendo o que o app faz e para quem.

Criado a partir do `app-template` do Engineering OS: Next.js 16 + TypeScript + Supabase
(Postgres, Auth, RLS) + Drizzle + Tailwind/shadcn + Vitest + Playwright.

## Requisitos

- Node 24 (`nvm use`)
- Docker Desktop (para o Supabase local)
- Supabase CLI (`brew install supabase/tap/supabase`)

## Primeira vez

```bash
npm ci
cp .env.example .env.local
npx supabase start            # mostra as chaves locais
# copie "Publishable key" e "Secret key" para .env.local
npm run db:migrate
npm run db:seed               # usuário demo@exemplo.local / demo-senha-123
npm run dev                   # http://localhost:3000
```

## Dia a dia

| Comando                    | O que faz                                                |
| -------------------------- | -------------------------------------------------------- |
| `npm run dev`              | servidor de desenvolvimento                              |
| `npm run check`            | lint + tipos + formatação + testes unitários             |
| `npm run test:integration` | testes contra o banco local (inclui isolamento RLS)      |
| `npm run test:e2e`         | Playwright + axe (acessibilidade)                        |
| `npm run db:generate`      | gera migration a partir do schema em `src/lib/db/schema` |
| `npm run db:migrate`       | aplica migrations                                        |
| `npm run db:studio`        | navegador do banco                                       |

## Ambientes

| Ambiente | Banco                        | Como chega lá                                                                  |
| -------- | ---------------------------- | ------------------------------------------------------------------------------ |
| dev      | Supabase local (Docker)      | `npx supabase start`                                                           |
| staging  | projeto Supabase de staging  | Actions → Deploy → `staging`                                                   |
| produção | projeto Supabase de produção | Actions → Deploy → `production` (só da `main`, CI verde, confirmação digitada) |

Segredos do deploy ficam em _Settings → Secrets and variables → Actions_:
`STAGING_DATABASE_URL`, `PRODUCTION_DATABASE_URL` e os do alvo de deploy.

## Documentação

- `docs/produto.md`: o problema, os usuários e as regras de negócio
- `docs/arquitetura.md`: como o código está organizado e por quê
- `docs/seguranca.md`: modelo de ameaças e controles
- `docs/adr/`: decisões de arquitetura registradas
