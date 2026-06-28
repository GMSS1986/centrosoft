#!/usr/bin/env node
// Sobe server (3000) + client (5173). Mata as portas antes pra evitar conflito.
// Multiplataforma (Windows / Linux / macOS).
import { spawn, spawnSync } from 'node:child_process';

const PORTS = [3000, 5173];
const isWin = process.platform === 'win32';

function killPort(port) {
  if (isWin) {
    // netstat lista conexões; pega o PID na coluna final das linhas LISTENING.
    const out = spawnSync('netstat', ['-ano'], { encoding: 'utf8' }).stdout || '';
    const pids = new Set();
    for (const line of out.split('\n')) {
      if (line.includes(`:${port}`) && line.includes('LISTENING')) {
        const pid = line.trim().split(/\s+/).pop();
        if (pid && pid !== '0') pids.add(pid);
      }
    }
    for (const pid of pids) {
      spawnSync('taskkill', ['/PID', pid, '/F'], { stdio: 'ignore' });
    }
  } else {
    const out = spawnSync('lsof', ['-ti', `:${port}`], { encoding: 'utf8' }).stdout || '';
    for (const pid of out.split('\n').map((s) => s.trim()).filter(Boolean)) {
      spawnSync('kill', ['-9', pid], { stdio: 'ignore' });
    }
  }
}

console.log('[dev] matando portas 3000 e 5173...');
for (const port of PORTS) killPort(port);

const children = [];

function run(label, workspace) {
  console.log(`[dev] subindo ${label}...`);
  // stdin como 'ignore' (não 'inherit'): tsx watch e vite ambos escutam stdin
  // para atalhos interativos; se herdarem o MESMO stdin do console, um recebe
  // EOF e encerra silenciosamente. Mantemos stdout/stderr herdados.
  const stdio = ['ignore', 'inherit', 'inherit'];
  // No Windows, npm é um .cmd e precisa de shell; passamos o comando como string
  // única (sem array de args) para evitar o DeprecationWarning DEP0190.
  const child = isWin
    ? spawn(`npm run dev -w ${workspace}`, { stdio, shell: true })
    : spawn('npm', ['run', 'dev', '-w', workspace], { stdio });
  child.on('exit', (code) => {
    cleanup();
    process.exit(code ?? 0);
  });
  children.push(child);
}

function cleanup() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on('SIGINT', () => {
  cleanup();
  process.exit(0);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(0);
});

run('server', 'apps/server');
run('client', 'apps/client');
