# Arquitetura

Monólito modular (padrão do Engineering OS). Detalhes gerais em
`~/.engineering-os/docs/arquitetura.md`; aqui só o que é específico deste projeto.

## Módulos

| Módulo        | Responsabilidade                              | Tabelas                                |
| ------------- | --------------------------------------------- | -------------------------------------- |
| organizations | organizações, membros e papéis (multi-tenant) | organizations, memberships, audit_logs |

## Fluxo de uma requisição

```
navegador → proxy.ts (renova sessão; checagem otimista de login)
          → página / Server Action (src/app)
          → caso de uso (src/modules/<x>/application): valida, autoriza, abre withUser()
          → repositório (infrastructure) → Postgres com RLS do usuário
```

## Multi-tenant

- Todo dado de negócio tem `organization_id`.
- O RLS usa as funções `private.is_org_member()` e `private.has_org_role()`
  (SECURITY DEFINER, `search_path` vazio) para não cair em recursão.
- `withUser()` roda cada operação numa transação com `role authenticated` e as claims do
  usuário: o RLS vale mesmo com o Drizzle conectado como usuário privilegiado.

## Integrações externas

| Serviço       | Para quê | Onde fica o código                 | Segredo                   |
| ------------- | -------- | ---------------------------------- | ------------------------- |
| Supabase Auth | login    | `src/lib/supabase`, `src/lib/auth` | publishable key (pública) |

## Decisões

Veja `docs/adr/`.
