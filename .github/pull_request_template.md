## O que muda

<!-- Uma ou duas frases. Por quê, não só o quê. -->

## Como testar

<!-- Passos para o revisor reproduzir. -->

## Checklist

- [ ] `npm run check` passa localmente (lint, tipos, formatação, testes)
- [ ] Regras de negócio têm teste; mudanças de permissão/RLS têm teste de integração
- [ ] Mudança de schema veio com migration gerada (`npm run db:generate`) e política RLS
- [ ] Nenhum segredo, chave de serviço ou dado pessoal no código ou nos logs
- [ ] Estados de carregando, vazio e erro tratados nas telas alteradas
- [ ] Documentação/ADR atualizados se a decisão for relevante
