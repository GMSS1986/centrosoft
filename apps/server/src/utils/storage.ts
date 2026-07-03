import { createReadStream } from 'node:fs';
import { mkdir, unlink, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { env } from '../config/env.js';

// Storage de anexos (F6c). Implementação local em dev — dir resolvido a partir do cwd do server
// (`UPLOAD_DIR`, default `uploads`). Layout: <base>/<company>/<opportunity>/<key>. A `key` é
// `<uuid>__<nome-sanitizado>`: o uuid evita colisão/adivinhação; o nome preserva o rótulo exibido.
// Trocável por S3 em prod mantendo esta mesma interface.

const baseDir = path.resolve(env.UPLOAD_DIR);

// Só letras/números/._- no nome exibido; sem separadores de caminho (anti path-traversal).
function sanitize(name: string): string {
  const base = path.basename(name).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
  return base.slice(0, 120) || 'arquivo';
}

// Uma key válida é exatamente `<uuid>__<nome-sanitizado>` — rejeita qualquer coisa fora disso.
const KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}__[A-Za-z0-9._-]+$/;
export function isValidKey(key: string): boolean {
  return KEY_RE.test(key);
}

// Nome exibido a partir da key (parte após o uuid).
export function displayName(key: string): string {
  const i = key.indexOf('__');
  return i >= 0 ? key.slice(i + 2) : key;
}

function absPath(companyId: string, opportunityId: string, key: string): string {
  if (!isValidKey(key)) throw Object.assign(new Error('Anexo inválido'), { statusCode: 400 });
  return path.join(baseDir, companyId, opportunityId, key);
}

export const storage = {
  // Grava o buffer e devolve a key a guardar em Answer.attachments.
  async save(companyId: string, opportunityId: string, originalName: string, buffer: Buffer): Promise<string> {
    const key = `${randomUUID()}__${sanitize(originalName)}`;
    const dir = path.join(baseDir, companyId, opportunityId);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, key), buffer);
    return key;
  },

  // Stream de leitura para download; lança 404 se o arquivo sumiu do disco.
  async readStream(companyId: string, opportunityId: string, key: string) {
    const p = absPath(companyId, opportunityId, key);
    await stat(p).catch(() => {
      throw Object.assign(new Error('Anexo não encontrado'), { statusCode: 404 });
    });
    return createReadStream(p);
  },

  // Remove do disco (ignora se já não existe).
  async remove(companyId: string, opportunityId: string, key: string): Promise<void> {
    await unlink(absPath(companyId, opportunityId, key)).catch(() => {});
  },
};
