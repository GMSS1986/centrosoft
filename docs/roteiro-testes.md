# Roteiro de Testes — CIGAM Scope Manager (F1 → F5a)

> **Papel deste arquivo:** checklist manual de QA das fases entregues. Marque os itens conforme testa.
> Não descreve arquitetura (isso é `reference.md`/`index.html`) — é um guia de sessão de testes.
> Ao fechar novas fases, acrescente a seção correspondente aqui.

## 0. Preparação

| Passo | Comando / Ação | Esperado |
|---|---|---|
| Subir app | `npm run dev` | server :3000 + client :5173 sobem |
| Abrir | `http://localhost:5173` | tela de login |
| Login | `admin@cigam.seed` / `cigam@2026` | entra no dashboard |
| (se catálogo vazio) Semear | `npm run import-scope -w apps/server` | ~66 módulos / ~1286 rotinas |

Ao longo de tudo:
- [ ] Alternar idioma **pt-BR ↔ en** — nenhum texto aparece como chave crua (ex.: `crm.pipeline`).
- [ ] Todo **excluir** abre o `ConfirmDialog` (nunca remove direto).

---

## 1. F1 — Catálogo (Módulo → Rotina) · menu **Catálogo**

- [ ] Lista mostra os módulos do seed; busca por nome/código funciona.
- [ ] **Novo módulo** — `code` é o 1º campo; salvar com `code` duplicado → erro **409** amigável.
- [ ] Abrir módulo → **Nova rotina** com `scopeType` (padrão/extra), `hours` editável, `stage`, `location` (onsite/remote/**both**), `requiresUser`, `clientResponsible`.
- [ ] Editar `hours` de uma rotina e salvar → persiste ao reabrir.
- [ ] Excluir rotina e módulo (soft delete — some da lista).

## 2. F2 — Importador (seed real)

- [ ] No catálogo, confirmar volume real (dezenas de módulos, centenas de rotinas).
- [ ] Abrir módulos de grupos diferentes (Fiscal, RH, PCP…) → rotinas com horas/etapa preenchidas.
- [ ] (opcional) Rodar `import-scope` de novo → **não duplica** (idempotente por `code`).

## 3. F3 — Base de Conhecimento · menu **Conhecimento**

- [ ] **Modalidades**: criar (nome + perfil-alvo + `MultiSelect` de módulos), editar, excluir.
- [ ] **Perguntas**: criar com `type` (fechada/consultiva), `weight`, **rotina sugerida**, tags; filtro por tipo.
- [ ] **Questionários**:
  - [ ] Criar rascunho, selecionar perguntas (ordem preservada) → status **Rascunho**, versão `—`.
  - [ ] **Publicar** → vira **v1 Publicado**; rascunho original continua editável.
  - [ ] Abrir versão publicada → **somente leitura** (snapshot das perguntas).
  - [ ] Editar rascunho e publicar de novo → **v2**.
  - [ ] Publicar rascunho **sem perguntas** → erro **400**.

## 4. F4 — Contexto Comercial · menu **Comercial**

- [ ] **Parâmetros de Preço**: abre **preenchido** com `199,20 / 199,20 / 20 / 10 / 5`. Editar %GP para `25`, salvar, recarregar → persistiu.
- [ ] **Templates**:
  - [ ] Criar (tipo *Premissas*) → rascunho **v1**.
  - [ ] Editar e salvar → **v2** (versão incrementa); campo **Tipo travado** na edição.
  - [ ] **Finalizar** → vira **Final** e **Vigente**; abre em **somente leitura**.
  - [ ] Criar 2º template do mesmo tipo e Finalizar → o anterior deixa de ser "Vigente" (só um ativo por tipo).
- [ ] **Multiplicadores**: criar (`factor` 1.15), editar, ativar/desativar, excluir.

## 5. F5a — CRM (Pipeline) · menu **CRM**

- [ ] **Board vazio** → aviso + botão **Gerenciar Funil** (não deixa criar oportunidade sem etapa).
- [ ] **Funil**: adicionar etapas (Prospecção → Escopo → Proposta → Ganho). Testar:
  - [ ] **Reordenar** com ↑↓.
  - [ ] Renomear (lápis) e marcar **Ganho 🏆 / Perda ❌**.
  - [ ] Excluir etapa vazia (ok).
- [ ] Board → **Nova Oportunidade** (nome + etapa inicial).
- [ ] **Arrastar** o card entre colunas → etapa muda e persiste (recarregue).
- [ ] Detalhe da oportunidade:
  - [ ] Trocar etapa pelo select → toast de confirmação.
  - [ ] **Adicionar CNPJs** com segmentos **diferentes** (Indústria + Distribuidora) → **aviso multi-segmento** (permite continuar).
  - [ ] Editar e excluir uma unidade.
- [ ] No funil, excluir a etapa **que tem o card** → **bloqueado (409)**.
- [ ] Excluir a oportunidade → some do board; unidades vão junto (cascata).

---

## 6. F6 — Entrevista IA · menu **CRM → oportunidade → Entrevista IA**

> **Pré-requisitos:** questionário **publicado** (F3) com ao menos 1 pergunta **closed**; uma
> **oportunidade** (F5a). Abrir a oportunidade → botão **Entrevista IA**. (Sem questionário publicado
> a tela mostra o aviso de "publique um questionário" — 400 esperado.)

### 6.1 Chat + custo (F6a)
- [ ] Enviar a 1ª mensagem → o agente responde em **streaming**; a mensagem aparece **uma vez** (sem duplicar).
- [ ] Após o 1º turno, o header mostra **`US$ x.xx / 2.00`** (custo acumulado vs teto).
- [ ] Continuar até o custo passar de `2.00` → chat **pausa** com aviso de teto atingido.

### 6.2 Perguntas objetivas — closed sem LLM (F6c)
- [ ] Painel lateral **"Perguntas objetivas"** lista as perguntas `closed`. Responder uma + **Salvar** →
      toast, aparece o **check**, e o **custo no header NÃO sobe** (não chamou a IA).
- [ ] Recarregar a página → a resposta persiste (check permanece).

### 6.3 Contradições (F6c)
- [ ] No chat, afirme algo (ex.: *"temos 3 filiais"*); no turno seguinte, contradiga
      (*"na verdade é matriz única, só 1 filial"*) → surge o card **⚠️ Possível contradição** no chat.

### 6.4 Anexos por resposta (F6c)
- [ ] Numa pergunta objetiva, clicar no **clipe** → escolher um arquivo → chip com o nome do arquivo.
- [ ] Clicar no chip → **baixa** o arquivo. Clicar no **x** → remove (chip some).
- [ ] Tentar um arquivo **> 10 MB** → erro (413).

### 6.5 Escopo em tempo real + auto-preço (F6b + F6c)
- [ ] A cada resposta (formulário ou chat), o painel **"Escopo em construção"** atualiza sozinho.
- [ ] **Para ver rotinas entrarem no escopo:** a pergunta precisa ter **Rotina sugerida**. Configure na
      **Base de Conhecimento → Perguntas** (defina a rotina), **republique** o questionário, refaça a
      entrevista e responda essa pergunta → a rotina aparece no escopo **automaticamente** (soma, não remove).
- [ ] **Montar pelas respostas** = refaz o escopo do zero (reset). **Refinar com IA** = agente precificador
      (busca rotinas no catálogo; **custo entra no teto**).

---

## 7. Transversais

- [ ] **Logout** e login de novo → sessão persiste via token.
- [ ] Recarregar a página em qualquer rota → continua logado.
- [ ] Menu lateral: fixar/desafixar (pin) e navegar por todos os domínios.

---

**Como reportar falhas:** passo (ex.: "4 → Finalizar template") + o que viu vs o esperado + erro do
console do navegador ou do terminal do server, se houver.
