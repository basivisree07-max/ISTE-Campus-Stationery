import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TokenForm from '@/src/components/TokenForm';
import useQueue from '@/src/hooks/useQueue';
import { generateNextTokenNumber, saveActiveToken } from '@/src/services/queueStorage';
import type { QueueToken } from '@/src/data/sampleQueue';

export default function GenerateToken() {
  const [queue, persist] = useQueue(); const navigate = useNavigate(); const [error, setError] = useState('');
  const createToken = (input: Omit<QueueToken, 'id' | 'tokenNumber' | 'status' | 'createdAt'>) => {
    if (queue.some((token) => token.studentId.toLowerCase() === input.studentId.toLowerCase() && token.status !== 'Completed')) { setError('This student already has an active token. Open My Token or the queue.'); return; }
    const token: QueueToken = { ...input, id: globalThis.crypto?.randomUUID?.() || `tok-${Date.now()}`, tokenNumber: generateNextTokenNumber(queue), status: 'Waiting', createdAt: new Date().toISOString() };
    persist([...queue, token]); saveActiveToken(token.id); navigate('/my-token');
  };
  return <section className="mx-auto w-full max-w-2xl"><p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#86827a]">Student services</p><h1 className="font-display mb-5 text-[34px] font-semibold tracking-[-0.04em] text-[#141414]">Generate Token</h1>{error && <p role="alert" className="mb-3 rounded-2xl bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}<TokenForm onSubmit={createToken} /></section>;
}
