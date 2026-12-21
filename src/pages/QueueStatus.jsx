import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import QueueTable from '../components/QueueTable';
import useQueue from '../hooks/useQueue';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { estimateWaitMinutes, getQueueStats, sortQueue } from '../services/queueStorage';

export default function QueueStatus() {
  const [queue] = useQueue(); const [query, setQuery] = useState(''); const [status, setStatus] = useState('Active');
  const stats = getQueueStats(queue); const serving = queue.find((item) => item.status === QUEUE_STATUSES.SERVING);
  const items = useMemo(() => sortQueue(queue).filter((item) => status === 'All' || (status === 'Active' ? item.status !== QUEUE_STATUSES.COMPLETED : item.status === status)).filter((item) => `${item.tokenNumber} ${item.studentName} ${item.studentId} ${item.serviceType}`.toLowerCase().includes(query.toLowerCase())), [queue, query, status]);
  const waiting = sortQueue(queue).filter((item) => item.status === QUEUE_STATUSES.WAITING);
  return <section><div className="page-heading"><div><p className="eyebrow">Live overview</p><h1>Queue Status</h1><p>Currently serving <strong>{serving?.tokenNumber || 'No token'}</strong> · {stats.waiting} waiting</p></div><Link className="button-link" to="/display">Open TV display</Link></div>
    <div className="filter-bar"><label>Search<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Token, student ID, service" /></label><label>Show<select value={status} onChange={(e) => setStatus(e.target.value)}><option>Active</option><option>All</option>{Object.values(QUEUE_STATUSES).map((value) => <option key={value}>{value}</option>)}</select></label></div>
    <QueueTable items={items} privacy /><p className="muted">Estimated wait for the next token: {waiting[0] ? `${estimateWaitMinutes(queue, waiting[0])} min` : '—'}. Student names and IDs are shown in full on this public view.</p>
  </section>;
}
