import crypto from 'node:crypto';
import { env } from '../config/env.js';

// Criptografia simétrica para campos sensíveis (tokens de canal, chaves de IA, OAuth).
// Padrão do projeto: encrypt no save, decrypt no find. Chave = JWT_SECRET (32 bytes exatos).
const ALGO = 'aes-256-gcm';
const KEY = crypto.createHash('sha256').update(env.JWT_SECRET).digest(); // 32 bytes

export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

export function decrypt(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(':');
  if (!ivHex || !tagHex || !dataHex) return payload; // não criptografado — retorna como está
  const decipher = crypto.createDecipheriv(ALGO, KEY, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}
