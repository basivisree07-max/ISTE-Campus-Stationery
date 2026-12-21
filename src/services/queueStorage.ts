import { QUEUE_STATUSES, sampleQueue, type QueueStatus, type QueueToken } from '@/src/data/sampleQueue';

export const QUEUE_STORAGE_KEY = 'stationery_queue_items';
export const ACTIVE_TOKEN_STORAGE_KEY = 'stationery_active_token_id';
export const SESSION_STORAGE_KEY = 'stationery_demo_session';
export const QUEUE_UPDATED_EVENT = 'stationery-queue-updated';
const cloneSamples = (): QueueToken[] => sampleQueue.map((token) => ({ ...token }));
const storage = (): Storage | null => typeof window === 'undefined' ? null : window.localStorage;
const sequence = (token: QueueToken) => Number(token.tokenNumber.match(/\d+/)?.[0] || 0);

export function sortQueue(queue: QueueToken[] = []): QueueToken[] {
  return [...queue].sort((a, b) => Number(Boolean(b.priorityApproved)) - Number(Boolean(a.priorityApproved)) || (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0) || sequence(a) - sequence(b));
}

function normalizeQueue(queue: unknown): QueueToken[] {
  if (!Array.isArray(queue)) throw new Error('Queue data must be an array');
  let servingFound = false;
  return sortQueue(queue.filter((item): item is QueueToken => Boolean(item && typeof item === 'object' && 'id' in item && 'tokenNumber' in item))).map((item) => {
    let status = Object.values(QUEUE_STATUSES).includes(item.status) ? item.status : QUEUE_STATUSES.WAITING;
    if (status === QUEUE_STATUSES.SERVING) { if (servingFound) status = QUEUE_STATUSES.WAITING; servingFound = true; }
    return { ...item, status, createdAt: item.createdAt || new Date().toISOString() };
  });
}

export function loadQueue(): QueueToken[] {
  const store = storage();
  if (!store) return cloneSamples();
  try {
    const raw = store.getItem(QUEUE_STORAGE_KEY);
    if (raw === null) { const seeded = normalizeQueue(cloneSamples()); store.setItem(QUEUE_STORAGE_KEY, JSON.stringify(seeded)); return seeded; }
    return normalizeQueue(JSON.parse(raw));
  } catch {
    const recovered = normalizeQueue(cloneSamples());
    try { store.setItem(QUEUE_STORAGE_KEY, JSON.stringify(recovered)); } catch { /* private browsing may deny storage */ }
    return recovered;
  }
}

export function saveQueue(queue: QueueToken[]): QueueToken[] {
  const normalized = normalizeQueue(queue);
  storage()?.setItem(QUEUE_STORAGE_KEY, JSON.stringify(normalized));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(QUEUE_UPDATED_EVENT, { detail: normalized }));
    if (typeof BroadcastChannel !== 'undefined') { const channel = new BroadcastChannel('stationery-queue'); channel.postMessage('updated'); channel.close(); }
  }
  return normalized;
}

export function loadActiveToken(): QueueToken | null {
  const store = storage(); if (!store) return null;
  const id = store.getItem(ACTIVE_TOKEN_STORAGE_KEY);
  const token = id ? loadQueue().find((item) => item.id === id) || null : null;
  if (id && !token) store.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
  return token;
}

export function saveActiveToken(id: string | null): void {
  const store = storage(); if (!store) return;
  if (id) store.setItem(ACTIVE_TOKEN_STORAGE_KEY, id); else store.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
}

export function generateNextTokenNumber(queue: QueueToken[]): string {
  return `ST-${String(Math.max(0, ...queue.map(sequence)) + 1).padStart(3, '0')}`;
}

export function resetQueueStorage(): QueueToken[] { saveActiveToken(null); return saveQueue(cloneSamples()); }

export function getQueueStats(queue: QueueToken[]) {
  return { total: queue.length, waiting: queue.filter((x) => x.status === QUEUE_STATUSES.WAITING).length, serving: queue.filter((x) => x.status === QUEUE_STATUSES.SERVING).length, completed: queue.filter((x) => x.status === QUEUE_STATUSES.COMPLETED).length };
}

export function updateTokenStatus(queue: QueueToken[], id: string, status: QueueStatus): QueueToken[] {
  let next = queue.map((token) => ({ ...token }));
  if (status === QUEUE_STATUSES.SERVING) next = next.map((token) => token.status === QUEUE_STATUSES.SERVING ? { ...token, status: QUEUE_STATUSES.WAITING } : token);
  const now = new Date().toISOString();
  return next.map((token) => token.id !== id ? token : { ...token, status, ...(status === QUEUE_STATUSES.SERVING ? { startedAt: token.startedAt || now } : {}), ...(status === QUEUE_STATUSES.COMPLETED ? { completedAt: now } : {}) });
}

export function callNextToken(queue: QueueToken[]): QueueToken[] {
  const current = queue.find((token) => token.status === QUEUE_STATUSES.SERVING);
  const completed = current ? updateTokenStatus(queue, current.id, QUEUE_STATUSES.COMPLETED) : queue;
  const next = sortQueue(completed).find((token) => token.status === QUEUE_STATUSES.WAITING);
  return next ? updateTokenStatus(completed, next.id, QUEUE_STATUSES.SERVING) : completed;
}

const DEFAULT_MINUTES: Record<string, number> = { Photocopy: 4, Printing: 6, Binding: 12, 'Stationery Purchase': 5, Other: 7 };
function averageFor(queue: QueueToken[], serviceType: string): number {
  const samples = queue.filter((token) => token.serviceType === serviceType && token.startedAt && token.completedAt).map((token) => (Date.parse(token.completedAt!) - Date.parse(token.startedAt!)) / 60000).filter((n) => n > 0 && n < 180);
  return samples.length ? samples.reduce((sum, n) => sum + n, 0) / samples.length : DEFAULT_MINUTES[serviceType] || DEFAULT_MINUTES.Other;
}

export function estimateWaitMinutes(queue: QueueToken[], token: QueueToken | null): number {
  if (!token || token.status !== QUEUE_STATUSES.WAITING) return 0;
  const ordered = sortQueue(queue); const index = ordered.findIndex((item) => item.id === token.id);
  return Math.ceil(ordered.slice(0, Math.max(index, 0)).filter((item) => item.status !== QUEUE_STATUSES.COMPLETED).reduce((sum, item) => sum + averageFor(queue, item.serviceType), 0));
}

export function getQueueInsights(queue: QueueToken[]) {
  const durations = queue.map((token) => (Date.parse(token.completedAt || '') - Date.parse(token.startedAt || '')) / 60000).filter((n) => n > 0 && n < 180);
  const waits = queue.map((token) => (Date.parse(token.startedAt || '') - Date.parse(token.createdAt)) / 60000).filter((n) => n >= 0 && n < 1440);
  const hours = queue.reduce<Record<number, number>>((counts, token) => { const hour = new Date(token.createdAt).getHours(); counts[hour] = (counts[hour] || 0) + 1; return counts; }, {});
  const peak = Object.entries(hours).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
  return { averageWaitMinutes: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null, averageServiceMinutes: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null, peakHour: peak ? `${String(peak[0]).padStart(2, '0')}:00` : '—' };
}

export const maskName = (name: string) => name.split(/\s+/).filter(Boolean).map((part) => `${part[0]}${'*'.repeat(Math.max(1, part.length - 1))}`).join(' ');
export const maskStudentId = (id: string) => id.length < 4 ? '*'.repeat(id.length) : `${id.slice(0, 4)}${'*'.repeat(Math.max(2, id.length - 6))}${id.slice(-2)}`;
