# Plano de Implementação — CIGAM Scope Manager

> **Papel deste arquivo:** roadmap técnico de TODAS as fases, escrito antes de codar.
> Mapeia a visão do produto (`scope-manager-visao.html`) **e o processo comercial real**
> (`Documento de Definição de Escopo CIGAM.xlsm`) na arquitetura do projeto.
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

## 0. Reality check — visão × scaffold × processo real

Duas fontes alimentam este plano: a **visão** (genérica) e o **`.xlsm`** (o motor comercial que a
CIGAM já opera). Onde divergem, **o `.xlsm` vence** — é o processo real a ser replicado.

### 0.1 Visão × scaffold (decisões já fechadas pelo scaffold)

| Visão diz | Projeto é | Resolução |
|---|---|---|
| PostgreSQL + migrations | **MongoDB + Mongoose** | Seguir o scaffold. Modelos Mongo, sem migrations. |
| Multi-tenant (schema vs tenant_id) | Campo `company` (ObjectId) em todo doc | Toda query escopada por `companyId`. |
| Node REST stack MaaxGov | Fastify 5 + Service Layer | Igual. |
| 5 perfis de usuário | `role: admin \| member` | Mantido admin/member até F7 (expansão de papéis). |

### 0.2 O que o `.xlsm` ensina (e o plano antigo não capturava)

