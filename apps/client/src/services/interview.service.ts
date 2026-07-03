import { api } from './api';
import type { AnswerDTO, InterviewDTO, InterviewQuestionDTO, ProposalScopeDTO } from '@app/shared';

export interface InterviewEvent {
  type: 'delta' | 'answer' | 'done' | 'error' | 'contradiction';
  text?: string;
  questionId?: string;
  costUsd?: number;
  ceilingUsd?: number;
  ceilingReached?: boolean;
  message?: string;
}

export const interviewApi = {
  async get(opportunityId: string): Promise<InterviewDTO> {
    const { data } = await api.get<InterviewDTO>(`/interviews/${opportunityId}`);
    return data;
  },
  // Monta/atualiza o escopo rascunho a partir das respostas capturadas (F6b determinístico).
  async buildScope(opportunityId: string): Promise<ProposalScopeDTO> {
    const { data } = await api.post<ProposalScopeDTO>(`/interviews/${opportunityId}/build-scope`);
    return data;
  },
  // Refina o escopo com o agente LLM precificador (busca de rotinas + multiplicadores).
  async priceScope(opportunityId: string): Promise<ProposalScopeDTO> {
    const { data } = await api.post<ProposalScopeDTO>(`/interviews/${opportunityId}/price`);
    return data;
  },
  // Perguntas do questionário + estado de resposta (formulário objetivo — perguntas closed).
  async listQuestions(opportunityId: string): Promise<InterviewQuestionDTO[]> {
    const { data } = await api.get<InterviewQuestionDTO[]>(`/interviews/${opportunityId}/questions`);
    return data;
  },
  // Captura determinística de uma resposta closed (sem LLM).
  async saveAnswer(opportunityId: string, questionId: string, value: string): Promise<AnswerDTO> {
    const { data } = await api.post<AnswerDTO>(`/interviews/${opportunityId}/answer`, { questionId, value });
    return data;
  },
  // Anexa um arquivo à resposta de uma pergunta (F6c — multipart).
  async uploadAttachment(opportunityId: string, questionId: string, file: File): Promise<{ key: string; name: string; attachments: string[] }> {
    const fd = new FormData();
    fd.append('file', file);
    const { data } = await api.post(`/interviews/${opportunityId}/answer/${questionId}/attachment`, fd);
    return data;
  },
  async deleteAttachment(opportunityId: string, key: string): Promise<{ ok: boolean; attachments: string[] }> {
    const { data } = await api.delete(`/interviews/${opportunityId}/attachment/${encodeURIComponent(key)}`);
    return data;
  },
  // Download autenticado (blob → objectURL), já que o GET exige o header Authorization.
  async downloadAttachment(opportunityId: string, key: string, name: string): Promise<void> {
    const { data } = await api.get(`/interviews/${opportunityId}/attachment/${encodeURIComponent(key)}/download`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(data as Blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// Nome exibido de um anexo a partir da key `<uuid>__<nome>`.
export function attachmentName(key: string): string {
  const i = key.indexOf('__');
  return i >= 0 ? key.slice(i + 2) : key;
}

// Envia uma mensagem e consome a resposta do agente por SSE (fetch + reader — EventSource não
// permite header Authorization). Cada objeto `data:` é entregue em onEvent.
export async function streamInterviewMessage(
  opportunityId: string,
  message: string,
  onEvent: (ev: InterviewEvent) => void,
): Promise<void> {
  const base = import.meta.env.VITE_API_URL || '/api';
  const token = localStorage.getItem('auth_token');
  const res = await fetch(`${base}/interviews/${opportunityId}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ message }),
  });

  if (!res.ok || !res.body) {
    let msg = 'Erro na entrevista';
    try {
      msg = (await res.json()).error || msg;
    } catch {
      /* resposta não-JSON */
    }
    onEvent({ type: 'error', message: msg });
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';
    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith('data:')) continue;
      try {
        onEvent(JSON.parse(line.slice(5).trim()) as InterviewEvent);
      } catch {
        /* ignora chunk malformado */
      }
    }
  }
}
