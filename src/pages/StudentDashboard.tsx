import { useState, type FormEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import type { QueueToken } from '@/src/data/sampleQueue';
import { QUEUE_STATUSES } from '@/src/data/sampleQueue';
import type { DemoSession } from '@/src/types/session';
import useQueue from '@/src/hooks/useQueue';
import { generateNextTokenNumber, saveActiveToken, sortQueue } from '@/src/services/queueStorage';
import StatusBadge from '@/src/components/StatusBadge';

const ITEM_OPTIONS = ['A4 B&W Printout', 'A4 Color Printout', 'Lab Record Book (200p)', 'A3 Drawing Sheet Pack', 'Grid Notebook + Gel Pen'];
const FINISH_OPTIONS = ['Loose', 'Stapled', 'Spiral Bound', 'Pickup Pack'];
export default function StudentDashboard({ session }: { session: DemoSession }) {
  const [queue, persist] = useQueue(); const [newItem, setNewItem] = useState(ITEM_OPTIONS[0]); const [newCopies, setNewCopies] = useState('12'); const [newFinish, setNewFinish] = useState(FINISH_OPTIONS[1]); const [notice, setNotice] = useState('');
  const inputClass = 'h-11 w-full rounded-full border bg-white/85 px-4 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none';
  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    const existing = queue.find((token) => token.studentId.toLowerCase() === session.identifier.toLowerCase() && token.status !== QUEUE_STATUSES.COMPLETED);
    if (existing) { setNotice(`You already have active token ${existing.tokenNumber}.`); return; }
    const copies = Math.min(500, Math.max(1, Number.parseInt(newCopies, 10) || 1));
    const token: QueueToken = { id: globalThis.crypto?.randomUUID?.() || `tok-${Date.now()}`, tokenNumber: generateNextTokenNumber(queue), studentName: session.displayName, studentId: session.identifier, department: 'Campus', yearOfStudy: '1st Year', serviceType: /notebook|book|pen/i.test(newItem) ? 'Stationery Purchase' : 'Printing', description: newItem, item: newItem, copies, finish: newFinish, status: QUEUE_STATUSES.WAITING, createdAt: new Date().toISOString() };
    persist([...queue, token]); saveActiveToken(token.id); setNotice(`Token ${token.tokenNumber} reserved. Track your place in My Token.`);
  };
  const orders = sortQueue(queue).filter((token) => token.status !== QUEUE_STATUSES.COMPLETED);
  return <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
    <form onSubmit={handleCreate} className="rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)]" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }}>
      <div className="text-[12px] font-medium text-[#86827a]">Student · {session.identifier}</div><h2 className="font-display mt-1 text-[28px] font-semibold tracking-[-0.035em] text-[#141414]">New print order</h2>
      <div className="mt-5 space-y-4"><label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Item</span><select value={newItem} onChange={(e) => setNewItem(e.target.value)} className={inputClass} style={{ borderColor: 'var(--line)' }}>{ITEM_OPTIONS.map((opt) => <option key={opt}>{opt}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3"><label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Qty / pages</span><input type="number" min={1} max={500} value={newCopies} onChange={(e) => setNewCopies(e.target.value)} className={inputClass} style={{ borderColor: 'var(--line)' }} /></label><label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Finish</span><select value={newFinish} onChange={(e) => setNewFinish(e.target.value)} className={inputClass} style={{ borderColor: 'var(--line)' }}>{FINISH_OPTIONS.map((finish) => <option key={finish}>{finish}</option>)}</select></label></div>
        <button type="submit" className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-5 text-[14px] font-medium text-[#f4f1ea] transition-transform hover:scale-[1.03] active:scale-[0.98]"><Plus className="h-4 w-4" aria-hidden="true" /><span>Reserve pickup token</span></button>
        {notice && <div role="status" className="flex items-start gap-2 rounded-2xl border border-[#1f7a4c]/25 bg-[#1f7a4c]/10 px-3.5 py-2.5 text-[12px] text-[#14532d]"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{notice}</span></div>}
      </div>
    </form>
    <section className="rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)]" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }}><div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4" style={{ borderColor: 'var(--line)' }}><div><h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-[#141414]">Pickup queue</h2><p className="text-[13px] text-[#86827a]">Welcome back, {session.displayName}. Arrive when your token is being served.</p></div><span className="text-[12px] font-medium text-[#86827a]">{orders.length} active tokens</span></div>
      <div className="divide-y" style={{ borderColor: 'var(--line)' }}>{orders.length ? orders.map((token) => <div key={token.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="flex min-w-0 items-center gap-4"><div className="font-display flex h-11 min-w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141414] px-2 text-[14px] font-semibold text-[#f4f1ea]">{token.tokenNumber}</div><div className="min-w-0"><div className="font-display truncate text-[16px] font-semibold tracking-tight text-[#141414]">{token.item || token.serviceType}</div><div className="text-[12px] text-[#86827a]">{token.copies || 1} {token.copies === 1 ? 'unit' : 'pages/units'} · {token.finish || token.serviceType} · {new Date(token.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div></div></div><StatusBadge status={token.status} /></div>) : <p className="py-6 text-[13px] text-[#86827a]">No active queue tokens.</p>}</div>
    </section>
  </div>;
}
