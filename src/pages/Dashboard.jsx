import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ListOrdered, Ticket, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import QueueTable from '../components/QueueTable';
import { QUEUE_STATUSES, SHOP_INFO } from '../data/sampleQueue';
import {
  estimateWaitMinutes,
  formatWaitTime,
  loadAvgServiceMinutes,
  loadQueue,
  sortQueueFCFS,
} from '../services/queueStorage';

export default function Dashboard() {
  const [queue, setQueue] = useState(() => loadQueue());
  const [avgMinutes, setAvgMinutes] = useState(() => loadAvgServiceMinutes());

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

  const currentlyServing = queue.find(
    (item) => item.status === QUEUE_STATUSES.SERVING
  );
  const waitingItems = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.WAITING)
  );
  const estimatedWaitMins = estimateWaitMinutes(waitingItems.length, avgMinutes);

  const activePreview = [
    ...(currentlyServing ? [currentlyServing] : []),
    ...waitingItems,
  ].slice(0, 5);

  return (
    <div>
      <h1>{SHOP_INFO.name}</h1>
      <p className="page-subtitle">
        {SHOP_INFO.location} | {SHOP_INFO.hours}
      </p>

      <div className="actions-bar">
        <Link className="button-link btn-primary" to="/generate">
          Generate Token
        </Link>
        <Link className="button-link" to="/my-token">
          View My Token
        </Link>
        <Link className="button-link" to="/queue">
          Full Queue Status
        </Link>
      </div>

      <div className="stats-row">
        <StatCard
          label="Currently Serving"
          value={currentlyServing ? currentlyServing.tokenNumber : 'None'}
          icon={Ticket}
        />
        <StatCard
          label="Students Waiting"
          value={waitingItems.length}
          icon={Users}
        />
        <StatCard
          label="Total Tokens"
          value={queue.length}
          icon={ListOrdered}
        />
        <StatCard
          label="Estimated Wait"
          value={formatWaitTime(estimatedWaitMins)}
          icon={Clock}
        />
      </div>

      <section className="card">
        <h2>Active Queue Preview</h2>
        <p className="page-subtitle">
          Showing the currently serving token and next waiting tokens in first-come, first-served order.
        </p>
        <QueueTable
          items={activePreview}
          showActions={false}
          maskStudentInfo={true}
          emptyMessage="No active tokens in the queue right now."
        />
      </section>
    </div>
  );
}
