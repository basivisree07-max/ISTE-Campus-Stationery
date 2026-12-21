import { useMemo, useState } from 'react';
import { QUEUE_STATUSES } from '@/src/data/sampleQueue';
import useQueue from '@/src/hooks/useQueue';
import { getQueueStats, sortQueue } from '@/src/services/queueStorage';
import QueueTable from '@/src/components/QueueTable';
import StatCard from '@/src/components/StatCard';

export default function QueueStatus() {
  const [queue] = useQueue(); const [query, setQuery] = useState(''); const [status, setStatus] = useState('Active'); const stats = getQueueStats(queue);
  const rows = useMemo(() => sortQueue(queue).filter((token) => status === 'All' || (status === 'Active' ? token.status !== QUEUE_STATUSES.COMPLETED : token.status === status)).filter((token) => `${token.tokenNumber} ${token.studentName} ${token.studentId} ${token.serviceType}`.toLowerCase().includes(query.toLowerCase())), [queue, query, status]);
  return <section className="mx-auto w-full max-w-5xl"><p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#86827a]">Public queue</p><h1 className="font-display text-[34px] font-semibold tracking-[-0.04em] text-[#141414]">Queue Status</h1><div className="my-5 grid grid-cols-2 gap-2 sm:grid-cols-4"><StatCard label="Total" value={stats.total} /><StatCard label="Waiting" value={stats.waiting} /><StatCard label="Serving" value={stats.serving} /><StatCard label="Completed" value={stats.completed} /></div><div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]"><label className="text-[11px] font-medium text-[#5c5851]">Search token or student<input aria-label="Search queue" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 h-11 w-full rounded-full border bg-white/85 px-4 text-[13px]" style={{ borderColor: 'var(--line)' }} /></label><label className="text-[11px] font-medium text-[#5c5851]">Status<select aria-label="Filter queue status" value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 h-11 w-full rounded-full border bg-white/85 px-4 text-[13px]" style={{ borderColor: 'var(--line)' }}><option>Active</option><option>All</option>{Object.values(QUEUE_STATUSES).map((value) => <option key={value}>{value}</option>)}</select></label></div><QueueTable items={rows} privacy /></section>;
}
