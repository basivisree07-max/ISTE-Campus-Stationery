import { useState, type FormEvent } from 'react';
import { SERVICE_CATEGORIES, YEAR_OPTIONS, type QueueToken } from '@/src/data/sampleQueue';

type TokenInput = Pick<QueueToken, 'studentName' | 'studentId' | 'department' | 'yearOfStudy' | 'serviceType'> & Pick<QueueToken, 'description' | 'item' | 'copies' | 'finish'>;
export default function TokenForm({ onSubmit }: { onSubmit: (input: TokenInput) => void }) {
  const [values, setValues] = useState<TokenInput>({ studentName: '', studentId: '', department: '', yearOfStudy: YEAR_OPTIONS[0], serviceType: SERVICE_CATEGORIES[0], description: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const update = (key: keyof TokenInput, value: string | number) => setValues((current) => ({ ...current, [key]: value }));
  const inputClass = 'h-11 w-full rounded-full border bg-white/85 px-4 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none';
  const submit = (event: FormEvent) => { event.preventDefault(); const next = Object.fromEntries(['studentName', 'studentId', 'department', 'yearOfStudy', 'serviceType'].map((key) => [key, String(values[key as keyof TokenInput] || '').trim() ? '' : 'This field is required.'])); setErrors(next); if (!Object.values(next).some(Boolean)) onSubmit({ ...values, studentName: values.studentName.trim(), studentId: values.studentId.trim(), department: values.department.trim(), description: values.description?.trim() }); };
  return <form onSubmit={submit} noValidate className="rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)]" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }}>
    <h2 className="font-display text-[28px] font-semibold tracking-[-0.035em] text-[#141414]">Request a queue token</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">
      {([['studentName', 'Student name'], ['studentId', 'Student ID'], ['department', 'Department']] as const).map(([key, label]) => <label className="block" key={key}><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">{label}</span><input className={inputClass} value={values[key]} onChange={(e) => update(key, e.target.value)} aria-invalid={Boolean(errors[key])} />{errors[key] && <span className="mt-1 block rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{errors[key]}</span>}</label>)}
      <label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Year of study</span><select className={inputClass} value={values.yearOfStudy} onChange={(e) => update('yearOfStudy', e.target.value)}>{YEAR_OPTIONS.map((year) => <option key={year}>{year}</option>)}</select></label>
      <label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Service required</span><select className={inputClass} value={values.serviceType} onChange={(e) => update('serviceType', e.target.value)}>{SERVICE_CATEGORIES.map((service) => <option key={service}>{service}</option>)}</select></label>
      <label className="block sm:col-span-2"><span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Description (optional)</span><textarea className="w-full rounded-2xl border bg-white/85 px-4 py-3 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none" rows={3} value={values.description} onChange={(e) => update('description', e.target.value)} /></label>
    </div><button type="submit" className="cta-btn mt-5 inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-6 text-[14px] font-medium text-[#f4f1ea] shadow-[0_10px_28px_rgba(20,16,12,0.16)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]">Request token</button>
  </form>;
}
