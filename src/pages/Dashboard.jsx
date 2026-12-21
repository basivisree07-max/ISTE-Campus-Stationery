import { Link } from 'react-router-dom';
import { Clock, ListOrdered, Ticket, Users } from 'lucide-react';
import StatCard from '../components/StatCard'; import QueueTable from '../components/QueueTable';
import { SHOP_INFO, QUEUE_STATUSES } from '../data/sampleQueue'; import useQueue from '../hooks/useQueue';
import { estimateWaitMinutes, getQueueStats, sortQueue } from '../services/queueStorage';
export default function Dashboard() {
  const [queue] = useQueue(); const stats = getQueueStats(queue); const serving = queue.find((item) => item.status === QUEUE_STATUSES.SERVING); const waiting = sortQueue(queue).filter((item) => item.status === QUEUE_STATUSES.WAITING);
  return <div><p className="eyebrow">Welcome to</p><h1>{SHOP_INFO.name}</h1><p>{SHOP_INFO.location} · {SHOP_INFO.hours}</p><div className="actions-bar"><Link className="button-link" to="/generate">Generate Token</Link><Link className="button-link button-secondary" to="/my-token">View My Token</Link><Link className="button-link button-secondary" to="/queue">Full Queue Status</Link></div><div className="stats-row"><StatCard label="Currently Serving" value={serving?.tokenNumber || 'None'} icon={Ticket} /><StatCard label="Students Waiting" value={stats.waiting} icon={Users} /><StatCard label="Total Tokens" value={stats.total} icon={ListOrdered} /><StatCard label="Next Estimated Wait" value={waiting[0] ? `${estimateWaitMinutes(queue, waiting[0])} min` : '—'} icon={Clock} /></div><section className="card"><h2>Active Queue</h2><QueueTable items={queue.filter((item) => item.status !== QUEUE_STATUSES.COMPLETED).slice(0, 5)} privacy /></section></div>;
}
