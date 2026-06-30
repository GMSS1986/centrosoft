# Novo Projeto — Referência técnica (fatos densos)

> **Papel deste arquivo:** fonte rápida de FATOS. A narrativa vive em `docs/index.html`.
> **Regra:** fato novo/alterado → atualizar AQUI **e** na doc HTML, na mesma tarefa.

## Mapa de documentos (`docs/`)

| Doc | Papel |
|---|---|
| `reference.md` (este) | FATOS densos do estado **atual**: endpoints, models, env, quirks |
| `index.html` | Narrativa para humanos (arquitetura, fluxos) — abrir no navegador |
| `padroes-ui.md` | Decisões de UI/UX acordadas (P1–P3); regra inegociável é promovida ao `CLAUDE.md` |
| `plano-implementacao.md` | Roadmap das 10 fases do CIGAM Scope Manager (estado **planejado**; só F1 implementada) |
| `scope-manager-visao.html` | Visão do produto (CIGAM Scope Manager) — abrir no navegador |
| `assets/` | Imagens de referência (telas-padrão, menu, logo) usadas pelos docs |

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
| GET | `/modules` | sim | `moduleService.list` |
| POST · GET · PATCH · DELETE | `/modules` · `/modules/:id` | sim | `moduleService.*` (DELETE = soft) |
| GET | `/routines` | sim | `routineService.list` (query `?moduleId=`) |
| POST · GET · PATCH · DELETE | `/routines` · `/routines/:id` | sim | `routineService.*` (PATCH não reparenta `module` nem altera `realHoursAccum`; DELETE = soft) |
| GET | `/health` | não | — |

## Models (MongoDB)

| Model | Campos-chave |
|---|---|
| `Company` | `name`; timestamps |
| `User` | `name`, `email` (unique), `passwordHash` (select:false), `role` (admin/member), `company` (ref, index) |
| `Task` | `company` (ref, index), `title`, `description`, `status` (todo/doing/done), `priority` (low/medium/high), `is_deleted` |
| `Module` | `company` (ref, index), `name`, `code`, `functionalArea` (= Tipo/Grupo: Fiscal\Contábil, Adm, PCP, RH…), `prereqs` (string[]), `is_deleted` |
| `Routine` | `company` (ref, index), `module` (ref, index), `code`, `name`, `scopeType` (standard/extra), `hours` (editável), `stage` (levantamento/parametrizacao/treinamento/homologacao/limpeza/golive), `location` (onsite/remote/both), `requiresUser` (bool), `clientResponsible` (bool — execução é do cliente), `complexity` (low/medium/high), `implNotes`, `realHoursAccum` (◆ flywheel), `is_deleted` |

> **`code` (catálogo):** obrigatório e **único por empresa** nos dois models — índice composto
> `{ company, code }` único, parcial em `is_deleted: false`. Violação → o service traduz para erro
> 409 (`utils/mongo-errors.ts`). Nos forms, `code` é sempre o **1º campo**.

