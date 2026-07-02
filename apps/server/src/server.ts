import mongoose from 'mongoose';
import { env } from './config/env.js';
import { buildApp } from './app.js';
import { closeBrowser } from './utils/browser.js';

async function main() {
  // 1. Conecta no MongoDB
  await mongoose.connect(env.MONGODB_URI);
  console.log('[MongoDB] Connected');

  // 2. Sobe o Fastify
  const app = await buildApp();
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  console.log(`[server] rodando na porta ${env.PORT}`);
}

main().catch((err) => {
  console.error('[server] Erro fatal:', err);
  process.exit(1);
});

// Graceful shutdown
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    console.log(`[server] ${signal} recebido, encerrando...`);
    await closeBrowser();
    await mongoose.disconnect();
    process.exit(0);
  });
}
