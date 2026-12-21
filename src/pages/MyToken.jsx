import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import TokenCard from '../components/TokenCard';
import useQueue from '../hooks/useQueue';
import { estimateWaitMinutes, loadActiveToken, saveActiveToken } from '../services/queueStorage';
import { QUEUE_STATUSES } from '../data/sampleQueue';

export default function MyToken() {
  const [queue, persist] = useQueue();
  const [tokenId, setTokenId] = useState(() => loadActiveToken()?.id || null);
  const [alertsEnabled, setAlertsEnabled] = useState(false); const alerted = useRef(false);
  useEffect(() => { const token = loadActiveToken(); setTokenId(token?.id || null); }, [queue]);
  const token = queue.find((item) => item.id === tokenId) || null;
  const orderedWaiting = queue.filter((item) => item.status === QUEUE_STATUSES.WAITING).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const ahead = token?.status === QUEUE_STATUSES.WAITING ? orderedWaiting.filter((item) => Date.parse(item.createdAt) < Date.parse(token.createdAt) || (item.createdAt === token.createdAt && item.tokenNumber < token.tokenNumber)).length : 0;
  const wait = estimateWaitMinutes(queue, token);
  useEffect(() => {
    const near = token?.status === QUEUE_STATUSES.WAITING && ahead <= 2;
    if (!near || !alertsEnabled || alerted.current) return;
    alerted.current = true;
    if ('Notification' in window && Notification.permission === 'granted') new Notification('Your stationery queue turn is near', { body: `${ahead} token${ahead === 1 ? '' : 's'} ahead of ${token.tokenNumber}.` });
    try { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) { const context = new Audio(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.connect(gain); gain.connect(context.destination); oscillator.frequency.value = 880; gain.gain.value = 0.035; oscillator.start(); oscillator.stop(context.currentTime + 0.12); oscillator.onended = () => context.close(); } } catch { /* audio is optional */ }
  }, [token, ahead, alertsEnabled]);
  const enableAlerts = async () => { if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission(); setAlertsEnabled(true); alerted.current = false; };
  const cancel = () => { persist(queue.filter((item) => item.id !== tokenId)); saveActiveToken(null); setTokenId(null); };
  return <section><h1>My Token</h1>{token && ahead <= 2 && token.status === QUEUE_STATUSES.WAITING && <aside className="notice" role="status">Your turn is near! {ahead} token{ahead === 1 ? '' : 's'} ahead.</aside>}
    <TokenCard token={token} position={ahead + 1} wait={wait} />
    {token?.status === QUEUE_STATUSES.WAITING && 'Notification' in window && <button type="button" className="button-secondary" onClick={enableAlerts}>Enable turn-near alert</button>}
    {!token ? <Link className="button-link" to="/generate">Generate a token</Link> : token.status === QUEUE_STATUSES.WAITING ? <button type="button" className="button-secondary" onClick={cancel}>Cancel token and leave queue</button> : null}
    {token && <button type="button" className="button-secondary print-button" onClick={() => window.print()}>Print token receipt</button>}
  </section>;
}
