import { useEffect, useState } from 'react';
import { CheckCircle, ListOrdered, Ticket, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import QueueTable from '../components/QueueTable';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import {
  loadAvgServiceMinutes,
  loadQueue,
  resetQueueStorage,
  saveAvgServiceMinutes,
  saveQueue,
  sortQueueFCFS,
} from '../services/queueStorage';

export default function AdminDashboard() {
  const [queue, setQueue] = useState(() => loadQueue());
  const [avgMinutes, setAvgMinutes] = useState(() => loadAvgServiceMinutes());
  const [adminNotice, setAdminNotice] = useState('');

  useEffect(() => {
    const syncFromStorage = () => {
      setQueue(loadQueue());
      setAvgMinutes(loadAvgServiceMinutes());
    };
    window.addEventListener('queue-updated', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('queue-updated', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const servingToken = queue.find(
    (item) => item.status === QUEUE_STATUSES.SERVING
  );
  const waitingList = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.WAITING)
  );
  const completedList = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.COMPLETED)
  );

  const totalTokens = queue.length;
  const waitingTokens = waitingList.length;
  const currentlyServingToken = servingToken ? servingToken.tokenNumber : 'None';
  const completedTokens = completedList.length;

  const updateAndPersist = (nextQueue, message) => {
    setQueue(nextQueue);
    saveQueue(nextQueue);
    setAdminNotice(message);
  };

  const handleCallNext = () => {
    const nextWaiting = waitingList[0];

    if (!nextWaiting && !servingToken) {
      setAdminNotice('No waiting or serving tokens left in the queue.');
      return;
    }

    const updatedQueue = queue.map((item) => {
      if (item.status === QUEUE_STATUSES.SERVING) {
        return { ...item, status: QUEUE_STATUSES.COMPLETED };
      }
      if (nextWaiting && item.id === nextWaiting.id) {
        return { ...item, status: QUEUE_STATUSES.SERVING };
      }
      return item;
    });

    if (nextWaiting) {
      updateAndPersist(
        updatedQueue,
        `Now serving ${nextWaiting.tokenNumber} (${nextWaiting.studentName}).`
      );
    } else {
      updateAndPersist(
        updatedQueue,
        `Marked ${servingToken.tokenNumber} as Completed. No more waiting tokens.`
      );
    }
  };

  const handleServeToken = (tokenId) => {
    const target = queue.find((item) => item.id === tokenId);
    if (!target || target.status === QUEUE_STATUSES.COMPLETED) return;

    // Enforce single Currently Serving rule: complete any previously serving token.
    const updatedQueue = queue.map((item) => {
      if (item.id === tokenId) {
        return { ...item, status: QUEUE_STATUSES.SERVING };
      }
      if (item.status === QUEUE_STATUSES.SERVING) {
        return { ...item, status: QUEUE_STATUSES.COMPLETED };
      }
      return item;
    });

    updateAndPersist(
      updatedQueue,
      `Updated ${target.tokenNumber} to Currently Serving.`
    );
  };

  const handleCompleteToken = (tokenId) => {
    const target = queue.find((item) => item.id === tokenId);
    if (!target || target.status === QUEUE_STATUSES.COMPLETED) return;

    const updatedQueue = queue.map((item) =>
      item.id === tokenId
        ? { ...item, status: QUEUE_STATUSES.COMPLETED }
        : item
    );

    updateAndPersist(
      updatedQueue,
      `Marked ${target.tokenNumber} as Completed.`
    );
  };

  const handleResetQueue = () => {
    const freshQueue = resetQueueStorage();
    setQueue(freshQueue);
    setAdminNotice('Queue has been reset to the initial sample entries.');
  };

  const orderedQueue = [
    ...(servingToken ? [servingToken] : []),
    ...waitingList,
    ...completedList,
  ];

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p className="page-subtitle">
        Manage stationery shop tokens and queue progression.
      </p>

      {adminNotice && <div className="notice notice-info">{adminNotice}</div>}

      <div className="stats-row">
        <StatCard label="Total Tokens" value={totalTokens} icon={ListOrdered} />
        <StatCard label="Waiting Tokens" value={waitingTokens} icon={Users} />
        <StatCard
          label="Currently Serving"
          value={currentlyServingToken}
          icon={Ticket}
        />
        <StatCard
          label="Completed Tokens"
          value={completedTokens}
          icon={CheckCircle}
        />
      </div>

      <div className="actions-bar admin-controls-row">
        <button
          type="button"
          className="btn-primary"
          onClick={handleCallNext}
          disabled={waitingList.length === 0 && !servingToken}
        >
          Call Next Token
        </button>
        <button type="button" onClick={handleResetQueue}>
          Reset Sample Queue
        </button>

        <label className="duration-config" htmlFor="avgServiceMinutes">
          <span>Avg Service Duration (mins):</span>
          <input
            id="avgServiceMinutes"
            type="number"
            min="1"
            max="120"
            value={avgMinutes}
            onChange={(e) => {
              const saved = saveAvgServiceMinutes(e.target.value);
              setAvgMinutes(saved);
              setAdminNotice(
                `Average service duration updated to ${saved} ${saved === 1 ? 'min' : 'mins'} per token.`
              );
            }}
          />
        </label>
      </div>

      <section>
        <h2>Queue Management Table</h2>
        <QueueTable
          items={orderedQueue}
          showActions={true}
          maskStudentInfo={false}
          onServeToken={handleServeToken}
          onCompleteToken={handleCompleteToken}
        />
      </section>
    </div>
  );
}
