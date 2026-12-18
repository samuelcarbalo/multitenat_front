import type { Message } from '../types/chat';

const keyFor = (conversationId: string) => `chever.chat.outbox.${conversationId}`;

function isOutboxMessage(value: unknown): value is Message {
  if (!value || typeof value !== 'object') return false;
  const item = value as Message;
  return typeof item.id === 'string' && typeof item.body === 'string' && typeof item.created_at === 'string';
}

/** Mensajes que no llegaron al servidor. Se guardan en esta pestaña. */
export function loadOutbox(conversationId: string): Message[] {
  if (typeof sessionStorage === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(keyFor(conversationId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isOutboxMessage).map((item) => ({ ...item, status: 'error' as const }));
  } catch {
    return [];
  }
}

export function saveOutbox(conversationId: string, messages: Message[]) {
  if (typeof sessionStorage === 'undefined') return;
  const keep = messages.filter((item) => item.status === 'sending' || item.status === 'error');
  const key = keyFor(conversationId);
  if (!keep.length) {
    sessionStorage.removeItem(key);
    return;
  }
  sessionStorage.setItem(key, JSON.stringify(keep));
}
