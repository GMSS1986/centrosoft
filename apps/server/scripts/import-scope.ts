/**
 * F2 — Importação do escopo CIGAM (estágio 2 de 2).
 *
 * Lê o JSON gerado por `extract-scope.ps1` e popula o catálogo (Module/Routine)
 * no MongoDB, escopado por uma empresa-alvo "CIGAM (seed)" (criada se não existir).
 *
 * Bootstrap único, NÃO é feature do produto. Conservador por padrão: se já existe
 * Módulo/Rotina com o `code` gerado, PULA (não sobrescreve edições manuais).
 * Idempotente por `code`. Use `--force` para zerar a empresa-alvo e reimportar.
 *
 * Uso (a partir de apps/server):
 *   tsx --env-file=../../.env scripts/import-scope.ts
 *   tsx --env-file=../../.env scripts/import-scope.ts --force
 */
import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { Company, Module, Routine, User } from '../src/models/index.js';
import { hashPassword } from '../src/utils/password.js';

const SEED_COMPANY_NAME = 'CIGAM (seed)';
// Login de acesso ao seed (a empresa nasce sem usuário; sem isso não há como ver os dados na UI).
const SEED_USER_EMAIL = 'admin@cigam.seed';
const SEED_USER_PASSWORD = 'cigam@2026';
const force = process.argv.includes('--force');

interface ScopeModule {
  name: string;
  functionalArea: string;
}
interface ScopeRoutine {
  module: string;
  name: string;
  scopeType: 'standard' | 'extra';
  stage: string;
  location: string;
  requiresUser: boolean;
  hours: number;
}
interface ScopeData {
  generatedFrom: string;
  modules: ScopeModule[];
  routines: ScopeRoutine[];
}

const pad3 = (n: number) => String(n).padStart(3, '0');

async function main() {
  const dataUrl = new URL('./.seed/scope-data.json', import.meta.url);
  let data: ScopeData;
  try {
    data = JSON.parse(readFileSync(dataUrl, 'utf-8')) as ScopeData;
  } catch {
    console.error('[import-scope] Não achei scripts/.seed/scope-data.json.');
    console.error('Rode antes a extração: pwsh apps/server/scripts/extract-scope.ps1');
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI);
  console.log('[import-scope] MongoDB conectado');

  // Empresa-alvo do seed (cria se não existir).
  let company = await Company.findOne({ name: SEED_COMPANY_NAME });
  if (!company) {
    company = await Company.create({ name: SEED_COMPANY_NAME });
    console.log(`[import-scope] empresa "${SEED_COMPANY_NAME}" criada (${company._id})`);
  } else {
    console.log(`[import-scope] empresa "${SEED_COMPANY_NAME}" encontrada (${company._id})`);
  }
  const companyId = company._id;

  // Usuário de acesso ao seed (cria se não existir) — permite logar e ver o catálogo.
  let seedUser = await User.findOne({ email: SEED_USER_EMAIL });
  if (!seedUser) {
    seedUser = await User.create({
      name: 'Admin CIGAM (seed)',
      email: SEED_USER_EMAIL,
      passwordHash: hashPassword(SEED_USER_PASSWORD),
      role: 'admin',
      company: companyId,
    });
    console.log(`[import-scope] usuário de acesso criado: ${SEED_USER_EMAIL}`);
  } else {
    console.log(`[import-scope] usuário de acesso: ${SEED_USER_EMAIL} (já existia)`);
  }

  if (force) {
    const rt = await Routine.deleteMany({ company: companyId });
    const md = await Module.deleteMany({ company: companyId });
    console.log(`[import-scope] --force: removidos ${md.deletedCount} módulos / ${rt.deletedCount} rotinas`);
  }

  // 1) Módulos — ordenados por nome -> code MOD-NNN. Conservador: pula os que já existem.
  const sortedModules = [...data.modules].sort((a, b) => a.name.localeCompare(b.name));
  const moduleCodeByName = new Map<string, string>();
  const moduleIdByName = new Map<string, mongoose.Types.ObjectId>();
  let modCreated = 0;
  let modSkipped = 0;

  for (let i = 0; i < sortedModules.length; i++) {
    const m = sortedModules[i];
    const code = `MOD-${pad3(i + 1)}`;
    moduleCodeByName.set(m.name, code);

    const existing = await Module.findOne({ company: companyId, code });
    if (existing) {
      moduleIdByName.set(m.name, existing._id as mongoose.Types.ObjectId);
      modSkipped++;
      continue;
    }
    const created = await Module.create({
      company: companyId,
      name: m.name,
      code,
      functionalArea: m.functionalArea ?? '',
      prereqs: [],
    });
    moduleIdByName.set(m.name, created._id as mongoose.Types.ObjectId);
    modCreated++;
  }

  // 2) Rotinas — code MOD-NNN-Rnnn sequencial dentro do módulo. Conservador.
  const seqByModule = new Map<string, number>();
  let rtCreated = 0;
  let rtSkipped = 0;
  let rtOrphan = 0;

  for (const r of data.routines) {
    const moduleCode = moduleCodeByName.get(r.module);
    const moduleId = moduleIdByName.get(r.module);
    if (!moduleCode || !moduleId) {
      rtOrphan++;
      continue;
    }
    const seq = (seqByModule.get(r.module) ?? 0) + 1;
    seqByModule.set(r.module, seq);
    const code = `${moduleCode}-R${pad3(seq)}`;

    const existing = await Routine.findOne({ company: companyId, code });
    if (existing) {
      rtSkipped++;
      continue;
    }
    await Routine.create({
      company: companyId,
      module: moduleId,
      code,
      name: r.name,
      scopeType: r.scopeType,
      stage: r.stage,
      location: r.location,
      requiresUser: r.requiresUser,
      hours: r.hours,
    });
    rtCreated++;
  }

  console.log('—'.repeat(48));
  console.log(`Fonte:    ${data.generatedFrom}`);
  console.log(`Módulos:  ${modCreated} criados, ${modSkipped} pulados (já existiam)`);
  console.log(`Rotinas:  ${rtCreated} criadas, ${rtSkipped} puladas (já existiam)` + (rtOrphan ? `, ${rtOrphan} órfãs ignoradas` : ''));
  console.log(`Empresa:  ${SEED_COMPANY_NAME} (${companyId})`);
  console.log(`Login:    ${SEED_USER_EMAIL} / ${SEED_USER_PASSWORD}`);
  console.log('—'.repeat(48));

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('[import-scope] erro:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
