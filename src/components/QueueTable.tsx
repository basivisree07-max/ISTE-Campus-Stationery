import type { QueueToken } from '@/src/data/sampleQueue';
import { maskName, maskStudentId, sortQueue } from '@/src/services/queueStorage';
import StatusBadge from '@/src/components/StatusBadge';

interface Props { items: QueueToken[]; privacy?: boolean; actions?: boolean; onServe?: (id: string) => void; onComplete?: (id: string) => void; onApprove?: (id: string) => void; }
export default function QueueTable({ items, privacy = false, actions = false, onServe, onComplete, onApprove }: Props) {
  const rows = sortQueue(items);
  if (!rows.length) return <div className="rounded-3xl border p-8 text-center text-[13px] text-[#86827a]" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }}>No queue tokens to show.</div>;
  return <section className="rounded-3xl border p-3 shadow-[0_18px_48px_rgba(20,16,12,0.08)] sm:p-6" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }} aria-label="Queue tokens">
    <div className="divide-y" style={{ borderColor: 'var(--line)' }}>{rows.map((token) => <article key={token.id} className={`flex flex-wrap items-center justify-between gap-3 px-2 py-4 ${token.status === 'Currently Serving' ? 'rounded-2xl bg-black/[0.035]' : ''}`}>
      <div className="flex min-w-0 items-center gap-3"><strong className="font-display flex h-11 min-w-14 items-center justify-center rounded-2xl bg-[#141414] px-2 text-[13px] font-semibold text-[#f4f1ea]">{token.tokenNumber}</strong><div className="min-w-0"><p className="font-display truncate text-[15px] font-semibold text-[#141414]">{privacy ? maskName(token.studentName) : token.studentName}</p><p className="text-[11px] text-[#86827a]">{privacy ? maskStudentId(token.studentId) : token.studentId} · {token.serviceType}{token.item ? ` · ${token.item}` : ''}</p></div></div>
      <div className="flex flex-wrap items-center gap-2"><StatusBadge status={token.status} />{token.priorityApproved && <span className="rounded-full bg-[#1f7a4c]/10 px-3 py-1 text-[11px] font-semibold text-[#14532d]">Priority</span>}{actions && token.priorityRequested && !token.priorityApproved && <button type="button" onClick={() => onApprove?.(token.id)} className="rounded-full border px-3 py-2 text-[11px] text-[#141414]">Approve priority</button>}{actions && token.status === 'Waiting' && <button type="button" onClick={() => onServe?.(token.id)} className="rounded-full bg-[#141414] px-3 py-2 text-[11px] text-[#f4f1ea]">Mark serving</button>}{actions && token.status !== 'Completed' && <button type="button" onClick={() => onComplete?.(token.id)} className="rounded-full border px-3 py-2 text-[11px] text-[#141414]">Complete</button>}</div>
    </article>)}</div>
  </section>;
}
