# Plano de Implementação — CIGAM Scope Manager

> **Papel deste arquivo:** roadmap técnico de TODAS as fases, escrito antes de codar.
> Mapeia a visão do produto (`scope-manager-visao.html`) na arquitetura real do projeto.
> **Não descreve o que existe** — descreve o que será construído. O estado atual de fato vive
> em `reference.md` (fatos) e `index.html` (narrativa).
>
> **Regra:** ao implementar uma fase, mover os fatos dela para `reference.md` + `index.html`
> na mesma tarefa, e marcar a fase como ✅ aqui.

## Legenda de status

| Marca | Significado |
|---|---|
| ⬜ | Não iniciada |
| 🟡 | Em andamento |
| ✅ | Concluída (já refletida em reference.md/index.html) |

---

## 0. Reality check — visão × scaffold

O documento de visão pressupõe stack genérica; o projeto real diverge. Estas decisões já estão
**tomadas** pelo scaffold e valem para todas as fases:

| Visão diz | Projeto é | Resolução |
|---|---|---|
| PostgreSQL + migrations | **MongoDB + Mongoose** | Seguir o scaffold. Modelos Mongo, sem migrations. |
| Multi-tenant (schema vs tenant_id) | Campo `company` (ObjectId) em todo doc | Padrão existente. Toda query escopada por `companyId`. |
| Node REST stack MaaxGov | Fastify 5 + Service Layer | Igual. |
| 5 perfis de usuário | `role: admin \| member` | **Mantido admin/member** até F5/F6 (decisão do produto). |

### Capacidades que o scaffold NÃO tem (infra nova, ver §3)

- **IA / Anthropic** — agentes entrevistador, precificador, redator, suporte. Hoje: zero.
- **Upload de arquivos** — anexos, evidências, prints. Hoje: zero.
- **Geração de PDF** — proposta e manual.
- **Portal externo do cliente** — auth por token/guest separada do JWT interno.
- **Seed de horas-base** — projeto não tem seed; risco A do doc depende disso.

---

## 1. Mapa de nomes — entidade → model / arquivo / endpoint / DTO

Todo model segue o padrão `task`: campos `company` (ref, index) + `is_deleted` + `{ timestamps:true }`,
interface `I<X> extends Document`, registrado em `models/index.ts`. Imports backend com extensão `.js`.

| # | Entidade (visão) | Model | Arquivo | Prefixo REST | DTO (`@app/shared`) |
|---|---|---|---|---|---|
| 1 | Modalidade de projeto | `Modality` | `modality.ts` | `/api/modalities` | `ModalityDTO` |
| 2 | Módulo CIGAM | `Module` | `module.ts` | `/api/modules` | `ModuleDTO` |
| 3 | Subárea / Processo | `Subarea` | `subarea.ts` | `/api/subareas` | `SubareaDTO` |
| 4 | Rotina ◆ | `Routine` | `routine.ts` | `/api/routines` | `RoutineDTO` |
| 5 | Pergunta | `Question` | `question.ts` | `/api/questions` | `QuestionDTO` |
| 6 | Questionário | `Questionnaire` | `questionnaire.ts` | `/api/questionnaires` | `QuestionnaireDTO` |
| 7 | Oportunidade | `Opportunity` | `opportunity.ts` | `/api/opportunities` | `OpportunityDTO` |
| 8 | Resposta ◆ | `Answer` | `answer.ts` | `/api/answers` | `AnswerDTO` |
| 9 | Escopo de proposta | `ProposalScope` | `proposal-scope.ts` | `/api/proposal-scopes` | `ProposalScopeDTO` |
| 10 | Projeto de implantação | `Project` | `project.ts` | `/api/projects` | `ProjectDTO` |
| 11 | Atividade ◆ | `Activity` | `activity.ts` | `/api/activities` | `ActivityDTO` |
| 12 | Checklist de parametrização | `Checklist` | `checklist.ts` | `/api/checklists` | `ChecklistDTO` |
| 13 | Pendência / impedimento | `Blocker` | `blocker.ts` | `/api/blockers` | `BlockerDTO` |
| 14 | Homologação | `Homologation` | `homologation.ts` | `/api/homologations` | `HomologationDTO` |
| 15 | Manual operacional | `Manual` | `manual.ts` | `/api/manuals` | `ManualDTO` |
| 16 | Base do agente de suporte | `SupportBase` | `support-base.ts` | `/api/support-bases` | `SupportBaseDTO` |

