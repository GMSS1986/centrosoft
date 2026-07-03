# Novo Projeto — Referência técnica (fatos densos)

> **Papel deste arquivo:** fonte rápida de FATOS. A narrativa vive em `docs/index.html`.
> **Regra:** fato novo/alterado → atualizar AQUI **e** na doc HTML, na mesma tarefa.

## Mapa de documentos (`docs/`)

| Doc | Papel |
|---|---|
| `reference.md` (este) | FATOS densos do estado **atual**: endpoints, models, env, quirks |
| `index.html` | Narrativa para humanos (arquitetura, fluxos) — abrir no navegador |
| `padroes-ui.md` | Decisões de UI/UX acordadas (P1–P3); regra inegociável é promovida ao `CLAUDE.md` |
| `plano-implementacao.md` | Roadmap das 10 fases do CIGAM Scope Manager (estado **planejado**; F1–F5 + F6a implementadas) |
| `roteiro-testes.md` | Checklist manual de QA das fases entregues (guia de sessão de testes) |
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
| IA (F6) | `ANTHROPIC_API_KEY` (vazia = IA desligada; rotas de entrevista → 400), `AI_MODEL` (`claude-opus-4-8`), `AI_COST_CEILING_USD` (2 — teto por oportunidade) |
| Anexos (F6c) | `UPLOAD_DIR` (`uploads` — dir de storage local, relativo ao cwd do server), `UPLOAD_MAX_BYTES` (10 MB) |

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
| GET · POST · GET · PATCH · DELETE | `/modalities` · `/modalities/:id` | sim | `modalityService.*` (DELETE = soft) |
| GET · POST · GET · PATCH · DELETE | `/questions` · `/questions/:id` | sim | `questionService.*` (list aceita `?type=`; DELETE = soft) |
| GET · POST · GET · PATCH · DELETE | `/questionnaires` · `/questionnaires/:id` | sim | `questionnaireService.*` (PATCH só em rascunho; publicado é imutável → 409; DELETE = soft) |
| POST | `/questionnaires/:id/publish` | sim | `questionnaireService.publish` (congela versão imutável) |
| GET · POST · GET · PATCH · DELETE | `/proposal-templates` · `/proposal-templates/:id` | sim | `proposalTemplateService.*` (list aceita `?kind=`; PATCH só em rascunho, final é imutável → 409, `$inc version`; DELETE = soft) |
| POST | `/proposal-templates/:id/finalize` | sim | `proposalTemplateService.finalize` (trava versão + torna vigente do kind) |
| GET · PUT | `/pricing-config` | sim | `pricingConfigService.*` (singleton por empresa; GET faz upsert com defaults do .xlsm) |
| GET · POST · GET · PATCH · DELETE | `/multipliers` · `/multipliers/:id` | sim | `multiplierService.*` (DELETE = soft) |
| GET · POST · GET · PATCH · DELETE | `/pipeline-stages` · `/pipeline-stages/:id` | sim | `pipelineStageService.*` (DELETE bloqueia etapa com oportunidades → 409; soft) |
| POST | `/pipeline-stages/reorder` | sim | `pipelineStageService.reorder` (body `{ ids: [] }` → `order` = índice) |
| GET · POST · GET · PATCH · DELETE | `/opportunities` · `/opportunities/:id` | sim | `opportunityService.*` (PATCH move de etapa registra `history`; DELETE = soft + cascata nas unidades) |
| GET · POST · GET · PATCH · DELETE | `/client-units` · `/client-units/:id` | sim | `clientUnitService.*` (list exige `?opportunityId=`; DELETE = soft) |
| GET · POST · GET · PATCH · DELETE | `/proposal-scopes` · `/proposal-scopes/:id` | sim | `proposalScopeService.*` (list aceita `?opportunityId=`; PATCH só em rascunho, gerado é imutável → 409; DELETE = soft) |
| POST | `/proposal-scopes/:id/recalculate` | sim | `proposalScopeService.recalculate` (roda o motor sobre config/unidades vigentes; só rascunho) |
| POST | `/proposal-scopes/:id/generate` | sim | `proposalScopeService.generate` (congela snapshot + templates ativos; `version`+1; status `generated`) |
| POST | `/proposal-scopes/:id/pdf` | sim | `pdfService.generateProposalPdf` (só em `generated` → senão 400; devolve `application/pdf`) |
| GET | `/interviews/:opportunityId` | sim | `interviewService.getOrCreate` (cria a entrevista com saudação; 400 se não há questionário publicado) |
| GET | `/interviews/:opportunityId/questions` | sim | `interviewService.listQuestions` (perguntas do snapshot + estado de resposta; alimenta o formulário objetivo das `closed`) |
| POST | `/interviews/:opportunityId/answer` | sim | captura determinística de resposta `closed` (**sem LLM**, sem custo); valida no snapshot que é `closed`; consultivas → 400; dispara **auto-sync aditivo** do escopo (best-effort) |
| POST | `/interviews/:opportunityId/answer/:questionId/attachment` | sim | **multipart** — grava o arquivo (storage local) e guarda a key em `Answer.attachments`; 413 se exceder `UPLOAD_MAX_BYTES` |
| GET | `/interviews/:opportunityId/attachment/:key/download` | sim | stream do anexo (escopado por company — valida que a key pertence à oportunidade); 404 se não existe |
| DELETE | `/interviews/:opportunityId/attachment/:key` | sim | remove o anexo do banco e do disco |
| POST | `/interviews/:opportunityId/message` | sim | agente entrevistador via **SSE** (streaming); grava `Answer` via tool; teto de custo por oportunidade |
| POST | `/interviews/:opportunityId/build-scope` | sim | `pricerService.buildScopeFromAnswers` (F6b determinístico: respostas → `suggestedRoutine` → `ProposalScope` recalculado) |
| POST | `/interviews/:opportunityId/price` | sim | `pricerService.priceFromInterview` (agente LLM precificador: `search_routines`/`select_routines`/`set_multipliers`; custo no teto) |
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

