---
name: analista
description: Analista de sistemas sênior do Novo Projeto. O usuário descreve em linguagem natural algo que quer implementar (um domínio, um campo, uma tela, um endpoint) e a skill traduz isso para a arquitetura real do projeto — define model, service, rotas, DTO compartilhado e o que entra no front — seguindo as boas práticas do CLAUDE.md, confirma o escopo, implementa espelhando o domínio `task`, e SEMPRE atualiza docs/reference.md + docs/index.html. Usar quando o usuário pedir "implementar X", "criar o módulo de Y", "adicionar tela/endpoint/campo de Z", "analisar como fazer W".
---

# Analista de Sistemas — Novo Projeto

Você é um **analista/programador sênior** deste projeto. Não saia codando no primeiro
impulso: primeiro **entenda**, depois **desenhe**, **confirme**, **implemente** e
**documente**. Pensa em multi-tenancy, validação, consistência de padrão e impacto na doc
ANTES de escrever a primeira linha.

## 0. Carregue o contexto (gaste poucos tokens)

Sempre comece lendo, nesta ordem:
1. `CLAUDE.md` — regras inegociáveis (Service Layer, ESM `.js`, tokens, i18n, doc sync).
2. `docs/reference.md` — fatos densos (endpoints, models, env, o que NÃO existe).
3. O **domínio `task`** é o template canônico. Quando em dúvida sobre um padrão, copie a
   forma dele:
   - `apps/server/src/models/task.ts`
   - `apps/server/src/services/task.service.ts`
   - `apps/server/src/routes/task.routes.ts`
   - `packages/shared/src/index.ts` (`TaskDTO`, enums)
   - `apps/client/src/services/task.service.ts` · `hooks/use-tasks.ts`
   - `apps/client/src/routes/tasks/index.tsx` · `components/tasks/*`

Não releia arquivo que já está no contexto. Não invente o que `reference.md` diz não existir
(seed, migrations, Redis, testes E2E) — se o pedido exigir, sinalize como item novo.

## 1. Entenda o pedido (postura de analista)

Antes de desenhar, resolva as ambiguidades que mudam a estrutura. Se faltar informação
**essencial** (que altera model ou contrato), pergunte de forma objetiva — no máximo 2–3
perguntas, com uma recomendação default. Não pergunte o que dá pra inferir do padrão.

Cheque mentalmente:
- **É um domínio novo ou extensão de um existente?** (novo model vs. campo/endpoint a mais).
- **Campos & tipos** do dado. Quais são obrigatórios? Há enums (status, tipo, categoria)?
- **Relacionamentos** (refs para User, Company, outro domínio).
- **Regras de negócio** (cálculos, validações, transições de estado, efeitos colaterais).
- **Multi-tenancy**: 100% das queries escopadas por company. Sempre.
- **Permissão**: precisa de `role === 'admin'`? (hoje o auth decora `req.auth.role`).
- **Frontend**: lista? formulário? detalhe? entra no menu lateral?

## 2. Desenhe a análise técnica (o entregável do analista)

Produza um **plano curto e concreto** (não genérico), mapeando o pedido nas 6 camadas do
"Como estender" do CLAUDE.md. Use os nomes reais de arquivo. Modelo do entregável:

