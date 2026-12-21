export default function StatCard({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border px-4 py-3" style={{ borderColor: 'var(--line)', backgroundColor: 'rgba(251,250,246,0.74)' }}><p className="text-[11px] text-[#86827a]">{label}</p><p className="font-display mt-1 text-[21px] font-semibold tracking-[-0.03em] text-[#141414]">{value}</p></div>;
}