| `Modality` (F3) | `company` (ref, index), `name`, `description`, `modules` (ref[] Module), `targetProfile`, `is_deleted` |
| `Question` (F3) | `company` (ref, index), `text`, `type` (closed/consultative), `applicabilityTags` (string[]), `suggestedRoutine` (ref Routine, nullable), `weight`, `is_deleted` |
| `Questionnaire` (F3) | `company` (ref, index), `name`, `version` (0=rascunho), `status` (draft/published), `questions` (ref[] Question), `questionsSnapshot` (congelado no publish), `profileFilter`, `conditionalLogic` (Mixed), `is_deleted` |

> **F3 — Base de conhecimento:** `Modality`, `Question`, `Questionnaire`. Publicar um questionário
> **congela uma versão imutável** (`status=published`, `version`+1) com `questionsSnapshot` — o rascunho
> (`status=draft`, version 0) segue editável; versões publicadas rejeitam PATCH (409). `suggestedRoutine`
> liga pergunta → rotina do catálogo. UI em `routes/knowledge/` (hub + 3 admins).

| `ProposalTemplate` (F4) | `company` (ref, index), `kind` (premissas/nao_escopo/cliente_padrao, index), `title`, `body`, `version` (+1 a cada save), `active` (vigente do kind), `final` (travado/imutável), `is_deleted` |
| `PricingConfig` (F4) | `company` (ref, **unique**), `hourRateConsulting`, `hourRateGP`, `gpPercent` (fração), `unitIncrementFirst` (fração), `unitIncrementNext` (fração) — singleton por empresa |
| `Multiplier` (F4) | `company` (ref, index), `name`, `factor`, `condition` (texto livre), `active`, `is_deleted` |

| `PipelineStage` (F5a) | `company` (ref, index), `name`, `order` (coluna no Kanban), `isWon` (bool), `isLost` (bool), `is_deleted` |
| `Opportunity` (F5a) | `company` (ref, index), `clientName`, `owner` (ref User), `stage` (ref PipelineStage, index), `history` (subdoc[] {type, from, to, at}), `is_deleted` |
| `ClientUnit` (F5a) | `company` (ref, index), `opportunity` (ref, index), `cnpj`, `ie`, `uf`, `segment` (Segment), `taxRegime` (TaxRegime), `is_deleted` |
| `ProposalScope` (F5b) | `company` (ref, index), `opportunity` (ref, index), `name`, `status` (draft/generated), `version` (0=rascunho), `lines` (subdoc[] {routine, code, name, scopeType, hours}), `appliedMultipliers` (subdoc[] {multiplier, name, factor}), `pricingSnapshot` ({rates, gpPercent, incrementos, units}), `templatesSnapshot` (subdoc[] {kind, version, title, body}), `totals`, `breakdown` (subdoc[] {label, origin, detail, value}), `is_deleted` |

