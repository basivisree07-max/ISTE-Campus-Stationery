import { useCallback, useEffect, useState } from 'react';
import type { QueueToken } from '@/src/data/sampleQueue';
import { loadQueue, QUEUE_STORAGE_KEY, QUEUE_UPDATED_EVENT, saveQueue } from '@/src/services/queueStorage';

export default function useQueue() {
  const [queue, setQueue] = useState<QueueToken[]>(loadQueue);
  const refresh = useCallback(() => setQueue(loadQueue()), []);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => { if (!event.key || event.key === QUEUE_STORAGE_KEY) refresh(); };
    window.addEventListener('storage', onStorage);
    window.addEventListener(QUEUE_UPDATED_EVENT, refresh);
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('stationery-queue') : null;
    if (channel) channel.onmessage = refresh;
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(QUEUE_UPDATED_EVENT, refresh); channel?.close(); };
  }, [refresh]);
  const persist = useCallback((next: QueueToken[]) => { const saved = saveQueue(next); setQueue(saved); return saved; }, []);
  return [queue, persist, refresh] as const;
}
