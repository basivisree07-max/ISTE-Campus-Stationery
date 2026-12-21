import type { QueueStatus } from '@/src/data/sampleQueue';

export default function StatusBadge({ status }: { status: QueueStatus }) {
  const color = status === 'Completed' ? 'text-[#14532d] bg-[#1f7a4c]/10' : status === 'Currently Serving' ? 'text-[#141414] bg-[#141414]/10' : 'text-[#5c5851] bg-black/[0.045]';
  return <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${color}`}>{status}</span>;
}
