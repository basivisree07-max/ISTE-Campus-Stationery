import { useCallback, useEffect, useState } from 'react';
import { loadQueue, QUEUE_STORAGE_KEY, QUEUE_UPDATED_EVENT, saveQueue } from '../services/queueStorage';

export default function useQueue() {
  const [queue, setQueue] = useState(loadQueue);
  const refresh = useCallback(() => setQueue(loadQueue()), []);
  useEffect(() => {
    const onStorage = (event) => { if (!event.key || event.key === QUEUE_STORAGE_KEY) refresh(); };
    window.addEventListener('storage', onStorage);
    window.addEventListener(QUEUE_UPDATED_EVENT, refresh);
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('stationery-queue') : null;
    if (channel) channel.onmessage = refresh;
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener(QUEUE_UPDATED_EVENT, refresh); channel?.close(); };
  }, [refresh]);
  const persist = useCallback((next) => {
    const saved = saveQueue(next);
    setQueue(saved);
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('stationery-queue'); channel.postMessage('updated'); channel.close();
    }
    return saved;
  }, []);
  return [queue, persist, refresh];
}
