import {
  DEFAULT_AVG_SERVICE_MINUTES,
  QUEUE_STATUSES,
  sampleQueue,
} from '../data/sampleQueue';

export const QUEUE_STORAGE_KEY = 'stationery_queue_items';
export const ACTIVE_TOKEN_STORAGE_KEY = 'stationery_active_token_id';
export const AVG_SERVICE_MINUTES_KEY = 'stationery_avg_service_minutes';

/**
 * Safely read and parse queue items from LocalStorage.
 * Seeds LocalStorage with sampleQueue on first load or when stored data is invalid.
 */
export function loadQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) {
      const initial = [...sampleQueue];
      saveQueue(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = [...sampleQueue];
      saveQueue(initial);
      return initial;
    }
    return parsed;
  } catch {
    const initial = [...sampleQueue];
    saveQueue(initial);
    return initial;
  }
}

/**
 * Save the queue array to LocalStorage.
 */
export function saveQueue(queue) {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    window.dispatchEvent(new Event('queue-updated'));
  } catch (error) {
    console.error('Failed to persist queue to LocalStorage:', error);
  }
}

/**
 * Retrieve the currently active student's token from LocalStorage by matching its ID in the queue.
 */
export function loadActiveToken() {
  try {
    const activeId = localStorage.getItem(ACTIVE_TOKEN_STORAGE_KEY);
    if (!activeId) return null;
    const queue = loadQueue();
    return queue.find((item) => item.id === activeId) || null;
  } catch {
    return null;
  }
}

/**
 * Save or clear the active student's token ID in LocalStorage.
 */
export function saveActiveToken(tokenId) {
  try {
    if (!tokenId) {
      localStorage.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
    } else {
      localStorage.setItem(ACTIVE_TOKEN_STORAGE_KEY, tokenId);
    }
    window.dispatchEvent(new Event('queue-updated'));
  } catch (error) {
    console.error('Failed to save active token ID to LocalStorage:', error);
  }
}

/**
 * Generate the next unique sequential token number (e.g., ST-010) without collisions.
 */
export function generateNextTokenNumber(queue = []) {
  let maxNumber = 0;
  for (const item of queue) {
    if (typeof item?.tokenNumber === 'string') {
      const match = item.tokenNumber.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!Number.isNaN(num) && num > maxNumber) {
          maxNumber = num;
        }
      }
    }
  }
  const nextNumber = maxNumber + 1;
  return `ST-${String(nextNumber).padStart(3, '0')}`;
}

/**
 * Sort queue items in First-Come, First-Served (FCFS) order by createdAt, then tokenNumber.
 */
export function sortQueueFCFS(queue = []) {
  return [...queue].sort((a, b) => {
    const timeA = new Date(a.createdAt || 0).getTime();
    const timeB = new Date(b.createdAt || 0).getTime();
    if (timeA !== timeB) {
      return timeA - timeB;
    }
    return String(a.tokenNumber || '').localeCompare(String(b.tokenNumber || ''));
  });
}

/**
 * Compute 1-based queue position for a waiting token (0 if serving, null if completed/not found).
 */
export function getQueuePosition(token, queue = []) {
  if (!token) return null;
  if (token.status === QUEUE_STATUSES.SERVING) return 0;
  if (token.status === QUEUE_STATUSES.COMPLETED) return null;

  const waiting = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.WAITING)
  );
  const idx = waiting.findIndex((item) => item.id === token.id);
  return idx === -1 ? null : idx + 1;
}

/**
 * Load configured average service duration (in minutes) from LocalStorage.
 */
export function loadAvgServiceMinutes() {
  try {
    const raw = localStorage.getItem(AVG_SERVICE_MINUTES_KEY);
    if (!raw) return DEFAULT_AVG_SERVICE_MINUTES;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 120) {
      return DEFAULT_AVG_SERVICE_MINUTES;
    }
    return Math.round(parsed);
  } catch {
    return DEFAULT_AVG_SERVICE_MINUTES;
  }
}

/**
 * Save configured average service duration (in minutes) to LocalStorage.
 */
export function saveAvgServiceMinutes(minutes) {
  const num = Number(minutes);
  const clamped = Number.isFinite(num)
    ? Math.min(120, Math.max(1, Math.round(num)))
    : DEFAULT_AVG_SERVICE_MINUTES;
  try {
    localStorage.setItem(AVG_SERVICE_MINUTES_KEY, String(clamped));
    window.dispatchEvent(new Event('queue-updated'));
  } catch (error) {
    console.error('Failed to save average service duration:', error);
  }
  return clamped;
}

/**
 * Estimate waiting time in minutes from number of people ahead and average service duration.
 */
export function estimateWaitMinutes(peopleAhead = 0, avgMinutes = loadAvgServiceMinutes()) {
  if (!Number.isFinite(peopleAhead) || peopleAhead <= 0) return 0;
  return peopleAhead * avgMinutes;
}

/**
 * Format waiting time minutes into a human-readable string.
 */
export function formatWaitTime(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0 mins';
  if (minutes < 60) {
    return `~${minutes} ${minutes === 1 ? 'min' : 'mins'}`;
  }
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `~${hrs} hr` : `~${hrs} hr ${rem} mins`;
}

/**
 * Reset queue data back to initial sample entries and clear active student token.
 */
export function resetQueueStorage() {
  const fresh = [...sampleQueue];
  saveQueue(fresh);
  saveActiveToken(null);
  return fresh;
}