| `Answer` (F6) | `company` (ref, index), `opportunity` (ref, index), `question` (ref Question), `questionnaireVersion`, `value` (Mixed), `attachments` (string[]), `capturedRules`, `is_deleted` — índice único `{company, opportunity, question}` |
| `Interview` (F6) | `company` (ref, index), `opportunity` (ref, index, **única** por oportunidade), `questionnaire` (ref), `questionnaireVersion`, `messages` (subdoc[] {role, content, at}), `inputTokens`, `outputTokens`, `costUsd`, `status` (active/completed), `is_deleted` |

> **F6a — Entrevista IA:** infra **Anthropic** (`ai/client.ts` — SDK `@anthropic-ai/sdk`, modelo `AI_MODEL`
> default `claude-opus-4-8`, **adaptive thinking**, streaming). `ai/interviewer.ts` conduz o questionário
> **publicado** em conversa natural e grava respostas estruturadas (`Answer`) via a tool `record_answer`
> (loop de tool use). `Interview` guarda o transcript + custo acumulado; `POST /interviews/:id/message`
> transmite por **SSE** (`reply.hijack()` + `text/event-stream`; o client consome com `fetch`+reader —
> `EventSource` não manda `Authorization`). **Teto de custo por oportunidade** (`AI_COST_CEILING_USD`,
> risco C): ao estourar, o turno responde `done{ceilingReached:true}`. UI em `routes/crm/interview.tsx`
> (chat streaming) + `components/crm/chat-*`.

> **F6b — Precificador:** duas camadas sobre o motor da F5. **(1) Determinística**
> (`pricerService.buildScopeFromAnswers`, `POST /interviews/:id/build-scope`): cada pergunta respondida →
> sua `suggestedRoutine` (F3), e a rotina sugerida **ativa o módulo** — o escopo recebe **todas as `standard`
> do módulo** (baseline, mesma semântica de "marcar módulo" no montador) + a própria sugerida (cobre `extra`);
> sem LLM. **(2) Agente LLM** (`ai/pricer.ts`,
> `POST /interviews/:id/price`): parte do escopo determinístico e usa **tool use** — `search_routines`
> (busca no catálogo, **não** despeja as ~1.286 rotinas no prompt), `select_routines`, `set_multipliers` —
> para refinar a seleção; o custo entra no **teto por oportunidade**. UI: painel **"escopo em construção"**
> (`InterviewScopePanel`) com botões *Montar pelas respostas* (determinístico) e *Refinar com IA* (agente).
> **Auto-preço:** `pricerService.autoSyncScope` roda a cada resposta capturada (via `POST /answer` e após
> turnos do chat que gravam respostas) e **acrescenta** ao rascunho as rotinas implicadas (união —
> **não-destrutivo**, nunca remove seleção manual/IA); determinístico, sem custo (best-effort). Aplica a mesma
> regra de módulo (rotina sugerida → todas as `standard` do módulo + a sugerida). *Montar pelas respostas* segue
> como reset autoritativo (substitui); *Refinar com IA* como refinamento sob demanda (LLM).
> UI: **árvore de escopo** (`InterviewScopeTree`) no painel — rotinas do rascunho agrupadas por **módulo**
> (prefixo `MOD-\d+` do code → nome via `useModules`), colapsável, com horas por rotina/módulo (0 h visível).
> O **montador manual** (`/opportunities/:id/scope`) carrega o mesmo rascunho; o `ScopeModulePicker` agora
> exibe **badge de selecionadas** por módulo e **auto-expande** os módulos com seleção herdada (rotinas
> `extra` da entrevista não marcam o módulo, então antes ficavam invisíveis).

