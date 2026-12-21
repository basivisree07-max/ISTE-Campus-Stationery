import { useEffect, useState } from 'react';
import { Ticket } from 'lucide-react';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { loadQueue, QUEUE_UPDATED_EVENT } from '../services/queueStorage';

export default function NowServingBanner() {
  const [servingToken, setServingToken] = useState(() => {
    const queue = loadQueue();
    return queue.find((item) => item.status === QUEUE_STATUSES.SERVING) || null;
  });

  useEffect(() => {
    const refreshServing = () => {
      const queue = loadQueue();
      setServingToken(
        queue.find((item) => item.status === QUEUE_STATUSES.SERVING) || null
      );
    };

    window.addEventListener(QUEUE_UPDATED_EVENT, refreshServing);
    window.addEventListener('storage', refreshServing);
    return () => {
      window.removeEventListener(QUEUE_UPDATED_EVENT, refreshServing);
      window.removeEventListener('storage', refreshServing);
    };
  }, []);

  return (
    <div
      className={`now-serving-banner ${servingToken ? 'is-serving' : 'is-idle'}`}
      role="status"
      aria-live="polite"
    >
      <div className="now-serving-left">
        <Ticket size={18} />
        <span className="now-serving-label">Currently Serving:</span>
        {servingToken ? (
          <strong className="now-serving-token">{servingToken.tokenNumber}</strong>
        ) : (
          <span className="now-serving-idle">None</span>
        )}
      </div>
      {servingToken && (
        <div className="now-serving-meta">
          {servingToken.serviceType} &bull; {servingToken.department}
        </div>
      )}
    </div>
  );
}
