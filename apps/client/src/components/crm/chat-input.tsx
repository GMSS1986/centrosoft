import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';

// Campo de envio do chat: textarea que envia com Enter (Shift+Enter quebra linha).
export function ChatInput({ disabled, onSend }: { disabled: boolean; onSend: (text: string) => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState('');

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <div className="flex items-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
        placeholder={t('interview.inputPlaceholder')}
        disabled={disabled}
        className="max-h-32 flex-1 resize-none rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-[0.875rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)] disabled:opacity-60"
      />
      <button
        onClick={submit}
        disabled={disabled || !text.trim()}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent)] text-white transition-colors hover:opacity-90 disabled:opacity-50"
        title={t('interview.send')}
      >
        <Send className="h-4 w-4" />
      </button>
    </div>
  );
}
