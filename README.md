# Novo Projeto

Scaffold full-stack (Fastify + MongoDB + React) no padrão Service Layer.

## Rodando

```bash
# 1. Pré-requisitos: Node >= 20 e MongoDB rodando local (mongodb://localhost:27017)
cp .env.example .env        # ajuste JWT_SECRET (min 32 chars) e MONGODB_URI
npm install
npm run dev                 # server :3000 + client :5173
```

Acesse http://localhost:5173. Não há seed: crie a primeira conta via
`POST /api/auth/register` (cria company + admin):

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Admin","email":"admin@teste.com","password":"123456","companyName":"Minha Empresa"}'
```

Depois faça login na tela.

## Documentação

- `docs/reference.md` — fatos técnicos (endpoints, models, env).
- `docs/index.html` — narrativa/arquitetura (abra no navegador).
- `CLAUDE.md` — guia de padrões para desenvolvimento.

## Renomear o projeto

Troque `novo-projeto` (raiz `package.json`) e o escopo `@app/*` se quiser.
