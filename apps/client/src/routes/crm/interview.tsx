import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';
import { useInterview } from '@/hooks/use-interview';
import { streamInterviewMessage } from '@/services/interview.service';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Spinner } from '@/components/shared/spinner';
import { ChatMessage, ContradictionNote } from '@/components/crm/chat-message';
import { ChatInput } from '@/components/crm/chat-input';
import { ClosedQuestionsPanel } from '@/components/crm/closed-questions-panel';
import { InterviewScopePanel } from '@/components/crm/interview-scope-panel';

type Msg = { role: 'user' | 'assistant'; content: string; kind?: 'contradiction' };

// Entrevista IA (F6a): chat com o agente entrevistador (streaming) sobre a oportunidade.
// As respostas estruturadas são gravadas no backend; aqui fica a conversa + custo acumulado.
export function InterviewPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: interview, isLoading, isError, error } = useInterview(id);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [live, setLive] = useState('');
  const [sending, setSending] = useState(false);
  const [cost, setCost] = useState(0);
  const [ceilingUsd, setCeilingUsd] = useState(0);
  const [ceilingReached, setCeilingReached] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef(''); // texto em streaming do turno atual (fonte da verdade no flush)

  useEffect(() => {
    if (interview && !hydrated) {
      setMessages(interview.messages.map((m) => ({ role: m.role, content: m.content })));
      setCost(interview.costUsd);
      setHydrated(true);
    }
  }, [interview, hydrated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, live]);

  const send = (text: string) => {
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    liveRef.current = '';
    setLive('');
    setSending(true);
    streamInterviewMessage(id, text, (ev) => {
      if (ev.type === 'delta') {
        liveRef.current += ev.text ?? '';
        setLive(liveRef.current);
      } else if (ev.type === 'contradiction') {
        setMessages((msgs) => [...msgs, { role: 'assistant', content: ev.message ?? '', kind: 'contradiction' }]);
      } else if (ev.type === 'done') {
        // Flush do turno: lê do ref (evita setState aninhado / duplicação em StrictMode).
        const finalText = liveRef.current;
        liveRef.current = '';
        setLive('');
        if (finalText) setMessages((msgs) => [...msgs, { role: 'assistant', content: finalText }]);
        if (typeof ev.costUsd === 'number') setCost(ev.costUsd);
        if (typeof ev.ceilingUsd === 'number') setCeilingUsd(ev.ceilingUsd);
        setCeilingReached(!!ev.ceilingReached);
        setSending(false);
        qc.invalidateQueries({ queryKey: ['interview', id] });
        qc.invalidateQueries({ queryKey: ['proposal-scopes'] }); // auto-preço após respostas do chat
        qc.invalidateQueries({ queryKey: ['interview-questions', id] }); // respostas gravadas pelo agente
      } else if (ev.type === 'error') {
        toast.error(ev.message || t('common.error'));
        liveRef.current = '';
        setLive('');
        setSending(false);
      }
    }).catch(() => {
      toast.error(t('common.error'));
      setSending(false);
    });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <FormPageHeader
        eyebrow={t('crm.pipeline')}
        title={`${t('interview.title')} · US$ ${cost.toFixed(2)}${ceilingUsd ? ` / ${ceilingUsd.toFixed(2)}` : ''}`}
        backLabel={t('common.back')}
        onBack={() => navigate(`/crm/opportunities/${id}`)}
      />

      {isError ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 text-[0.875rem] text-[var(--text-muted)]">
          {(error as { response?: { data?: { error?: string } } })?.response?.data?.error || t('interview.notReady')}
        </div>
      ) : (
        <div className="flex flex-col gap-5 lg:flex-row">
          <div className="flex h-[calc(100vh-220px)] flex-col overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--background)] shadow-[var(--shadow-card)] lg:flex-1">
            {ceilingReached && (
              <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--accent-light)] px-4 py-2 text-[0.8125rem] text-[var(--text-primary)]">
                <AlertTriangle className="h-4 w-4 text-[var(--warning,var(--accent))]" /> {t('interview.ceilingReached')}
              </div>
            )}
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
              {messages.map((m, i) =>
                m.kind === 'contradiction' ? (
                  <ContradictionNote key={i} text={m.content} />
                ) : (
                  <ChatMessage key={i} role={m.role} content={m.content} />
                ),
              )}
              {live && <ChatMessage role="assistant" content={live} />}
              <div ref={endRef} />
            </div>
            <ChatInput disabled={sending || ceilingReached} onSend={send} />
          </div>
          <div className="lg:w-96 lg:shrink-0 lg:overflow-y-auto" style={{ maxHeight: 'calc(100vh - 220px)' }}>
            <ClosedQuestionsPanel opportunityId={id} />
            <InterviewScopePanel opportunityId={id} />
          </div>
        </div>
      )}
    </div>
  );
}
