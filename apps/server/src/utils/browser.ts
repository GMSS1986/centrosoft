import puppeteer, { type Browser } from 'puppeteer';

// Browser singleton — lança UMA instância do Chromium (lazy) e reaproveita entre requisições.
// Lançar por request é lento/pesado. Fechado no graceful shutdown (server.ts).

let browserPromise: Promise<Browser> | null = null;

export function getBrowser(): Promise<Browser> {
  if (!browserPromise) {
    browserPromise = puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browserPromise;
}

export async function closeBrowser(): Promise<void> {
  if (!browserPromise) return;
  const browser = await browserPromise;
  browserPromise = null;
  await browser.close();
}
