import type { ScopeType, BreakdownItem, ScopeTotals } from '@app/shared';
import { getBrowser } from '../utils/browser.js';

// Geração do PDF da proposta a partir do snapshot congelado (F5c). A montagem do HTML é uma
// função PURA (testável sem browser); a renderização usa o Chromium singleton (Puppeteer).

// Só os campos lidos pelo template — estrutural, aceita o doc Mongoose (routine é ObjectId lá).
interface ProposalForPdf {
  name: string;
  version: number;
  lines: Array<{ code: string; name: string; scopeType: ScopeType; hours: number }>;
  breakdown: BreakdownItem[];
  totals: ScopeTotals;
  templatesSnapshot: Array<{ kind: string; title: string; body: string }>;
}

interface PdfContext {
  companyName: string;
  clientName: string;
}

const brl = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
const hrs = (n: number) => `${new Intl.NumberFormat('pt-BR').format(n)} h`;

// Escapa texto para HTML (title/body dos templates vêm do usuário).
const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const nl2br = (s: string) => esc(s).replace(/\n/g, '<br/>');

const TEMPLATE_LABEL: Record<string, string> = {
  premissas: 'Premissas',
  nao_escopo: 'Não faz parte do escopo',
  cliente_padrao: 'Cliente padrão',
};

export function renderProposalHtml(scope: ProposalForPdf, ctx: PdfContext): string {
  const lines = scope.lines
    .map(
      (l) => `<tr>
        <td>${esc(l.code)}</td>
        <td>${esc(l.name)}</td>
        <td class="center">${l.scopeType === 'extra' ? 'Extra' : 'Padrão'}</td>
        <td class="right">${hrs(l.hours)}</td>
      </tr>`,
    )
    .join('');

  const breakdown = scope.breakdown
    .map(
      (b) => `<tr>
        <td>${esc(b.label)}${b.detail ? `<span class="detail"> — ${esc(b.detail)}</span>` : ''}</td>
        <td class="right">${b.origin === 'hours' ? hrs(b.value) : brl(b.value)}</td>
      </tr>`,
    )
    .join('');

  const templates = scope.templatesSnapshot
    .map(
      (t) => `<section class="block">
        <h3>${esc(t.title || TEMPLATE_LABEL[t.kind] || t.kind)}</h3>
        <p>${nl2br(t.body)}</p>
      </section>`,
    )
    .join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2933; margin: 0; padding: 40px; font-size: 12px; }
  header { border-bottom: 3px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; }
  header .company { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #52606d; }
  header h1 { font-size: 22px; margin: 6px 0 2px; }
  header .client { font-size: 13px; color: #3e4c59; }
  header .meta { font-size: 11px; color: #7b8794; margin-top: 4px; }
  h2 { font-size: 14px; margin: 28px 0 10px; color: #2563eb; border-bottom: 1px solid #e4e7eb; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
  th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #7b8794; border-bottom: 1px solid #cbd2d9; padding: 6px 8px; }
  td { padding: 6px 8px; border-bottom: 1px solid #f0f2f5; }
  .right { text-align: right; }
  .center { text-align: center; }
  .detail { color: #9aa5b1; font-size: 10px; }
  .total-row td { font-weight: 700; font-size: 14px; border-top: 2px solid #2563eb; border-bottom: none; padding-top: 10px; }
  .total-row .right { color: #2563eb; }
  .block { margin-top: 16px; }
  .block h3 { font-size: 12px; margin: 0 0 4px; color: #323f4b; }
  .block p { margin: 0; color: #52606d; line-height: 1.5; }
  footer { margin-top: 40px; font-size: 10px; color: #9aa5b1; text-align: center; }
</style>
</head>
<body>
  <header>
    <div class="company">${esc(ctx.companyName)}</div>
    <h1>Proposta comercial</h1>
    <div class="client">${esc(ctx.clientName)}</div>
    <div class="meta">${esc(scope.name)} · versão ${scope.version}</div>
  </header>

  <h2>Escopo</h2>
  <table>
    <thead><tr><th>Código</th><th>Rotina</th><th class="center">Tipo</th><th class="right">Horas</th></tr></thead>
    <tbody>${lines || '<tr><td colspan="4">Nenhuma rotina no escopo.</td></tr>'}</tbody>
  </table>

  <h2>Investimento</h2>
  <table>
    <tbody>
      ${breakdown}
      <tr class="total-row"><td>Total da proposta</td><td class="right">${brl(scope.totals.value)}</td></tr>
    </tbody>
  </table>

  ${templates ? `<h2>Condições</h2>${templates}` : ''}

  <footer>Documento gerado pelo CIGAM Scope Manager.</footer>
</body>
</html>`;
}

export async function generateProposalPdf(scope: ProposalForPdf, ctx: PdfContext): Promise<Buffer> {
  const html = renderProposalHtml(scope, ctx);
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: 'load' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', bottom: '0', left: '0', right: '0' },
    });
    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}
