# Dashboard de Frota

Dashboard interna para gestão de 46 veículos. Funcionalidades da fase 1:

- Cadastro mestre dos veículos (com importação da planilha *FROTA CONSOLIDADA*).
- Status de conformidade por veículo: rastreador, livro de bordo, plano de manutenção.
- **Checkbits** — checklist de integridade do veículo (toda terça e quinta).
- Login para equipe pequena (admin + visualizador).

Fase 2 (próxima): integração com TicketLog (combustível) e Cobli (telemetria).

## Stack

Vite + React + TypeScript · Tailwind + shadcn-style components · TanStack Query · React Router · React Hook Form + Zod · SheetJS (xlsx) · Supabase (Postgres + Auth + RLS).

## Rodando localmente

```bash
npm install
cp .env.example .env       # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

Veja `supabase/README.md` para criar o projeto no Supabase, rodar as migrations e criar o primeiro admin.

## Scripts

- `npm run dev` — servidor de desenvolvimento (porta 5173)
- `npm run build` — build de produção (saída em `dist/`)
- `npm run preview` — serve o build localmente para conferir
- `npm run typecheck` — checagem de tipos sem emitir

## Importando a planilha de frota

1. Em **Frota → Importar planilha**, suba o `.xlsx` exportado da planilha *FROTA CONSOLIDADA*.
2. O sistema reconhece os cabeçalhos automaticamente (placa, modelo, versão, ano fab/mod, cor, motor, tanque, centro de custo, dono, renavam, chassi, valor FIPE, doc, status, gravame, banco da alienação, % Jerônimo, % Douglas, valor Jerônimo, valor Douglas, observações).
3. Linhas inválidas (sem placa, totais, em branco) são ignoradas.
4. Re-importar atualiza linhas existentes pela placa (não duplica).

## Estrutura

```
src/
├── lib/                 # supabase, query, date, utils, xlsx-import
├── components/
│   ├── ui/              # primitives (button, card, dialog, …)
│   └── AppShell.tsx
└── features/
    ├── auth/
    ├── vehicles/
    ├── checkbits/
    ├── dashboard/
    └── settings/
supabase/migrations/     # 0001_schema.sql, 0002_seed_checkbits.sql
```

## Deploy

Sem amarrar em um provider único. Build estático compatível com Netlify, Vercel, Cloudflare Pages e GitHub Pages — consulte o runbook genérico em `~/.config/runbook-deploy.md`.

Variáveis de ambiente em produção:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Segurança

- RLS habilitado em todas as tabelas (`supabase/migrations/0001_schema.sql`).
- Leitura: qualquer autenticado. Escrita em cadastros: somente `role='admin'`.
- `npm audit --audit-level=high` deve sair limpo antes de cada commit.

---

feito por [montesouza.dev](https://montesouza.dev)