◆ = campos do *flywheel* (horas reais × estimadas).

**Endpoints padrão por domínio** (todos com `app.authenticate`, Zod no input):
`GET /` · `POST /` · `GET /:id` · `PATCH /:id` · `DELETE /:id` (soft delete).
Filtros por pai e variações específicas anotados em cada fase.

---

## 2. Decisões fundadoras

| # | Decisão | Resolução adotada |
|---|---|---|
| 1 | Multi-tenancy | Campo `company` compartilhado (padrão do scaffold). Fechada. |
| 2 | Versionamento do banco de perguntas | `Questionnaire` versionado; `Answer` guarda `questionnaireVersion`. Migração de oportunidades em andamento: respostas ficam presas à versão de preenchimento. (F2) |
| 3 | Auth do portal do cliente | Token expirável por oportunidade/projeto (não usuário guest). Definida em F6. |
| 4 | Motor de precificação | **Tabela de multiplicadores editável** (CRUD), não regras fixas. Cada multiplicador explicável na UI. (F3) |
| 5 | Flywheel | **Sugerido para aprovação do admin** — preço nunca muda sem humano. (F8) |
| 6 | Sync manual → MaaxBot | Push manual controlado por versão publicada. (F7) |
| 7 | Termo de aceite | Começar com confirmação por e-mail; integração ClickSign/DocuSign como evolução. (F6) |
| 8 | Papéis | Manter `admin/member`; expandir enum `Role` para 5 perfis em F5/F6. |
| 9 | Modelos de IA | SDK Anthropic com modelos Claude atuais (Opus 4.8 / Sonnet 4.6 / Haiku 4.5). Consultar referência `claude-api` ao implementar. Teto de custo por oportunidade (risco C). |

---

## 3. Infra transversal (introduzida sob demanda, não toda no começo)

| Infra | Quando | Onde encaixa |
|---|---|---|
| **Anthropic / agentes IA** | F4 | `apps/server/src/ai/` — um módulo por agente (entrevistador, precificador, redator, suporte). Cada agente = serviço com prompt e contexto isolados. Env `ANTHROPIC_API_KEY` (Zod em `config/env.ts`). |
| **Upload de arquivos** | F3 | `@fastify/multipart` + storage (local em dev, S3 em prod). Util `utils/storage.ts`. Anexos referenciados por URL/chave nos models. |
| **Geração de PDF** | F3 (proposta), F7 (manual) | Lib de PDF server-side. Service dedicado `services/pdf.service.ts`. |
| **Portal externo** | F6 | Plugin `plugins/portal-auth.ts` validando token expirável; rotas `/api/portal/*` fora do `app.authenticate` interno. |
| **Seed de horas-base** | antes do go-live de F3 | Script `apps/server/scripts/seed-hours.ts` com histórico real (risco A). É a 1ª exceção à regra "não há seed". |

---

## 4. Fases

### F1 — Catálogo (espinha) ✅

> **Concluída.** Models/services/rotas/DTOs/UI implementados e refletidos em `reference.md` +
> `index.html` (#catalogo). Build verde; CRUD validado por smoke test (create/list filtrado/
> update/soft delete). `update` não reparenta (omite o ref) nem altera `realHoursAccum`.

**Objetivo:** `Módulo → Subárea → Rotina`. Base de que pendem precificador, escopo e flywheel.
CRUD puro, 100% no padrão `task`.

**Models**
- `Module`: `company`(ref,idx) · `name` · `code` · `functionalArea` · `prereqs`(string[]) · `is_deleted` · ts
- `Subarea`: `company`(ref,idx) · `module`(ref) · `name` · `order`(number) · `is_deleted` · ts
- `Routine`: `company`(ref,idx) · `subarea`(ref) · `name` · `paramHours`(number) · `trainHours`(number) ·
  `complexity`(enum `low|medium|high`) · `implNotes`(string) · `realHoursAccum`(number, ◆) · `is_deleted` · ts

