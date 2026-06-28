# Novo Projeto

Scaffold full-stack seguindo o padrão do MAAX Bot v2. Monorepo npm workspaces:
**server (Fastify + MongoDB) + client (React) + shared types.**

## 📖 Documentação (gaste poucos tokens)

- **`docs/reference.md`** — FATOS densos: endpoints, models, env vars, quirks. **Consulte primeiro.**
  (inclui o *Mapa de documentos* com o papel de cada arquivo de `docs/`.)
- **`docs/index.html`** — narrativa para humanos (arquitetura, fluxos). Abra no navegador.
- **`docs/padroes-ui.md`** — decisões de UI/UX acordadas (P1–P3).
- **`docs/plano-implementacao.md`** — roadmap das 8 fases (estado planejado).
- **`docs/scope-manager-visao.html`** — visão do produto. Abra no navegador.

## ⚠️ REGRA — Documentação sempre sincronizada

> Toda alteração de estrutura DEVE atualizar `docs/reference.md` (fatos) e
> `docs/index.html` (narrativa) na mesma tarefa. Nunca criar `.md` na raiz (exceto este).

## Estrutura

```
novo-projeto/
├── apps/
│   ├── server/   # Fastify 5 — REST + Service Layer + MongoDB (porta 3000)
│   └── client/   # React 19 — Vite + Tailwind 4 (porta 5173)
├── packages/shared/  # Tipos compartilhados (DTOs, enums)
└── dev.mjs           # Sobe server + client (multiplataforma)
```

Stack: Fastify 5, Mongoose 8, Zod, JWT · React 19, Vite 6, Tailwind 4, React Router 7,
TanStack Query 5, react-i18next.

## Comandos

```bash
npm install              # instala tudo (workspaces)
npm run dev              # server + client (mata portas antes)
npm run dev:server | dev:client
npm run build            # shared → server → client (nesta ordem)
```

`.env` único na **raiz** (MONGODB_URI, JWT_SECRET…). Validado com Zod em `apps/server/src/config/env.ts`.

## Arquitetura — Service Layer Pattern

```
REST Routes (Fastify) ── Service Layer ── MongoDB
```

- **Routes só validam input (Zod) e chamam o service.** Lógica de negócio vive no service.
- **Multi-tenancy**: toda query escopada por company. No Mongo o campo é `company` (ObjectId);
  no input/`req.auth` chama-se `companyId`.
- **Auth**: hook `app.authenticate` (`plugins/auth.ts`) valida o JWT e decora
  `req.auth = { userId, companyId, role }`. Rotas usam `app.addHook('onRequest', app.authenticate)`.

### Backend — ESM + extensão `.js` nos imports

```ts
// ✅ import { Task } from '../models/task.js';
// ❌ import { Task } from '../models/task';
```

- Campos sensíveis: `encrypt`/`decrypt` (`utils/encryption.ts`, chave = JWT_SECRET).
- Senhas: `utils/password.ts` (scrypt). `passwordHash` é `select:false` no model.

### Frontend — COMPONENTIZAR

- Componente ≤ ~150 linhas. Páginas em `src/routes/` orquestram; componentes em
  `src/components/{dominio}/`; hooks em `src/hooks/`; chamadas API em `src/services/`.
- Alias `@/` → `src/`.
- **CSS via design tokens** (CSS variables em `src/index.css`) — nunca hardcodar cor:
  `text-[var(--text-primary)]`, `bg-[var(--surface)]`, `bg-[var(--accent)]`.
- **Confirmação**: `ConfirmDialog` (`components/shared/confirm-dialog.tsx`), nunca `confirm()` nativo.
- **i18n**: pt-BR (padrão) + en em `src/i18n/locales/`. Texto novo entra em todos os locales.

## Como estender (ex.: novo domínio "X")

1. Model `apps/server/src/models/x.ts` (campo `company` + `is_deleted`).
2. Service `services/x.service.ts` (lógica, sempre escopado por `companyId`).
3. Route `routes/x.routes.ts` (Zod + chama service) e registre em `app.ts`.
4. Tipo `XDTO` em `packages/shared/src/index.ts`.
5. Client: `services/x.service.ts` + `hooks/use-x.ts` + `routes/x/` + `components/x/`.
6. Atualize `docs/reference.md` e `docs/index.html`.