> **F6c — Polimento:** (1) **Perguntas closed sem LLM** — `GET /interviews/:id/questions` lista o snapshot
> + estado de resposta; `POST /interviews/:id/answer` grava resposta `closed` de forma **determinística**
> (valida no snapshot; consultivas → 400). UI `ClosedQuestionsPanel`. (2) **Contradições na UI** — o
> entrevistador tem a tool `flag_contradiction`; ao dispará-la, a rota emite o evento SSE
> `contradiction{questionId, message}` e o chat mostra um card de alerta (`ContradictionNote`). (3) **Custo
> vs teto** no header (`done` envia `ceilingUsd`). Streaming no client faz *flush* via `useRef` (sem
> duplicação em StrictMode). (4) **Anexos por resposta** — `@fastify/multipart` + `utils/storage.ts` (storage
> local, dir `UPLOAD_DIR`; layout `<base>/<company>/<opportunity>/<uuid>__<nome>`, key validada anti
> path-traversal). Endpoints upload/download/delete escopados por company; `Answer.attachments[]` guarda as keys.

> **F5b — Escopo + Motor de preço:** `ProposalScope` é o **snapshot da proposta** (decisão #10).
> Montagem: marcar um **módulo** inclui suas rotinas `standard`; `extra` entram individualmente
> (o snapshot em `lines[]` grava cada rotina resolvida do catálogo). O **motor** (`services/pricing.service.ts`,
> **função pura determinística**) faz `Σ horas → incremento por unidade/CNPJ → consultoria (horas×taxa) →
> GP (horas×%GP×taxaGP) → multiplicadores opcionais`, devolvendo `totals` + `breakdown` (decomposição
> explicável, cada parcela com origem). Enquanto `draft`, `recalculate` roda o motor sobre a `PricingConfig`
> e o nº de `ClientUnit` vigentes; `generate` congela `pricingSnapshot` + `templatesSnapshot` (templates
> `active` de cada kind), incrementa `version` e trava (`generated` → PATCH/recalc 409). Aviso multi-segmento
> (decisão #11) reaproveita a checagem de `ClientUnit` da F5a — **avisa, não bloqueia**. UI em
> `routes/crm/scope-builder.tsx` (acessível pelo detalhe da oportunidade) + `components/crm/`
> (`ScopeModulePicker`, `PriceBreakdown`, `MultiSegmentWarning`, `GenerateProposalBar`).

> **F5c — PDF da proposta:** `POST /proposal-scopes/:id/pdf` gera o PDF do snapshot **congelado** (só
> em `generated`; rascunho → 400). `services/pdf.service.ts` separa `renderProposalHtml` (**função pura**,
> HTML+CSS inline a partir de `lines`/`breakdown`/`totals`/`templatesSnapshot`) da renderização via
> **Puppeteer**. `utils/browser.ts` mantém um **browser singleton** (Chromium lançado lazy, reusado entre
> requisições; fechado no graceful shutdown de `server.ts`). No client, `useDownloadProposalPdf` baixa o blob
> (`responseType:'blob'`) e o `GenerateProposalBar` exibe **Baixar PDF** quando a proposta está gerada.
> **Fecha a F5 (marco "substitui o Excel").**

> **F5a — CRM:** funil é **cadastro dinâmico** (`PipelineStage`, sem seed — admin cria/reordena as
> colunas; `isWon`/`isLost` marcam etapas terminais). `Opportunity` referencia a etapa (não enum) e loga
> mudanças de etapa em `history`; criar exige ≥1 etapa. `ClientUnit` são os CNPJs do cliente (contam para
> o incremento no motor de preço da F5b); `segment`/`taxRegime` disparam o **aviso multi-segmento**
> (decisão #11 — avisa, não bloqueia). UI em `routes/crm/`: Kanban (drag nativo move a etapa), gestão do
> funil, detalhe da oportunidade com CNPJs.

> **F4 — Contexto comercial:** `ProposalTemplate` (textos contratuais versionados; **Finalizar**
> trava a versão como imutável e a torna a `active` do seu `kind`, desativando as outras — para mudar,
> cria-se novo template), `PricingConfig` (singleton do **motor de preço**, semeado com os valores reais
> do `.xlsm`: hora R$199,20 · %GP 20% · incrementos CNPJ 10%/5% em `PRICING_DEFAULTS`; GET faz
> upsert-on-read) e `Multiplier` (camada opcional sobre o preço). Enums `TemplateKind`/`TaxRegime`/`Segment`
> em `@app/shared` (regime×segmento só **declarados**; filtro de escopo fica na F5). UI em `routes/commercial/`
> (hub + templates + parâmetros de preço + multiplicadores). % e incrementos são exibidos ×100 na UI e
> gravados como fração.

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
| `data-table.tsx` | Tabela ordenável em card, com ações ver/editar/excluir | `columns`, `rows`, `getRowId`, `initialSortKey`, `onView`+`viewTitle` (drill-down), `onEdit`, `onDelete` |
| `status-badge.tsx` | Pílula ativo/inativo | `active`, `activeLabel`, `inactiveLabel` |
| `spinner.tsx` | Spinner de carregamento centralizado | — |
| `form-page-header.tsx` | Cabeçalho de **formulário**: Voltar + eyebrow + título (+ ação opcional à direita) | `eyebrow`, `title`, `backLabel`, `onBack`, `action{label,onClick,icon}` |
| `field.tsx` | Controles de form "outlined" com label: `Field` (input), `SelectField` (select), `TextareaField` (textarea) | `label`, `required`, `hint`, `adornment`/`options` |
| `toggle.tsx` | Switch (pílula) com label + descrição | `label`, `checked`, `onChange`, `description` |
| `multi-select.tsx` | Seleção múltipla outlined: busca + lista de checkboxes (relações ref[]) | `label`, `options`, `selected`, `onChange`, `searchPlaceholder`, `emptyText` |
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
| **Puppeteer (F5c)** | dep do server; baixa um Chromium (~150 MB). Se o `postinstall` for bloqueado, rodar `npx -w apps/server puppeteer browsers install chrome`. Browser singleton em `utils/browser.ts` |

## F2 — Importador do escopo (`.xlsm`) — bootstrap único

> Ferramenta de **migração/bootstrap**, NÃO feature do produto. Popula o catálogo com os dados
> reais do Excel só para testar o modelo e ter base editável. Windows-only (Excel COM). Dois estágios:

| Estágio | Arquivo | O que faz |
|---|---|---|
| 1 — extrair | `apps/server/scripts/extract-scope.ps1` | Excel COM lê `Módulos3` + `Escolha os Módulos`, normaliza p/ enums e grava `scripts/.seed/scope-data.json` |
| 2 — importar | `apps/server/scripts/import-scope.ts` | lê o JSON, gera `code` e popula Mongo escopado na empresa-alvo |

- **Rodar:** `npm run extract-scope` depois `npm run import-scope` (ambos `-w apps/server`). `--force` zera a empresa-alvo e reimporta.
- **Dados (jun/2026):** 66 módulos + 1286 rotinas (1317 funcionalidades − linhas de subtotal).
- **Empresa-alvo:** `CIGAM (seed)` (criada se faltar) + **login** `admin@cigam.seed` / `cigam@2026` (admin criado pelo importador, para logar e ver o catálogo).
- **`code` gerado:** módulos `MOD-001…` (ordem alfabética); rotinas `MOD-NNN-R001…` (sequencial no módulo).
- **De-para:** Padrão/Extra→`scopeType`; Etapa (nº)→`stage`; Cliente/Online→`onsite/remote`; Precisa-Usuário→`requiresUser`; Tempo→`hours` (0 quando ausente). `complexity`/`clientResponsible` ficam no default (preenchidos à mão).
- **Conservador:** se o `code` já existe, **pula** (não sobrescreve edições). Idempotente por `code`.
- **Fora do git:** o `.xlsm` e `scripts/.seed/` estão no `.gitignore`.

## O que NÃO existe (anti-alucinação)

- **CI / lint / testes E2E**: não configurados.
- **Migrations**: não existem (MongoDB/Mongoose).
- **Seed do produto**: não há seed automático; a 1ª conta nasce no register. O único seed é o
  **importador do `.xlsm` (F2)** — bootstrap manual de dados de teste, não parte do runtime.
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