**Service / regras**
- create/list/get/update/remove escopados por `companyId`, `is_deleted:false`.
- `update` descarta `company`/`_id`/`is_deleted`; `remove` = soft delete.
- list de `Subarea` aceita `?moduleId`; list de `Routine` aceita `?subareaId`.

**Endpoints:** CRUD padrão para `/api/modules`, `/api/subareas`, `/api/routines`.

**Shared:** `ModuleDTO`, `SubareaDTO`, `RoutineDTO` + enum `Complexity`.

**Frontend:** `services/{module,subarea,routine}.service.ts` → `hooks/use-{...}.ts` →
`routes/catalog/` (orquestra) → `components/catalog/*` (≤150 linhas, tokens CSS, ConfirmDialog).
Item "Catálogo" no menu. i18n pt-BR + en.

**Infra nova:** nenhuma. **Depende de:** nada.

**Done:** build verde; CRUD escopado por company; reference.md (+3 models, +15 endpoints) e index.html atualizados.

---

### F2 — Base de conhecimento completa ⬜

**Objetivo:** `Modalidade`, `Pergunta`, `Questionário` (com versionamento). Fecha o domínio roxo.

**Models**
- `Modality`: `company`(ref,idx) · `name` · `description` · `modules`(ref[]) · `targetProfile`(string) · `baseHours`(number) · `is_deleted` · ts
- `Question`: `company`(ref,idx) · `text` · `type`(enum `closed|consultative`) · `applicabilityTags`(string[]) ·
  `suggestedRoutine`(ref Routine) · `weight`(number) · `is_deleted` · ts
- `Questionnaire`: `company`(ref,idx) · `name` · `version`(number) · `questions`(ref[]) ·
  `profileFilter`(string) · `conditionalLogic`(mixed) · `published`(boolean) · `is_deleted` · ts

