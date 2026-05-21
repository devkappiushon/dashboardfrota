# Supabase — Dashboard de Frota

## Setup inicial

1. Criar projeto em https://supabase.com (free tier serve).
2. Copiar `Project URL` e `anon public key` para `.env` na raiz do projeto:

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

3. No painel do Supabase, ir em **SQL Editor → New query** e colar/rodar, **em ordem**:
   - `migrations/0001_schema.sql`
   - `migrations/0002_seed_checkbits.sql`

4. Criar o primeiro usuário admin:
   - **Authentication → Users → Add user** (email + senha).
   - Em **SQL Editor**, rodar (substituindo o email):
     ```sql
     update public.profiles set role = 'admin'
     where id = (select id from auth.users where email = 'voce@exemplo.com');
     ```

## Estrutura

- `vehicles` — registro mestre (todos os 22 campos da planilha "FROTA CONSOLIDADA")
- `vehicle_compliance` — flags operacionais (rastreador, livro de bordo, plano de manutenção)
- `maintenance_plans` — planos de manutenção por veículo
- `checkbits_items_catalog` — itens do checklist (ter/qui)
- `checkbits_runs` — execução do checklist por veículo/data
- `checkbits_run_items` — resposta item-a-item
- `profiles` — espelho de `auth.users` com `role`

## RLS

- Leitura: qualquer usuário autenticado.
- Escrita em `vehicles`/`compliance`/`maintenance_plans`/`catalog`: apenas `role='admin'`.
- Escrita em `checkbits_runs`/`checkbits_run_items`: qualquer autenticado (a equipe preenche o checklist).
