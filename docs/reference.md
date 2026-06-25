# Novo Projeto — Referência técnica (fatos densos)

> **Papel deste arquivo:** fonte rápida de FATOS. A narrativa vive em `docs/index.html`.
> **Regra:** fato novo/alterado → atualizar AQUI **e** na doc HTML, na mesma tarefa.

## URLs & identificadores

| Item | Valor |
|---|---|
| Apps (dev) | server :3000 · client :5173 (proxy `/api` → :3000) |
| MongoDB | `mongodb://localhost:27017/novo-projeto` (default) |
| Workspaces | `@app/server`, `@app/client`, `@app/shared` |

## Autenticação

1. JWT assinado com `JWT_SECRET` (`plugins/auth.ts`). Payload: `{ userId, companyId, role }`.
2. Rotas protegidas usam hook `app.authenticate` → decora `req.auth`.
3. Não há serviço externo de auth nem seed: a 1ª conta nasce em `POST /api/auth/register`
   (cria Company + User admin) e já devolve token.
4. `passwordHash` é `select:false` (login usa `.select('+passwordHash')`). Hash via scrypt.

## Env vars (nomes; valores nunca aqui)

Validadas com Zod em `apps/server/src/config/env.ts` — processo aborta se inválidas.

| Chave | Conteúdo |
|---|---|
| Obrigatórias | `MONGODB_URI`, `JWT_SECRET` (min 32 chars) |
| Opcionais | `PORT` (3000), `NODE_ENV` (development), `JWT_EXPIRES_IN` (7d), `CORS_ORIGIN` (http://localhost:5173) |

## Endpoints REST (prefixo `/api`)

| Método | Rota | Auth | Service |
|---|---|---|---|
| POST | `/auth/register` | não | `authService.register` |
| POST | `/auth/login` | não | `authService.login` |
| GET | `/auth/me` | sim | `authService.me` |
| GET | `/tasks` | sim | `taskService.list` (query `?status=`) |
| POST | `/tasks` | sim | `taskService.create` |
| GET | `/tasks/:id` | sim | `taskService.get` |
| PATCH | `/tasks/:id` | sim | `taskService.update` |
| DELETE | `/tasks/:id` | sim | `taskService.remove` (soft delete) |
| GET | `/health` | não | — |

## Models (MongoDB)

| Model | Campos-chave |
|---|---|
| `Company` | `name`; timestamps |
| `User` | `name`, `email` (unique), `passwordHash` (select:false), `role` (admin/member), `company` (ref, index) |
| `Task` | `company` (ref, index), `title`, `description`, `status` (todo/doing/done), `priority` (low/medium/high), `is_deleted` |

Tipos compartilhados (DTOs/enums) em `packages/shared/src/index.ts`.

## Frontend

- `services/api.ts`: axios base, injeta Bearer (localStorage `auth_token`), desloga em 401.
- Por domínio: `services/x.service.ts` → `hooks/use-x.ts` (TanStack Query) → `routes/x/` + `components/x/`.
- Estado de auth: `contexts/auth-context.tsx` (`useAuth`). Rotas privadas via `<ProtectedRoute>`.
- Design tokens em `src/index.css` (`--text-*`, `--surface`, `--accent`, `--success`…).
- i18n: pt-BR (default) + en em `src/i18n/locales/`.

## Operação & build

| Item | Fato |
|---|---|
| Dev | `npm run dev` (dev.sh mata portas 3000/5173 e sobe os dois) |
| Build | `npm run build` = shared → server → client (nesta ordem) |
| Backend ESM | imports relativos com extensão **`.js`** obrigatória |
| Alias `@/` → src | só no client |

## O que NÃO existe (anti-alucinação)

- **CI / lint / testes E2E**: não configurados.
- **Seed / migrations**: não existem; company nasce no register.
- **Redis / BullMQ / Socket.IO / MCP**: fora do scaffold (adicione se precisar — ver MAAX Bot v2 como referência).

## Mapa de seções da doc (`docs/index.html`)

| Assunto | âncora |
|---|---|
| Visão geral | `#visao-geral` |
| Arquitetura (Service Layer) | `#arquitetura` |
| Backend | `#backend` |
| Frontend | `#frontend` |
| Como estender | `#estender` |