**Service / regras**
- Versionamento (decisão #2): publicar gera nova `version`; `Answer` (F3) referencia a versão vigente.
- `Question.suggestedRoutine` liga o banco de perguntas ao catálogo (mapa pergunta → rotina).

**Endpoints:** CRUD padrão + `POST /api/questionnaires/:id/publish` (incrementa versão).

**Shared:** `ModalityDTO`, `QuestionDTO`, `QuestionnaireDTO` + enums `QuestionType`.

**Frontend:** telas de admin da base de conhecimento (`routes/knowledge/`). i18n nos dois locales.

**Infra nova:** nenhuma. **Depende de:** F1 (refs a Module/Routine).

**Done:** build verde; doc sincronizada.

---

### F3 — CRM + Escopo + Precificador ⬜

**Objetivo:** pipeline de oportunidades, captura de respostas com anexos e motor de preço explicável.
Fecha a Fase 1 comercial do produto (sem IA ainda — IA entra em F4).

**Models**
- `Opportunity`: `company`(ref,idx) · `clientName` · `clientProfile` · `owner`(ref User) · `stage`(enum pipeline) · `history`(mixed[]) · `is_deleted` · ts
- `Answer`: `company`(ref,idx) · `opportunity`(ref) · `question`(ref) · `questionnaireVersion`(number) ·
  `value`(mixed) · `attachments`(string[]) · `capturedRules`(string) · `is_deleted` · ts (◆ sobrevive até F5)
- `ProposalScope`: `company`(ref,idx) · `opportunity`(ref) · `routines`([{routine, hours}]) ·
  `appliedMultipliers`(mixed[]) · `calculatedValue`(number) · `status`(enum) · `is_deleted` · ts
- `Multiplier` (decisão #4, tabela editável): `company`(ref,idx) · `name` · `factor`(number) · `condition`(string) · `is_deleted` · ts

**Service / regras**
- **Precificador** (`services/pricing.service.ts`): soma horas-base por rotina × multiplicadores aplicáveis;
  retorna decomposição explicável (cada parcela com origem). Server-side, determinístico.
- `Opportunity.stage` controla transições do pipeline.

**Endpoints:** CRUD de opportunities/answers/proposal-scopes/multipliers +
`POST /api/proposal-scopes/:id/recalculate` + `POST /api/proposal-scopes/:id/pdf` (gera proposta).

**Shared:** DTOs + enums `PipelineStage`, `ScopeStatus`.

**Frontend:** Kanban do pipeline, tela de escopo com decomposição de preço, geração/download de PDF.

**Infra nova:** **upload de arquivos** (anexos de Answer) + **PDF** (proposta). Seed de horas-base antes do go-live.

**Depende de:** F1, F2.

**Done:** precificação explicável; doc sincronizada.

---

### F4 — Entrevista IA ⬜

**Objetivo:** agente entrevistador conduz o questionário em conversa natural; agente precificador
monta o escopo em tempo real. Modo entrevista (custos ocultos) × modo escopo.

**Backend:** `apps/server/src/ai/interviewer.ts` e `ai/pricer.ts` — serviços de agente com prompts e
contexto isolados, lendo `Questionnaire`/`Routine`/`Multiplier`, gravando `Answer`/`ProposalScope`.
Streaming via SSE. Detecção de contradições e sugestão proativa por perfil.

**Endpoints:** `POST /api/interviews/:opportunityId/message` (SSE) · `GET /api/interviews/:opportunityId`.

**Frontend:** tela-assinatura (chat + escopo em construção lateral), toggle de modo entrevista/escopo.

**Infra nova:** **Anthropic** (`ANTHROPIC_API_KEY`, módulo `ai/`). Teto de custo por oportunidade (risco C);
respostas fechadas não chamam LLM. Captura por voz + chips de resposta rápida (risco B).

**Depende de:** F2 (questionário), F3 (Answer/ProposalScope/precificador).

**Done:** entrevista funcional com custo medido; doc sincronizada.

---

### F5 — Projeto + execução ⬜

**Objetivo:** projeto gerado do escopo aprovado, cronograma, checklist por rotina, apontamento de horas reais.
**Primeira entrega vendável** (junto com F1–F4). Aqui expande-se `Role` (consultor, gerente).

**Models**
- `Project`: `company`(ref,idx) · `proposalScope`(ref) · `phases`(mixed[]) · `manager`(ref User) · `startDate` · `endDate` · `is_deleted` · ts
- `Activity`: `company`(ref,idx) · `project`(ref) · `phase` · `assignee`(ref User) · `inScope`(boolean) ·
  `estimatedHours`(number) · `realHours`(number, ◆) · `status`(enum) · `is_deleted` · ts
- `Checklist`: `company`(ref,idx) · `routine`(ref) · `project`(ref) · `items`([{label, done, evidence}]) · `status`(enum) · `is_deleted` · ts

**Service / regras**
- Geração do `Project` a partir do `ProposalScope` aprovado (respostas/regras viajam da Fase 1).
- Apontamento de `realHours` alimenta o flywheel (◆).
- Expansão do enum `Role` em `@app/shared` + `plugins/auth.ts` (decisão #8).

**Endpoints:** CRUD + `POST /api/projects/from-scope/:scopeId` + apontamento de horas.

**Frontend:** tela do consultor (execução), tela do gerente (controle RAG, desvio de horas).

**Infra nova:** **upload de evidências** (checklist). **Depende de:** F3 (escopo aprovado).

**Done:** ciclo de execução com horas reais; doc sincronizada.

---

### F6 — Portal + homologação ⬜

**Objetivo:** acesso externo do cliente, pendências com prazo/bloqueio, homologação aprovar/reprovar,
termo de aceite. Fecha o ciclo de evidências até o aceite.

**Models**
- `Blocker`: `company`(ref,idx) · `activity`(ref) · `responsible`(string) · `dueDate` · `blocking`(boolean) · `status`(enum) · `is_deleted` · ts
- `Homologation`: `company`(ref,idx) · `routine`(ref) · `project`(ref) · `validator`(string) ·
  `approved`(boolean) · `comment`(string) · `evidence`(string) · `is_deleted` · ts

**Service / regras**
- Portal auth (decisão #3): token expirável por projeto. Termo de aceite (decisão #7): confirmação por e-mail,
  sustentado pelas homologações registradas.

**Endpoints:** CRUD interno + `/api/portal/*` (auth de portal): pendências do cliente, homologar, aceitar.

**Frontend:** portal do cliente (rotas/perfil separado). Expansão de `Role` com `cliente`.

**Infra nova:** **portal-auth** (`plugins/portal-auth.ts`) + e-mail. **Depende de:** F5.

**Done:** aceite registrado; doc sincronizada.

---

### F7 — Manual + agente de suporte ⬜

**Objetivo:** editor de manual com seções do escopo, redação assistida por IA, saídas HTML/PDF,
publicação como base de um MaaxBot.

**Models**
- `Manual`: `company`(ref,idx) · `project`(ref) · `sections`([{routine, content, prints}]) · `version`(number) · `published`(boolean) · `is_deleted` · ts
- `SupportBase`: `company`(ref,idx) · `manual`(ref) · `faqs`(mixed[]) · `maaxbotLink`(string) · `synced`(boolean) · `is_deleted` · ts

**Service / regras**
- Redator IA (`ai/writer.ts`) gera seções a partir de prints + regras capturadas.
- Sync manual → MaaxBot (decisão #6): push manual por versão publicada. Indicador "manual desatualizado"
  quando rotinas mudam após publicação (risco E).

**Endpoints:** CRUD + `POST /api/manuals/:id/publish` + `POST /api/support-bases/:id/sync`.

**Frontend:** editor de manual, preview HTML/PDF, painel de publicação.

**Infra nova:** **IA** (redator) + **PDF** (manual). **Depende de:** F4 (ai/), F5 (projeto).

**Done:** manual publicável + bot alimentado; doc sincronizada.

---

### F8 — Flywheel + dashboards ⬜

**Objetivo:** recalibração das horas-base com dados reais (real × estimado por rotina),
dashboard de saúde dos projetos, indicadores comerciais.

**Service / regras**
- Agregação Mongo: `Routine.realHoursAccum` × estimado por rotina → desvio.
- Recalibração **sugerida para aprovação do admin** (decisão #5): nunca altera hora-base sozinho.
- Dashboards: saúde RAG, desvio com sinal, KPIs (tempo de proposta, desvio, fora do escopo faturado,
  tempo até aceite, resolução do agente).

**Endpoints:** `GET /api/flywheel/suggestions` · `POST /api/flywheel/apply/:routineId` · `GET /api/dashboards/*`.

**Frontend:** dashboards executivos; cartão "copiloto" sugerindo recalibração.

**Infra nova:** nenhuma (agregação). **Depende de:** F5 (horas reais), F1 (Routine).

**Done:** flywheel fechado com aprovação humana; doc sincronizada.

---

## 5. Sequenciamento e dependências

```
F1 ─→ F2 ─→ F3 ─→ F4 ─┐
                       ├─→ F5 ─→ F6
                       │         └─→ (aceite)
                       └─────────→ F7 ─→ F8
```

- **MVP vendável = F1–F5** (base + comercial + entrevista IA + execução).
- F6/F7/F8 = evolução sobre base em produção (portal, manual, flywheel).
- Cada fase respeita a ordem **backend → shared → frontend → registro em `app.ts`/`App.tsx` → doc**.

## 6. Checklist por fase (colar antes de fechar cada uma)

- [ ] Models com `company` + `is_deleted` + timestamps; registrados em `models/index.ts`
- [ ] Services escopados por `companyId`; soft delete; campos protegidos no update
- [ ] Routes só Zod + service; `app.authenticate`; registradas em `app.ts`
- [ ] Imports backend com `.js`
- [ ] DTOs/enums em `@app/shared`
- [ ] Front: service → hook → rota → componentes ≤150 linhas; tokens CSS; ConfirmDialog; i18n pt-BR + en
- [ ] Infra nova da fase isolada e documentada
- [ ] `npm run build` verde
- [ ] `reference.md` **e** `index.html` atualizados; fase marcada ✅ aqui