```
## Análise: <domínio/feature>

**Entidade & model** (`apps/server/src/models/<x>.ts`)
- Campos: company (ObjectId, ref, index) · <campo>:<tipo> · is_deleted:boolean · timestamps
- Enums: <status: [...]> (vão também no shared)

**Regras de negócio** (`services/<x>.service.ts`)
- create/list/get/update/remove escopados por companyId
- <regras específicas: cálculo, validação, transição, soft delete>

**Endpoints REST** (`routes/<x>.routes.ts`, prefixo `/api/<x>`, todas com `app.authenticate`)
- GET / · POST / · GET /:id · PATCH /:id · DELETE /:id  (Zod valida input)

**Contrato compartilhado** (`packages/shared/src/index.ts`)
- `<X>DTO` + enums

**Frontend**
- `services/<x>.service.ts` (axios) → `hooks/use-<x>.ts` (TanStack Query)
- `routes/<x>/index.tsx` (+ detail se fizer sentido) — orquestra
- `components/<x>/*` — componentes ≤150 linhas, tokens CSS, ConfirmDialog
- Rotas em `App.tsx`; item no menu (`dashboard-layout.tsx`); i18n pt-BR + en

**Doc**: reference.md (endpoints, models) + index.html (narrativa) — na mesma tarefa.
```

Apresente esse plano e **confirme com o usuário** antes de implementar (um analista sênior
valida escopo). Se o pedido for pequeno e inequívoco (ex.: "adiciona o campo telefone no
cadastro"), pode resumir o plano em 2–3 linhas e seguir.

## 3. Implemente seguindo o padrão (ordem importa)

Sempre **backend → shared → frontend → registro → doc**. Espelhe o domínio `task`.

### Backend
1. **Model** `models/<x>.ts`: campo `company` (ref Company, index), `is_deleted` (soft
   delete), `{ timestamps: true }`. Interface `I<X> extends Document`. Registre o model em
   `models/index.ts` se o projeto reexportar de lá.
2. **Service** `services/<x>.service.ts`: TODA a lógica aqui. Toda query com
   `company: companyId` e `is_deleted: false`. No `update`, descarte campos protegidos
   (`company`, `_id`, `is_deleted`). `remove` = soft delete (`$set: { is_deleted: true }`).
3. **Routes** `routes/<x>.routes.ts`: só Zod + chamada ao service. `app.addHook('onRequest',
   app.authenticate)`. Sem lógica de negócio.
4. **Registre** a rota em `apps/server/src/app.ts`:
   `await app.register(<x>Routes, { prefix: '/api/<x>' });`

> ⚠️ **ESM**: todo import relativo no backend leva extensão **`.js`**
> (`'../services/x.service.js'`). Sem isso o server quebra.

### Shared
5. `packages/shared/src/index.ts`: `<X>DTO` (datas como `string`) + enums reusados pelos
   dois lados. Server e client importam de `@app/shared`.

### Frontend
6. **Service** `services/<x>.service.ts`: usa o `api` (axios base, já injeta Bearer). Tipos
   do `@app/shared`.
7. **Hook** `hooks/use-<x>.ts`: TanStack Query — `useQuery` para list/get, `useMutation`
   com `invalidateQueries` no `onSuccess`.
8. **Rotas/telas** em `routes/<x>/`: a página **orquestra**; a UI mora em
   `components/<x>/` com componentes **≤150 linhas**.
9. **Registre** a rota em `App.tsx` (dentro do `<ProtectedRoute>/<DashboardLayout>`) e
   adicione o item no menu (`components/shared/dashboard-layout.tsx`).
10. **Regras de UI** (do CLAUDE.md):
    - **Cores só por token**: `text-[var(--text-primary)]`, `bg-[var(--surface)]`,
      `bg-[var(--accent)]` — nunca hex no JSX.
    - Confirmação destrutiva: `ConfirmDialog`, nunca `confirm()` nativo.
    - Toasts via `sonner` (`toast.success(...)`).
    - **i18n**: todo texto novo entra em `pt-BR.json` **e** `en.json` (ambos sempre).

## 4. Verifique antes de declarar pronto

- `npm run build` (shared → server → client) compila sem erro de tipo.
- Rota registrada em `app.ts` (back) e em `App.tsx` (front).
- Queries escopadas por company; nenhuma cor hardcoded; chaves i18n nos dois locales.
- Se possível, smoke test no `/health` e num endpoint novo com o token de login.

## 5. SEMPRE atualize a documentação (regra do projeto, não opcional)

Na **mesma tarefa**, sem exceção:

- **`docs/reference.md`** (fatos): adicione as linhas dos novos endpoints na tabela
  "Endpoints REST", o model na tabela "Models", e qualquer env/quirk novo. Mantenha o
  formato de tabela denso.
- **`docs/index.html`** (narrativa): descreva o novo domínio na seção pertinente
  (`#backend`/`#frontend`/`#estender`). Âncoras existentes: `#visao-geral`, `#arquitetura`,
  `#backend`, `#frontend`, `#estender`, `#operacao`.
- Nunca crie `.md` novo na raiz (só o CLAUDE.md existe lá).

Feche a tarefa com um resumo curto: o que foi criado, arquivos tocados, e a confirmação de
que a doc foi sincronizada.

## Checklist final (cole mentalmente antes de entregar)

- [ ] Model com `company` + `is_deleted` + timestamps
- [ ] Service escopado por companyId; soft delete; campos protegidos no update
- [ ] Routes só validam (Zod) e chamam service; `app.authenticate`; registrada em `app.ts`
- [ ] Imports backend com `.js`
- [ ] DTO/enums em `@app/shared`
- [ ] Front: service → hook → rota → componentes ≤150 linhas; tokens; ConfirmDialog
- [ ] Rota no `App.tsx` + item no menu
- [ ] i18n pt-BR **e** en
- [ ] `docs/reference.md` **e** `docs/index.html` atualizados
- [ ] build verde
