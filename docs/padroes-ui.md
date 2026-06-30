# Padrões de UI/UX — decisões acordadas

> Convenções de interface que emergem da revisão das telas. Cada padrão tem: **estado atual**,
> **padrão acordado** e **impacto** (o que muda quando for implementado).
> **Status:** 🟡 a confirmar · ✅ aprovado · 🔧 implementado.
> Padrão que virar regra inegociável é promovido para `CLAUDE.md` (Frontend) — só com OK.

Origem: revisão da tela `/catalog` (F1). **Padrão de telas finalizado** — biblioteca canônica
documentada em P3; inventário completo dos componentes em `docs/reference.md` (§ Telas-padrão).

### Referências visuais (`docs/assets/`)

| Imagem | O que mostra |
|---|---|
| `assets/padrao-de-tela.png` | Layout-referência da tela-padrão (lista/form) |
| `assets/menu-lista.png` | Rail lateral + composição da tela de lista |
| `assets/catalogo-tela.png` | Tela do Catálogo (F1) já migrada para a biblioteca shared |
| `assets/logo.svg` | Logo de marca (reservada ao `LogoSlot` da sidebar) |

---

## P1 — Sem modais; formulário em página inteira 🔧 implementado

**Padrão:** nada de modal. O formulário é uma **tela própria de página inteira** (rota dedicada
que substitui a lista) — não popup, não painel lateral. Aplica-se a **todas as telas** do projeto.

**Como ficou:**
- `components/catalog/catalog-modal.tsx` removido.
- Rotas de formulário (página inteira), registradas em `App.tsx`:
  - `/catalog/modules/new` · `/catalog/modules/:id/edit`
  - `/catalog/modules/:moduleId` (drill-down) · `/catalog/modules/:moduleId/routines/new` · `/catalog/routines/:id/edit`
  - `/sectors/new` · `/sectors/:id/edit` (tela-referência do padrão shared)
- Cards/headers **navegam** para essas rotas (sem estado `editing`). Cancelar/salvar volta à lista.

---

## P2 — `código` em todas as entidades, obrigatório, único, 1º campo 🔧 implementado

**Padrão:** toda entidade do catálogo tem `code`, **obrigatório**, **único por empresa**, e é o
**1º campo** do formulário (antes do nome).

**Como ficou:**
- **Models:** `code` required em `module.ts`, `routine.ts`. Índice composto
  `{ company, code }` único, parcial em `is_deleted: false`, nos dois.
- **Services:** violação do índice único é traduzida para **409** via `utils/mongo-errors.ts`.
- **Forms:** `code` como 1º campo em `ModuleForm`/`RoutineForm`.
- **Shared/reference.md:** DTOs e tabela de models atualizados.

---

## P3 — Biblioteca de telas-padrão (`components/shared/`) 🔧 implementado

**Padrão:** toda tela nova é composta a partir de blocos reutilizáveis em `components/shared/` —
não se recria layout do zero. Tela-referência viva: `routes/sectors/` (dados **mock**, vitrine do
padrão, sem backend).

**Dois esqueletos:**
- **Lista:** `PageHeader` → `FilterBar` → `DataTable` → `ConfirmDialog`.
- **Formulário:** `FormPageHeader` → grade `md:grid-cols-2` de `Field`/`Toggle` → `FormFooter` → `TipNote`.

**Casca:** `DashboardLayout` (rail lateral colapsável/fixável + `Topbar` + `<Outlet>`). O slot de
logo da sidebar (`LogoSlot`) é placeholder reservado para a logo definitiva.

**Controles de form:** `Field` (input), `SelectField` (select), `TextareaField` (textarea) — todos
no mesmo visual outlined — e `Toggle`. Carregamento via `Spinner`. Drill-down: `PageHeader` aceita `back`.

**Drill-down explícito (pai → filhos):** quando uma linha leva a uma sub-lista (ex.: Módulo → Rotinas),
o `DataTable` expõe `onView` (+`viewTitle`) — ícone `ListTree` antes de editar/excluir — e o
`FormPageHeader` aceita `action` (botão à direita, ex.: "Ver rotinas" na edição do módulo). Assim o
acesso aos filhos não depende só do nome clicável.

**Nota:** o Catálogo (`components/catalog/`) já foi **migrado** para a biblioteca — listas em
`PageHeader`+`FilterBar`+`DataTable`, forms em `Field`/`SelectField`/`TextareaField`+`FormFooter`.

---

## Resumo

| Padrão | Status |
|---|---|
| P1 — formulário em página inteira (sem modal) | 🔧 implementado |
| P2 — `code` em todas, obrigatório, único, 1º campo | 🔧 implementado |
| P3 — biblioteca de telas-padrão em `components/shared/` | 🔧 implementado |
