import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TokenCard from '@/src/components/TokenCard';
import useQueue from '@/src/hooks/useQueue';
import { estimateWaitMinutes, loadActiveToken, saveActiveToken, sortQueue } from '@/src/services/queueStorage';
import { QUEUE_STATUSES } from '@/src/data/sampleQueue';

export default function MyToken() {
  const [queue, persist] = useQueue(); const [activeId, setActiveId] = useState(() => loadActiveToken()?.id || null); const [alerts, setAlerts] = useState(false); const [error, setError] = useState('');
  useEffect(() => { setActiveId(loadActiveToken()?.id || null); }, [queue]);
  const token = queue.find((item) => item.id === activeId) || null;
  const ahead = useMemo(() => token?.status === QUEUE_STATUSES.WAITING ? sortQueue(queue).filter((item) => item.status === QUEUE_STATUSES.SERVING || item.status === QUEUE_STATUSES.WAITING).findIndex((item) => item.id === token.id) : 0, [queue, token]);
  const estimate = estimateWaitMinutes(queue, token);
  useEffect(() => { if (!alerts || !token || token.status !== QUEUE_STATUSES.WAITING || ahead > 2) return; if ('Notification' in window && Notification.permission === 'granted') new Notification('Your turn is near', { body: `${token.tokenNumber} has ${ahead} token(s) ahead.` }); try { const Ctx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (Ctx) { const context = new Ctx(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.connect(gain); gain.connect(context.destination); oscillator.frequency.value = 880; gain.gain.value = 0.03; oscillator.start(); oscillator.stop(context.currentTime + 0.12); oscillator.onended = () => context.close(); } } catch { /* Audio is optional. */ } setAlerts(false); }, [alerts, token, ahead]);
  const enable = async () => { if ('Notification' in window && Notification.permission === 'default') { const result = await Notification.requestPermission(); if (result === 'denied') setError('Notifications are blocked in browser settings; the in-page alert still works.'); } setAlerts(true); };
  const cancel = () => { if (!token) return; persist(queue.filter((item) => item.id !== token.id)); saveActiveToken(null); setActiveId(null); };
  return <section className="mx-auto w-full max-w-3xl"><p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#86827a]">Student services</p><h1 className="font-display mb-5 text-[34px] font-semibold tracking-[-0.04em] text-[#141414]">My Token</h1>{token?.status === QUEUE_STATUSES.WAITING && ahead <= 2 && <div role="status" className="mb-3 rounded-full bg-[#1f7a4c]/10 px-4 py-3 text-[13px] font-medium text-[#14532d]">Your turn is near — {ahead} people ahead.</div>}{error && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-[12px] text-red-700">{error}</p>}<TokenCard token={token} ahead={ahead} estimate={estimate} />{token ? <div className="mt-4 flex flex-wrap gap-2">{token.status === QUEUE_STATUSES.WAITING && <><button type="button" onClick={enable} className="rounded-full border px-4 py-2 text-[12px] text-[#141414]">Enable turn-near alert</button><button type="button" onClick={cancel} className="rounded-full border px-4 py-2 text-[12px] text-[#141414]">Cancel token and leave queue</button></>}</div> : <Link to="/generate" className="inline-flex rounded-full bg-[#141414] px-5 py-3 text-[13px] text-[#f4f1ea]">Generate a token</Link>}</section>;
}
