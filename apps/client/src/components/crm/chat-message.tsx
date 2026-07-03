import { Bot, User } from 'lucide-react';

// Bolha de mensagem do chat da entrevista. Assistente à esquerda, usuário à direita.
export function ChatMessage({ role, content }: { role: 'user' | 'assistant'; content: string }) {
  const isUser = role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? 'bg-[var(--accent-light)] text-[var(--accent)]' : 'bg-[var(--surface-light)] text-[var(--text-muted)]'
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={`max-w-[75%] whitespace-pre-wrap rounded-[12px] px-4 py-2.5 text-[0.875rem] leading-relaxed ${
          isUser
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]'
        }`}
      >
        {content || '…'}
      </div>
    </div>
  );
}
