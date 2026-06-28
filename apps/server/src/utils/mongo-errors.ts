// Traduz erro de chave duplicada do Mongo (E11000) num erro 409 com mensagem amigável.
// O error handler central (app.ts) mapeia `statusCode` para o código HTTP.
export function rethrowDuplicate(err: unknown, message: string): never {
  if ((err as { code?: number }).code === 11000) {
    throw Object.assign(new Error(message), { statusCode: 409 });
  }
  throw err;
}