| Conceito real do `.xlsm` | Como entra no plano |
|---|---|
| Horas estimadas por rotina, **editáveis** | ✅ já na `Routine` (F1) |
| **Padrão × Extra** por rotina | ✅ já na `Routine` (F1, `scopeType`) |
| **Etapa / Local / Precisa-do-usuário** | ✅ já na `Routine` (F1) |
| ~67 módulos / ~1.317 rotinas reais | **F2 — Importador** (o `.xlsm` é o seed) |
| **Regime tributário × Segmento** filtram o escopo | **F4** (enums `TaxRegime`/`Segment` + filtro) |
| **Empresa/CNPJ/Unidade** do cliente | **F5** (`ClientUnit`) |
| **Incremento por unidade/CNPJ** (1ª +10%, demais +5%) | **F5** (motor de preço) |
| **Taxa-hora (consultoria) + GP por % (decisão #4)** | **F4** (`PricingConfig`) + **F5** (motor) |
| **Premissas / Não-Escopo / Cliente Padrão** | **F4** (`ProposalTemplate` versionado) |
| **Snapshot** da proposta (preço/escopo congelados) | **F5** (`ProposalScope` versiona a geração) |
| Cronograma com **fases + equipe (LT/Técnico/AN/GP/Consultor)** | **F7** (execução) |

### 0.3 Capacidades que o scaffold NÃO tem (infra nova, ver §3)

- **IA / Anthropic** — agentes entrevistador, precificador, redator, suporte. Hoje: zero.
- **Upload de arquivos** — anexos, evidências, prints. Hoje: zero.
- **Geração de PDF** — proposta e manual.
- **Leitura de planilha** (`.xlsx/.xlsm`) — para o importador (F2).
- **Portal externo do cliente** — auth por token separada do JWT interno.

---

## 1. Mapa de nomes — entidade → model / arquivo / endpoint / DTO

Todo model segue o padrão `task`: `company` (ref, index) + `is_deleted` + `{ timestamps:true }`,
interface `I<X> extends Document`, registrado em `models/index.ts`. Imports backend com extensão `.js`.

| Fase | Entidade | Model | Prefixo REST | DTO (`@app/shared`) |
|---|---|---|---|---|
| F1 ✅ | Módulo CIGAM | `Module` | `/api/modules` | `ModuleDTO` |
| F1 ✅ | Rotina ◆ | `Routine` | `/api/routines` | `RoutineDTO` |
| F3 | Modalidade de projeto | `Modality` | `/api/modalities` | `ModalityDTO` |
| F3 | Pergunta | `Question` | `/api/questions` | `QuestionDTO` |
| F3 | Questionário | `Questionnaire` | `/api/questionnaires` | `QuestionnaireDTO` |
| F4 | Template de proposta (premissas/não-escopo) | `ProposalTemplate` | `/api/proposal-templates` | `ProposalTemplateDTO` |
| F4 | Multiplicador (opcional) | `Multiplier` | `/api/multipliers` | `MultiplierDTO` |
| F4 | Config de preço (taxa-hora, %GP, incrementos) | `PricingConfig` | `/api/pricing-config` | `PricingConfigDTO` |
| F5 | Etapa do funil (dinâmico) | `PipelineStage` | `/api/pipeline-stages` | `PipelineStageDTO` |
| F5 | Oportunidade | `Opportunity` | `/api/opportunities` | `OpportunityDTO` |
| F5 | Unidade/CNPJ do cliente | `ClientUnit` | `/api/client-units` | `ClientUnitDTO` |
| F5 | Escopo de proposta (snapshot) | `ProposalScope` | `/api/proposal-scopes` | `ProposalScopeDTO` |
| F6 | Resposta ◆ | `Answer` | `/api/answers` | `AnswerDTO` |
| F7 | Projeto de implantação | `Project` | `/api/projects` | `ProjectDTO` |
| F7 | Atividade ◆ | `Activity` | `/api/activities` | `ActivityDTO` |
| F7 | Checklist de parametrização | `Checklist` | `/api/checklists` | `ChecklistDTO` |
| F8 | Pendência / impedimento | `Blocker` | `/api/blockers` | `BlockerDTO` |
| F8 | Homologação | `Homologation` | `/api/homologations` | `HomologationDTO` |
| F9 | Manual operacional | `Manual` | `/api/manuals` | `ManualDTO` |
| F9 | Base do agente de suporte | `SupportBase` | `/api/support-bases` | `SupportBaseDTO` |

◆ = campos do *flywheel* (horas reais × estimadas).

**Endpoints padrão por domínio** (todos com `app.authenticate`, Zod no input):
`GET /` · `POST /` · `GET /:id` · `PATCH /:id` · `DELETE /:id` (soft delete).
Filtros por pai e variações específicas anotados em cada fase.

---

## 2. Decisões fundadoras

| # | Decisão | Resolução adotada |
|---|---|---|
| 1 | Multi-tenancy | Campo `company` compartilhado (padrão do scaffold). Fechada. |
| 2 | Versionamento do banco de perguntas | `Questionnaire` versionado; `Answer` guarda `questionnaireVersion`. (F3/F6) |
| 3 | Auth do portal do cliente | Token expirável por projeto (não usuário guest). (F8) |
| 4 | **Motor de precificação** | **Núcleo determinístico do `.xlsm`**: `Σ horas das rotinas × taxa-hora consultoria + GP(%) + incremento por CNPJ`. **Multiplicadores editáveis = camada OPCIONAL** por cima, cada parcela explicável na UI. (F4/F5) |
| 5 | Flywheel automático | **Sugerido para aprovação do admin** — hora-base nunca muda sem humano. (F10) |
| 6 | Sync manual → MaaxBot | Push manual controlado por versão publicada. (F9) |
| 7 | Termo de aceite | Começar com confirmação por e-mail; ClickSign/DocuSign como evolução. (F8) |
| 8 | Papéis | Manter `admin/member`; expandir `Role` para os papéis reais em F7/F8 (ver §7). |
| 9 | Modelos de IA | SDK Anthropic, modelos Claude atuais (Opus 4.8 / Sonnet 4.6 / Haiku 4.5). Consultar `claude-api`. Teto de custo por oportunidade (risco C). |
| 10 | **Proposta = snapshot** | Gerar proposta **congela** escopo, horas, preço e versão do template. Editar hora-base depois **não** altera propostas já geradas. (F5) |
| 11 | **Multi-segmento** | Unidades de **ramos distintos exigem propostas separadas** (regra do `.xlsm`). O sistema bloqueia/avisa. (F5, risco D) |

---

## 3. Infra transversal (introduzida sob demanda)

| Infra | Quando | Onde encaixa |
|---|---|---|
| **Leitura de planilha** | F2 | Lib de parsing `.xlsx/.xlsm` server-side. Script `apps/server/scripts/import-scope.ts`. |
| **Anthropic / agentes IA** | F6 | `apps/server/src/ai/` — um módulo por agente. Env `ANTHROPIC_API_KEY` (Zod em `config/env.ts`). |
| **Upload de arquivos** | F5 (anexos de Answer/Opportunity), F7 (evidências) | `@fastify/multipart` + storage (local em dev, S3 em prod). Util `utils/storage.ts`. |
| **Geração de PDF** | F5 (proposta), F9 (manual) | Lib de PDF server-side. Service `services/pdf.service.ts`. |
| **Portal externo** | F8 | Plugin `plugins/portal-auth.ts` (token expirável); rotas `/api/portal/*` fora do `app.authenticate`. |

> **Seed de horas-base:** deixa de ser um script hardcoded — passa a ser o **importador do `.xlsm`**
> (F2). É a 1ª exceção à regra "não há seed". Mitiga o risco A.

---

## 4. Fases

### F1 — Catálogo dinâmico (espinha) ✅

> **Concluída.** `Módulo → Rotina` (dois níveis, espelha o `.xlsm`). `Subarea` removida.
> Refletida em `reference.md` + `index.html` (#catalogo). Build verde.

**Objetivo:** cadastro **dinâmico** — o usuário cria o módulo, vincula rotinas, marca padrão/extra
e **edita as horas** conforme a experiência real (flywheel manual).

**Models**
- `Module`: `company`(ref,idx) · `name` · `code` · `functionalArea` (= Tipo/Grupo) · `prereqs`(string[]) · `is_deleted` · ts
- `Routine`: `company`(ref,idx) · `module`(ref,idx) · `code` · `name` · `scopeType`(`standard|extra`) ·
  `hours`(number, editável) · `stage`(`levantamento|parametrizacao|treinamento|homologacao|limpeza|golive`) ·
  `location`(`onsite|remote`) · `requiresUser`(bool) · `complexity`(`low|medium|high`) ·
  `implNotes` · `realHoursAccum`(◆ flywheel automático F10) · `is_deleted` · ts

**Endpoints:** CRUD para `/api/modules`, `/api/routines` (list de rotina aceita `?moduleId`).
`update` descarta `company`/`_id`/`is_deleted`/`module`/`realHoursAccum`.

**Shared:** `ModuleDTO`, `RoutineDTO` + enums `Complexity`, `ScopeType`, `ImplStage`, `WorkLocation`.

---

### F2 — Importador do `.xlsm` (seed real) ✅

> **Concluída (jun/2026).** Bootstrap único (NÃO feature do produto): **66 módulos + 1286 rotinas**
> importados para a empresa `CIGAM (seed)` (login `admin@cigam.seed`). Dois estágios — extração
> Excel COM (`extract-scope.ps1`) → JSON → importação Mongo (`import-scope.ts`), conservador por
> `code`. `.xlsm` fora do git. Refletida em `reference.md` (#F2) + `index.html`.

**Objetivo:** popular o catálogo com os **~67 módulos e ~1.317 rotinas reais** do `.xlsm`
(horas, etapa, padrão/extra, local). Dá dados reais para validar F3–F6.

**Entrega**
- Script `apps/server/scripts/import-scope.ts`: lê o arquivo, mapeia cada aba de módulo →
  `Module` + `Routine[]`, idempotente por `code` (re-rodar atualiza, não duplica).
- Relatório de importação (criados/atualizados/ignorados) no stdout.
- (Opcional) endpoint admin `POST /api/admin/import-scope` (upload do arquivo) — só `role: admin`.

**Regras**
- Escopado por `companyId` (a empresa que roda a importação).
- Etapa/local/padrão-extra normalizados para os enums do F1.
- Horas por rotina: usar a hora da etapa quando a rotina não tiver hora própria (decisão de mapeamento documentada no script).

**Infra nova:** leitura de planilha. **Depende de:** F1.
**Done:** catálogo populado a partir do `.xlsm`; build verde; doc sincronizada.

---

### F3 — Base de conhecimento (questionário) ✅

> **Concluída (jun/2026).** `Modality` · `Question` · `Questionnaire`. Publicar **congela versão
> imutável** (snapshot das perguntas; rascunho segue editável; publicado rejeita PATCH→409).
> Front em `routes/knowledge/` (hub + 3 admins) + componente `MultiSelect`. Refletida em
> `reference.md` + `index.html`. Build verde.

**Objetivo:** `Modalidade`, `Pergunta`, `Questionário` versionado — combustível da entrevista IA (F6).

**Models**
- `Modality`: `company`(ref,idx) · `name` · `description` · `modules`(ref[]) · `targetProfile` · `is_deleted` · ts
- `Question`: `company`(ref,idx) · `text` · `type`(`closed|consultative`) · `applicabilityTags`(string[]) ·
  `suggestedRoutine`(ref Routine) · `weight`(number) · `is_deleted` · ts
- `Questionnaire`: `company`(ref,idx) · `name` · `version`(number) · `questions`(ref[]) ·
  `profileFilter` · `conditionalLogic`(mixed) · `published`(bool) · `is_deleted` · ts

**Regras**
- Publicar gera nova `version` (decisão #2); `Answer` (F6) referencia a versão vigente.
- `Question.suggestedRoutine` liga pergunta → rotina do catálogo.

**Endpoints:** CRUD + `POST /api/questionnaires/:id/publish`.
**Shared:** `ModalityDTO`, `QuestionDTO`, `QuestionnaireDTO` + enum `QuestionType`.
**Frontend:** admin da base de conhecimento (`routes/knowledge/`).
**Infra nova:** nenhuma. **Depende de:** F1.

---

### F4 — Contexto comercial (templates + preço + dimensões) ✅

> **Concluída (jul/2026).** `ProposalTemplate` · `PricingConfig` (singleton) · `Multiplier`.
> **Finalizar** trava o template como versão imutável e o torna o `active` do seu `kind`. `PricingConfig`
> semeado com os valores reais do `.xlsm` (`PRICING_DEFAULTS`: hora R$199,20 · %GP 20% · incrementos
> 10%/5%), com tela de parâmetros. Enums `TemplateKind`/`TaxRegime`/`Segment` declarados em `@app/shared`
> (filtro regime×segmento fica na F5). Front em `routes/commercial/` (hub + 3 telas). Refletida em
> `reference.md` + `index.html`. Build verde.

**Objetivo:** os parâmetros que cercam toda proposta — blocos contratuais, config de preço,
multiplicadores opcionais e as dimensões regime/segmento.

**Models**
- `ProposalTemplate`: `company`(ref,idx) · `kind`(`premissas|nao_escopo|cliente_padrao`) · `title` ·
  `body`(string) · `version`(number) · `active`(bool) · `is_deleted` · ts
- `PricingConfig` (1 por empresa): `company`(ref,idx) · `hourRateConsulting`(number) · `hourRateGP`(number) ·
  `gpPercent`(number) · `unitIncrementFirst`(number, ex. 0.10) · `unitIncrementNext`(number, ex. 0.05) · ts
- `Multiplier` (opcional, decisão #4): `company`(ref,idx) · `name` · `factor`(number) · `condition`(string) · `active`(bool) · `is_deleted` · ts

**Shared:** DTOs acima + enums `TaxRegime`(`simples|presumido|real`), `Segment`(`industria|comercio|distribuidora|servicos`), `TemplateKind`.

**Frontend:** telas de admin (templates, config de preço, multiplicadores).
**Infra nova:** nenhuma. **Depende de:** F1.

---

### F5 — CRM + Escopo + Precificador + PDF ✅  *(marco: substitui o Excel)*

**Objetivo:** pipeline de oportunidade, montagem de escopo (seleção manual de módulos/rotinas),
**motor de preço real** e geração da proposta em PDF. Replica fielmente o `.xlsm`, **sem IA**.

> **Fatiada em 3 sub-entregas** (cada uma testável e commitada isolada): **F5a** CRM ·
> **F5b** Escopo + Motor de preço · **F5c** PDF.

#### F5a — CRM (funil dinâmico + oportunidades + unidades) ✅

> **Concluída (jul/2026).** `PipelineStage` (funil dinâmico, sem seed) · `Opportunity` (Kanban, drag
> nativo move a etapa + `history`) · `ClientUnit` (CNPJs; aviso multi-segmento). Front em `routes/crm/`
> (board + gestão do funil + detalhe com unidades). Refletida em `reference.md` + `index.html`. Build verde.

**Decisão (jul/2026):** o funil é **cadastro dinâmico** (não enum hardcoded) — mesmo espírito do
catálogo F1. Muda-se o processo comercial sem desenvolvimento.

**Models**
- `PipelineStage`: `company`(ref,idx) · `name` · `order`(number) · `isWon`(bool) · `isLost`(bool) · `is_deleted` · ts
- `Opportunity`: `company`(ref,idx) · `clientName` · `owner`(ref User) · `stage`(**ref** PipelineStage) · `history`(mixed[]) · `is_deleted` · ts
- `ClientUnit`: `company`(ref,idx) · `opportunity`(ref) · `cnpj` · `ie` · `uf` · `segment`(`Segment`) · `taxRegime`(`TaxRegime`) · `is_deleted` · ts

**Regras:** funil **sem seed** (admin cadastra as etapas); criar oportunidade exige ≥1 `PipelineStage`
(UI guia ao funil se vazio). `isWon`/`isLost` marcam etapas terminais (base de métricas F10).
**Endpoints:** CRUD dos 3 + reordenar etapas (`PATCH order`) + `client-units?opportunityId=`.
**Frontend:** admin do **Funil** (criar/reordenar) · **Kanban** (colunas = etapas, arrastar card muda `stage`) ·
detalhe da oportunidade com gestão de CNPJs. **Depende de:** F4 (enums `Segment`/`TaxRegime`).

#### F5b — Escopo + Motor de preço ✅

> **Concluída (jul/2026).** `ProposalScope` (snapshot — decisão #10) + `services/pricing.service.ts`
> (**motor puro determinístico**: Σ horas → incremento por unidade → consultoria → GP → multiplicadores,
> com `breakdown` explicável). Montar módulo inclui rotinas `standard`; `extra` individuais. `recalculate`
> (só rascunho) roda sobre `PricingConfig`/`ClientUnit` vigentes; `generate` congela `pricingSnapshot` +
> `templatesSnapshot` e trava (`generated` → 409). Aviso multi-segmento reaproveita a F5a (avisa, não bloqueia).
> Front em `routes/crm/scope-builder.tsx` + `components/crm/`. Refletida em `reference.md` + `index.html`. Build verde.

**Model**
- `ProposalScope` (**snapshot**, decisão #10): `company`(ref,idx) · `opportunity`(ref) ·
  `lines`([{routine, code, name, scopeType, hours}]) · `appliedMultipliers`(mixed[]) ·
  `pricingSnapshot`({rates, gpPercent, unitIncrement, units}) · `templatesSnapshot`([{kind, version, body}]) ·
  `totals`({consultingHours, gpHours, value}) · `status`(enum) · `version`(number) · `is_deleted` · ts

**Regras / motor de preço** (`services/pricing.service.ts`, determinístico, server-side)
1. Soma `hours` das rotinas selecionadas (padrão incluso; extras quando marcados).
2. Aplica **incremento por unidade/CNPJ**: 1ª unidade adicional +`unitIncrementFirst`, demais +`unitIncrementNext` (sobre as horas).
3. `valor consultoria = horas × hourRateConsulting`.
4. `GP = (horas × gpPercent) × hourRateGP` (confirmado jul/2026), somado à consultoria.
5. **Multiplicadores opcionais** aplicáveis por cima, cada um explicável.
6. Retorna **decomposição** (cada parcela com origem) → UI explicável.
- **Multi-segmento (decisão #11):** unidades de ramos distintos ⇒ o sistema **avisa mas permite** (decisão jul/2026).
- Gerar proposta **congela** tudo em `ProposalScope` (snapshot).

**Endpoints:** CRUD de `proposal-scopes` + `POST /api/proposal-scopes/:id/recalculate`.
**Frontend:** montagem de escopo (seleção módulo/rotina, padrão/extra, multiplicadores) · decomposição
de preço · aviso multi-segmento. **Depende de:** F5a, F4 (preço/multiplicadores/templates), F1/F2 (dados).

#### F5c — PDF ✅

> **Concluída (jul/2026).** `POST /proposal-scopes/:id/pdf` gera o PDF do snapshot **congelado** (só em
> `generated` → senão 400). `services/pdf.service.ts` separa `renderProposalHtml` (**função pura**) da
> renderização via **Puppeteer**; `utils/browser.ts` mantém um **browser singleton** (Chromium lazy,
> fechado no shutdown). Client: `useDownloadProposalPdf` (blob) + botão **Baixar PDF** no
> `GenerateProposalBar`. Refletida em `reference.md` + `index.html`. Build verde; smoke test OK (PDF válido).

**Infra nova:** **Puppeteer** (HTML→PDF, decisão jul/2026 — fidelidade visual máxima).
**Service:** `services/pdf.service.ts` (template HTML → PDF), embutindo `templatesSnapshot`
(premissas/não-escopo/cliente-padrão). **Endpoint:** `POST /api/proposal-scopes/:id/pdf`.
**Frontend:** gerar/baixar + preview. **Depende de:** F5b.

**Done (F5):** proposta gerada igual ao Excel, com preço explicável e snapshot; doc sincronizada. ✅

---

### F6 — Entrevista IA ✅  *(fecha o MVP vendável)*

**Objetivo:** agente entrevistador conduz o questionário em conversa natural; agente precificador
monta/atualiza o escopo em tempo real sobre o motor do F5.

> **Fatiada em 3 sub-entregas:** **F6a** entrevistador + chat ✅ · **F6b** precificador (tool use) ✅ ·
> **F6c** polimento (closed sem LLM, contradições na UI, custo vs teto, **anexos por resposta**) ✅.

#### F6a — Base da entrevista (entrevistador + Answer + chat) ✅

> **Concluída (jul/2026).** Infra **Anthropic** (`ai/client.ts` — SDK `@anthropic-ai/sdk`, `AI_MODEL`
> default `claude-opus-4-8`, adaptive thinking, streaming). `ai/interviewer.ts` conduz o questionário
> publicado e grava `Answer` via tool `record_answer`. `Interview` (transcript + custo). SSE em
> `POST /interviews/:id/message` (`reply.hijack()`; client via `fetch`+reader). **Teto de custo por
> oportunidade** (`AI_COST_CEILING_USD`). UI `routes/crm/interview.tsx` + `components/crm/chat-*`.
> Refletida em `reference.md` + `index.html`. Build verde. **Perguntas closed sem LLM e detecção de
> contradições na UI ficam para F6c.**

#### F6b — Agente precificador (monta o escopo em tempo real) ✅

> **Concluída (jul/2026).** Duas camadas sobre o motor da F5: **(1) determinística**
> (`buildScopeFromAnswers`, `POST /interviews/:id/build-scope` — pergunta respondida → `suggestedRoutine`,
> sem LLM) e **(2) agente LLM** (`ai/pricer.ts`, `POST /interviews/:id/price`) com **tool use**:
> `search_routines` (busca no catálogo, sem despejar as ~1.286 rotinas), `select_routines`, `set_multipliers`;
> o custo entra no teto por oportunidade. UI: painel `InterviewScopePanel` (*Montar pelas respostas* +
> *Refinar com IA*). **Smoke real OK**: o agente buscou e selecionou só as rotinas fiscais (NF-e + ICMS),
> descartando folha. **Auto-preço (F6c):** `autoSyncScope` roda a cada resposta (form + chat) e
> **acrescenta** rotinas implicadas ao rascunho (união, não-destrutivo); determinístico, sem custo.
> *Montar pelas respostas* = reset autoritativo; *Refinar com IA* = LLM sob demanda.

#### F6c — Polimento ✅

> **Concluída (jul/2026), exceto anexos.** (1) **Perguntas closed sem LLM** — `GET /interviews/:id/questions`
> (snapshot + estado de resposta) + `POST /interviews/:id/answer` gravam a `Answer` de forma **determinística**
> (valida no snapshot que é `closed`; consultivas → 400). UI `ClosedQuestionsPanel`. Fecha o **risco C** (custo)
> e parte do **risco B** (UX). (2) **Contradições na UI** — tool `flag_contradiction` no entrevistador → evento
> SSE `contradiction` → card de alerta no chat (`ContradictionNote`), sem mudança de schema. (3) **Custo vs teto**
> no header (`done` envia `ceilingUsd`) + *flush* do streaming via `useRef` (corrige duplicação em StrictMode).
> (4) **Anexos por resposta** — `@fastify/multipart` + `utils/storage.ts` (storage local por `UPLOAD_DIR`,
> trocável por S3; key `<uuid>__<nome>` validada anti path-traversal). Endpoints upload/download/delete
> escopados por empresa; UI de anexos nas linhas das perguntas objetivas. Smoke E2E verde.
> (5) **Auto-preço** — `pricerService.autoSyncScope` a cada resposta (form + chat) acrescenta as rotinas
> implicadas ao rascunho (união, **não-destrutivo**), determinístico e sem custo; smoke E2E verde.
> Docs `reference.md` + `index.html` sincronizados. Build verde.

**Models**
- `Answer`: `company`(ref,idx) · `opportunity`(ref) · `question`(ref) · `questionnaireVersion`(number) ·
  `value`(mixed) · `attachments`(string[]) · `capturedRules`(string) · `is_deleted` · ts

**Backend:** `ai/interviewer.ts` e `ai/pricer.ts` — agentes com prompts/contexto isolados, lendo
`Questionnaire`/`Routine`/`Multiplier`/`PricingConfig`, gravando `Answer`/`ProposalScope`. Streaming SSE.
Detecção de contradições, sugestão proativa por perfil.

**Endpoints:** `POST /api/interviews/:opportunityId/message` (SSE) · `GET /api/interviews/:opportunityId`.
**Frontend:** tela-assinatura (chat + escopo em construção lateral), toggle modo entrevista/escopo.
**Infra nova:** **Anthropic**. Teto de custo por oportunidade (risco C); respostas fechadas não chamam LLM.
Captura por voz + chips (risco B). **Depende de:** F3 (questionário), F5 (escopo/preço).
**Done:** entrevista funcional com custo medido. **MVP vendável = F1→F6.**

---

### F7 — Projeto + execução ⬜

**Objetivo:** projeto gerado do escopo aprovado, cronograma (fases + equipe), checklist por rotina,
apontamento de horas reais. Expande `Role` (ver §7).

**Models**
- `Project`: `company`(ref,idx) · `proposalScope`(ref) · `phases`([{name, startDate, endDate, team:[{user, role}]}]) · `manager`(ref User) · `is_deleted` · ts
- `Activity`: `company`(ref,idx) · `project`(ref) · `phase` · `assignee`(ref User) · `inScope`(bool) ·
  `estimatedHours`(number) · `realHours`(number, ◆) · `status`(enum) · `is_deleted` · ts
- `Checklist`: `company`(ref,idx) · `routine`(ref) · `project`(ref) · `items`([{label, done, evidence}]) · `status`(enum) · `is_deleted` · ts

**Regras**
- `POST /api/projects/from-scope/:scopeId` gera o projeto do escopo aprovado (snapshot viaja junto).
- Apontamento de `realHours` alimenta o flywheel (◆).
- Expansão do enum `Role` (decisão #8, §7).

**Frontend:** tela do consultor (execução) · tela do gerente (RAG, desvio de horas) · cronograma.
**Infra nova:** **upload de evidências**. **Depende de:** F5.

---

### F8 — Portal + homologação ⬜

**Objetivo:** acesso externo do cliente, pendências com prazo/bloqueio, homologação, termo de aceite.

**Models**
- `Blocker`: `company`(ref,idx) · `activity`(ref) · `responsible` · `dueDate` · `blocking`(bool) · `status`(enum) · `is_deleted` · ts
- `Homologation`: `company`(ref,idx) · `routine`(ref) · `project`(ref) · `validator` · `approved`(bool) · `comment` · `evidence` · `is_deleted` · ts

**Regras:** portal auth (decisão #3, token expirável por projeto). Termo de aceite (decisão #7, e-mail).
**Endpoints:** CRUD interno + `/api/portal/*`. **Frontend:** portal do cliente (perfil `cliente`).
**Infra nova:** **portal-auth** + e-mail. **Depende de:** F7.

---

### F9 — Manual + agente de suporte ⬜

**Objetivo:** editor de manual com seções do escopo, redação assistida por IA, HTML/PDF, base de MaaxBot.

**Models**
- `Manual`: `company`(ref,idx) · `project`(ref) · `sections`([{routine, content, prints}]) · `version`(number) · `published`(bool) · `is_deleted` · ts
- `SupportBase`: `company`(ref,idx) · `manual`(ref) · `faqs`(mixed[]) · `maaxbotLink` · `synced`(bool) · `is_deleted` · ts

**Regras:** redator IA (`ai/writer.ts`). Sync manual → MaaxBot (decisão #6). Indicador "manual desatualizado" (risco E).
**Endpoints:** CRUD + `POST /api/manuals/:id/publish` + `POST /api/support-bases/:id/sync`.
**Infra nova:** **IA** (redator) + **PDF** (manual). **Depende de:** F6 (ai/), F7 (projeto).

---

### F10 — Flywheel automático + dashboards ⬜

**Objetivo:** recalibrar horas-base com dados reais (real × estimado por rotina), dashboards de saúde
e indicadores comerciais.

**Regras**
- Agregação Mongo: `Routine.realHoursAccum` × estimado → desvio.
- Recalibração **sugerida para aprovação do admin** (decisão #5): nunca altera hora-base sozinho.
- Dashboards: saúde RAG, desvio com sinal, KPIs (tempo de proposta, desvio, fora do escopo faturado, tempo até aceite, resolução do agente).

**Endpoints:** `GET /api/flywheel/suggestions` · `POST /api/flywheel/apply/:routineId` · `GET /api/dashboards/*`.
**Frontend:** dashboards executivos; cartão "copiloto" sugerindo recalibração.
**Infra nova:** nenhuma. **Depende de:** F7 (horas reais), F1 (Routine).

---

## 5. Sequenciamento e dependências

```
F1 ✅ ─→ F2 ✅ ─→ F3 ✅ ─┐
            └→ F4 ✅┴→ F5 ✅ ─→ F6   (MVP vendável = F1→F6)
                        │     └────────→ F9 ─→ (parte F10)
                        └→ F7 ─→ F8
                            └──→ F9
                            └──→ F10
```

- **Marco interno (substitui o Excel) = F5** — já usável internamente, sem IA.
- **MVP vendável = F1→F6** — inclui a entrevista IA (decisão do produto).
- **F7–F10** = evolução sobre base em produção (execução, portal, manual, flywheel).
- Cada fase respeita a ordem **backend → shared → frontend → registro em `app.ts`/`App.tsx` → doc**.

---

## 6. Riscos

| Risco | Descrição | Mitigação | Fase |
|---|---|---|---|
| **A** | Horas-base sem histórico real → estimativa ruim | Importar o `.xlsm` (F2) + flywheel (F10) | F2/F10 |
| **B** | UX da entrevista (voz, chips de resposta rápida) | Captura por voz + chips; degradação graciosa | F6 |
| **C** | Custo de LLM por oportunidade sem teto | Teto de custo; respostas fechadas não chamam LLM | F6 |
| **D** | Multi-segmento gera proposta inconsistente | Regra "ramos distintos = propostas separadas" (decisão #11) | F5 |
| **E** | Manual desatualizado quando a rotina muda após publicar | Indicador "manual desatualizado" por versão | F9 |

---

## 7. Glossário de papéis (expansão de `Role`, decisão #8)

Hoje: `admin | member`. O `.xlsm` e a operação exigem papéis reais — expandir em F7/F8:

| Papel | Sigla `.xlsm` | Onde atua |
|---|---|---|
| Administrador | — | configuração, catálogo, preço |
| Gerente de Projeto | **GP** | controle RAG, cronograma, horas |
| Líder Técnico | **LT** | condução técnica da implantação |
| Analista de Negócio | **AN** | levantamento, definição |
| Consultor / Técnico | Consultor/Técnico | execução, treinamento, apontamento |
| Cliente | — | portal externo (F8) |

---

## 8. Checklist por fase (colar antes de fechar cada uma)

- [ ] Models com `company` + `is_deleted` + timestamps; registrados em `models/index.ts`
- [ ] Services escopados por `companyId`; soft delete; campos protegidos no update
- [ ] Routes só Zod + service; `app.authenticate`; registradas em `app.ts`
- [ ] Imports backend com `.js`
- [ ] DTOs/enums em `@app/shared`
- [ ] Front: service → hook → rota → componentes ≤150 linhas; tokens CSS; ConfirmDialog; i18n pt-BR + en
- [ ] Infra nova da fase isolada e documentada
- [ ] `npm run build` verde
- [ ] `reference.md` **e** `index.html` atualizados; fase marcada ✅ aqui
