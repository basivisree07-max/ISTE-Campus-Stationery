import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import TokenCard from '../components/TokenCard';
import {
  estimateWaitMinutes,
  getQueuePosition,
  loadActiveToken,
  loadAvgServiceMinutes,
  loadQueue,
  saveActiveToken,
} from '../services/queueStorage';

export default function MyToken() {
  const location = useLocation();
  const [queue, setQueue] = useState(() => loadQueue());
  const [activeToken, setActiveToken] = useState(() => loadActiveToken());
  const [avgMinutes, setAvgMinutes] = useState(() => loadAvgServiceMinutes());
  const justCreated = Boolean(location.state?.justCreated);

  useEffect(() => {
    const syncFromStorage = () => {
      setQueue(loadQueue());
      setActiveToken(loadActiveToken());
      setAvgMinutes(loadAvgServiceMinutes());
    };
    window.addEventListener('queue-updated', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('queue-updated', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const handleClearToken = () => {
    saveActiveToken(null);
    setActiveToken(null);
  };

  const queuePosition = getQueuePosition(activeToken, queue);
  const peopleAhead =
    typeof queuePosition === 'number' && queuePosition > 0
      ? queuePosition - 1
      : 0;
  const estimatedWaitMinutes = estimateWaitMinutes(peopleAhead, avgMinutes);

  return (
    <div>
      <h1>My Token</h1>

      {justCreated && activeToken && (
        <div className="notice notice-success">
          Token <strong>{activeToken.tokenNumber}</strong> has been generated and added to the waiting queue!
        </div>
      )}

      <TokenCard
        token={activeToken}
        queuePosition={queuePosition}
        estimatedWaitMinutes={estimatedWaitMinutes}
        avgServiceMinutes={avgMinutes}
      />

      {activeToken && (
        <div className="actions-bar">
          <Link className="button-link" to="/queue">
            View Full Queue
          </Link>
          <button type="button" onClick={handleClearToken}>
            Clear Saved Token
          </button>
        </div>
      )}
    </div>
  );
}
