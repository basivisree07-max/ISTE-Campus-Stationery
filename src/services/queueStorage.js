import { QUEUE_STATUSES, sampleQueue } from '../data/sampleQueue';

export const QUEUE_STORAGE_KEY = 'stationery_queue_items';
export const ACTIVE_TOKEN_STORAGE_KEY = 'stationery_active_token_id';
export const QUEUE_UPDATED_EVENT = 'stationery-queue-updated';

const cloneSamples = () => sampleQueue.map((token) => ({ ...token }));
const storage = () => (typeof window === 'undefined' ? null : window.localStorage);

export function sortQueue(queue = []) {
  const sequence = (token) => Number(String(token.tokenNumber || '').match(/\d+/)?.[0] || 0);
  return [...queue].sort((a, b) => {
    const aTime = Date.parse(a.createdAt) || 0;
    const bTime = Date.parse(b.createdAt) || 0;
    return Number(Boolean(b.priorityApproved)) - Number(Boolean(a.priorityApproved)) || aTime - bTime || sequence(a) - sequence(b);
  });
}

export function getQueueStats(queue = []) {
  return {
    total: queue.length,
    waiting: queue.filter((item) => item.status === QUEUE_STATUSES.WAITING).length,
    serving: queue.filter((item) => item.status === QUEUE_STATUSES.SERVING).length,
    completed: queue.filter((item) => item.status === QUEUE_STATUSES.COMPLETED).length,
  };
}

export function getQueueInsights(queue = []) {
  const duration = queue.map((item) => (Date.parse(item.completedAt) - Date.parse(item.startedAt)) / 60000).filter((value) => Number.isFinite(value) && value > 0 && value < 180);
  const waits = queue.map((item) => (Date.parse(item.startedAt) - Date.parse(item.createdAt)) / 60000).filter((value) => Number.isFinite(value) && value >= 0 && value < 1440);
  const hours = queue.reduce((result, item) => { const date = new Date(item.createdAt); if (!Number.isNaN(date.valueOf())) { const hour = date.getHours(); result[hour] = (result[hour] || 0) + 1; } return result; }, {});
  const peak = Object.entries(hours).sort((a, b) => b[1] - a[1])[0];
  return { averageWaitMinutes: waits.length ? Math.round(waits.reduce((sum, value) => sum + value, 0) / waits.length) : null, averageServiceMinutes: duration.length ? Math.round(duration.reduce((sum, value) => sum + value, 0) / duration.length) : null, peakHour: peak ? `${String(peak[0]).padStart(2, '0')}:00` : '—' };
}

export function loadQueue() {
  const store = storage();
  if (!store) return cloneSamples();
  try {
    const raw = store.getItem(QUEUE_STORAGE_KEY);
    if (raw === null) {
      const seeded = normalizeQueue(cloneSamples());
      store.setItem(QUEUE_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Queue data must be an array');
    return normalizeQueue(parsed);
  } catch {
    const recovered = normalizeQueue(cloneSamples());
    try { store.setItem(QUEUE_STORAGE_KEY, JSON.stringify(recovered)); } catch { /* storage can be disabled */ }
    return recovered;
  }
}

function normalizeQueue(queue) {
  const valid = queue.filter((item) => item && typeof item === 'object' && item.id && item.tokenNumber);
  let servingSeen = false;
  return sortQueue(valid).map((item) => {
    let status = Object.values(QUEUE_STATUSES).includes(item.status) ? item.status : QUEUE_STATUSES.WAITING;
    if (status === QUEUE_STATUSES.SERVING) {
      if (servingSeen) status = QUEUE_STATUSES.WAITING;
      servingSeen = true;
    }
    return { ...item, status, createdAt: item.createdAt || new Date().toISOString() };
  });
}

export function saveQueue(queue) {
  const normalized = normalizeQueue(queue);
  const store = storage();
  if (store) store.setItem(QUEUE_STORAGE_KEY, JSON.stringify(normalized));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(QUEUE_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function loadActiveToken() {
  const store = storage();
  if (!store) return null;
  const tokenId = store.getItem(ACTIVE_TOKEN_STORAGE_KEY);
  const token = tokenId ? loadQueue().find((item) => item.id === tokenId) || null : null;
  if (tokenId && !token) store.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
  return token;
}

export function saveActiveToken(tokenId) {
  const store = storage();
  if (!store) return;
  if (tokenId) store.setItem(ACTIVE_TOKEN_STORAGE_KEY, tokenId);
  else store.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
}

export function generateNextTokenNumber(queue = []) {
  const used = queue.map((item) => Number(String(item.tokenNumber || '').match(/\d+/)?.[0])).filter(Number.isFinite);
  const next = Math.max(0, ...used) + 1;
  return `ST-${String(next).padStart(3, '0')}`;
}

export function resetQueueStorage() {
  const queue = saveQueue(cloneSamples());
  saveActiveToken(null);
  return queue;
}

export function updateTokenStatus(queue, tokenId, status) {
  let next = queue.map((item) => ({ ...item }));
  if (status === QUEUE_STATUSES.SERVING) {
    next = next.map((item) => item.status === QUEUE_STATUSES.SERVING
      ? { ...item, status: QUEUE_STATUSES.WAITING, startedAt: undefined }
      : item);
  }
  return next.map((item) => item.id === tokenId
    ? { ...item, status, ...(status === QUEUE_STATUSES.SERVING ? { startedAt: item.startedAt || new Date().toISOString() } : {}), ...(status === QUEUE_STATUSES.COMPLETED ? { completedAt: new Date().toISOString() } : {}) }
    : item);
}

export function callNextToken(queue) {
  const current = queue.find((item) => item.status === QUEUE_STATUSES.SERVING);
  let next = current ? updateTokenStatus(queue, current.id, QUEUE_STATUSES.COMPLETED) : queue;
  const waiting = sortQueue(next).find((item) => item.status === QUEUE_STATUSES.WAITING);
  return waiting ? updateTokenStatus(next, waiting.id, QUEUE_STATUSES.SERVING) : next;
}

const DEFAULT_MINUTES = { Photocopy: 4, Printing: 6, Binding: 12, 'Stationery Purchase': 5, Other: 7 };
export function estimateWaitMinutes(queue, token) {
  if (!token || token.status === QUEUE_STATUSES.SERVING) return 0;
  const ahead = sortQueue(queue).filter((item) => item.status === QUEUE_STATUSES.WAITING && sortQueue(queue).indexOf(item) < sortQueue(queue).indexOf(token));
  const completed = queue.filter((item) => item.completedAt && item.startedAt && item.serviceType);
  const estimateFor = (service) => {
    const durations = completed.filter((item) => item.serviceType === service).map((item) => (Date.parse(item.completedAt) - Date.parse(item.startedAt)) / 60000).filter((n) => n > 0 && n < 180);
    return durations.length ? durations.reduce((sum, n) => sum + n, 0) / durations.length : DEFAULT_MINUTES[service] || DEFAULT_MINUTES.Other;
  };
  return Math.ceil(ahead.reduce((sum, item) => sum + estimateFor(item.serviceType), estimateFor(token.serviceType)));
}

export const maskName = (name = '') => name;
export const maskStudentId = (id = '') => id;
