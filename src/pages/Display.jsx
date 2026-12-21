import { useEffect, useState } from 'react';
import useQueue from '../hooks/useQueue';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { maskName, maskStudentId, sortQueue } from '../services/queueStorage';

export default function Display() {
  const [queue] = useQueue(); const [clock, setClock] = useState(new Date());
  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(timer); }, []);
  const serving = queue.find((item) => item.status === QUEUE_STATUSES.SERVING); const next = sortQueue(queue).filter((item) => item.status === QUEUE_STATUSES.WAITING).slice(0, 5);
  return <main className="display-page"><header><div><p className="eyebrow">Campus Central</p><h1>Now Serving</h1></div><time>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></header><section className="now-serving"><span>{serving?.tokenNumber || '—'}</span><p>{serving ? `${maskName(serving.studentName)} · ${serving.serviceType}` : 'No token is currently being served'}</p></section><h2>Next in line</h2><ol className="next-list">{next.map((token) => <li key={token.id}><strong>{token.tokenNumber}</strong><span>{maskName(token.studentName)}</span><small>{maskStudentId(token.studentId)}</small></li>)}</ol>{!next.length && <p>No waiting tokens.</p>}<a href="/queue">Queue details</a></main>;
}