> **F1 — Catálogo (base de conhecimento):** `Module → Routine` (dois níveis, espelha o arquivo de
> escopo CIGAM). A `Routine` é o cadastro dinâmico: `scopeType` (padrão/extra) + `hours` editável
> (ajustável conforme a experiência real) + `stage`/`location` (onsite/remote/**both**)/`requiresUser`/
> `clientResponsible` (marca rotinas executadas pelo cliente — base do futuro filtro de atividades do cliente). `realHoursAccum` é
> reservado ao flywheel automático (F8) — não muda via PATCH. Roadmap em `plano-implementacao.md`.

Tipos compartilhados (DTOs/enums) em `packages/shared/src/index.ts`.

## Frontend

- `services/api.ts`: axios base, injeta Bearer (localStorage `auth_token`), desloga em 401.
- Por domínio: `services/x.service.ts` → `hooks/use-x.ts` (TanStack Query) → `routes/x/` + `components/x/`.
- Estado de auth: `contexts/auth-context.tsx` (`useAuth`). Rotas privadas via `<ProtectedRoute>`.
- Design tokens em `src/index.css` (`--text-*`, `--surface`, `--accent`, `--success`…).
- i18n: pt-BR (default) + en em `src/i18n/locales/`.
- Toasts: `sonner` (`<Toaster richColors>` em `App.tsx`) — feedback de salvar/excluir.

## Telas-padrão (UI) — biblioteca em `components/shared/`

> Padrão de telas **finalizado**. Toda tela nova compõe estes blocos (não recriar do zero).
> Tela-referência viva: `routes/sectors/` (dados mock, só vitrine do padrão — sem backend).

**Sem modais.** Criar/editar é sempre **página inteira** numa rota dedicada (`/x/new`, `/x/:id/edit`).

| Componente | Papel | Props-chave |
|---|---|---|
| `dashboard-layout.tsx` | Casca: rail lateral escuro (colapsa/fixa via `Pin`) + `Topbar` + `<Outlet>` | — |
| `topbar.tsx` | Barra superior branca: ícones (msgs/sino) + "Powered by" + `UserMenu` | — |
| `user-menu.tsx` | Avatar com dropdown (trocar senha, logout) | — |
| `logo.tsx` | `Logo` (SVG MAAX, topbar) + `LogoSlot` (placeholder reservado na sidebar) | `className` |
| `page-header.tsx` | Cabeçalho de **lista**: (Voltar opcional) + eyebrow + título + botão de ação | `eyebrow`, `title`, `back`, `action{label,onClick}` |
| `filter-bar.tsx` | Card de filtros: busca + select opcional + Buscar/Atualizar | `searchValue`, `onSearchChange`, `searchLabel`, `select`, `onRefresh` |
| `data-table.tsx` | Tabela ordenável em card, com colunas editar/excluir | `columns`, `rows`, `getRowId`, `initialSortKey`, `onEdit`, `onDelete` |
| `status-badge.tsx` | Pílula ativo/inativo | `active`, `activeLabel`, `inactiveLabel` |
| `spinner.tsx` | Spinner de carregamento centralizado | — |
| `form-page-header.tsx` | Cabeçalho de **formulário**: Voltar + eyebrow + título | `eyebrow`, `title`, `backLabel`, `onBack` |
| `field.tsx` | Controles de form "outlined" com label: `Field` (input), `SelectField` (select), `TextareaField` (textarea) | `label`, `required`, `hint`, `adornment`/`options` |
| `toggle.tsx` | Switch (pílula) com label + descrição | `label`, `checked`, `onChange`, `description` |
| `form-footer.tsx` | Rodapé do form: Cancelar (outline) + Salvar (accent) | `cancelLabel`, `saveLabel`, `onCancel`, `isPending` |
| `tip-note.tsx` | Nota/dica inline com ícone | `children` |
| `confirm-dialog.tsx` | Diálogo de confirmação (nunca `confirm()` nativo) | `open`, `title`, `message`, `variant`, `onConfirm`, `onCancel` |

**Composição da tela de LISTA:** `PageHeader` → `FilterBar` → `DataTable` → `ConfirmDialog` (excluir).
Em **drill-down** (subnível), o `PageHeader` recebe `back` (ex.: subáreas de um módulo).
**Composição da tela de FORMULÁRIO:** `FormPageHeader` → `<form>` com grid `md:grid-cols-2` de
`Field`/`SelectField`/`TextareaField`/`Toggle` → `FormFooter` → `TipNote`.

> **Catálogo (`components/catalog/`)** já foi **migrado** para essa biblioteca: as listas
> (`routes/catalog/`) usam `PageHeader`+`FilterBar`+`DataTable` e os 2 forms (`module/routine-form`)
> compõem `Field`/`SelectField`/`TextareaField`/`Toggle`+`FormFooter`. Drill-down de 2 níveis:
> lista de módulos → rotinas do módulo (`/catalog/modules/:moduleId`).

## Operação & build

| Item | Fato |
|---|---|
| Dev | `npm run dev` (dev.mjs mata portas 3000/5173 e sobe os dois; multiplataforma) |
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
| Telas-padrão (UI) | `#telas-padrao` |
| Como estender | `#estender` |
