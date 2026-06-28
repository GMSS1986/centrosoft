import { Lightbulb } from 'lucide-react';

// Linha de dica informativa abaixo do formulário.
export function TipNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 flex items-center gap-2 text-[0.8125rem] text-[var(--info)]">
      <Lightbulb className="h-4 w-4" />
      {children}
    </p>
  );
}
