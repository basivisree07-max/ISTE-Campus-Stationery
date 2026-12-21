import type { ReactNode } from 'react';
import { ArrowLeft, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import type { UserRole } from '@/src/components/LoginPortal';
import { SESSION_STORAGE_KEY } from '@/src/services/queueStorage';

interface AppShellProps { children: ReactNode; role: UserRole | null; identifier?: string; onSignOut?: () => void; }
export default function AppShell({ children, role, identifier, onSignOut }: AppShellProps) {
  const navigate = useNavigate();
  const signOut = () => { localStorage.removeItem(SESSION_STORAGE_KEY); onSignOut?.(); navigate('/', { replace: true }); };
  const links = role === 'admin' ? [['/admin', 'Admin'], ['/queue', 'Queue'], ['/about', 'About'], ['/display', 'TV Display']] : role === 'student' ? [['/student', 'Dashboard'], ['/generate', 'Generate'], ['/my-token', 'My Token'], ['/queue', 'Queue'], ['/about', 'About'], ['/display', 'TV Display']] : [['/about', 'About'], ['/display', 'TV Display']];
  return <main data-inner-pages className="fixed inset-0 z-30 overflow-y-auto px-5 py-5 md:px-7 md:py-6" style={{ backgroundColor: 'rgba(244, 241, 234, 0.94)' }}>
    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border bg-[#fbfaf6]/90 px-4 text-[13px] font-medium text-[#141414] shadow-[0_4px_14px_rgba(20,16,12,0.06)] transition-colors hover:bg-white" style={{ borderColor: 'var(--line)' }}><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /><span>Back</span></button>
      <div className="font-display text-center text-[17px] font-bold leading-tight tracking-[-0.03em] text-[#141414] sm:text-[19px]">Campus Stationery &amp; Print Shop</div>
      {role ? <button type="button" onClick={signOut} className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border bg-[#fbfaf6]/90 px-4 text-[13px] font-medium text-[#141414] transition-colors hover:bg-white" style={{ borderColor: 'var(--line)' }}><LogOut className="h-3.5 w-3.5" aria-hidden="true" /><span>Sign out</span></button> : <div className="w-[82px]" aria-hidden="true" />}
      {role && <nav aria-label="Campus pages" className="order-4 flex w-full flex-wrap justify-center gap-2">{links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `rounded-full border px-3.5 py-2 text-[12px] font-medium transition-colors ${isActive ? 'bg-[#141414] text-[#f4f1ea]' : 'bg-[#fbfaf6]/80 text-[#5c5851] hover:bg-white'}`} style={{ borderColor: 'var(--line)' }}>{label}</NavLink>)}</nav>}
    </div>
    <div className="mx-auto my-8 w-full max-w-6xl">{children}</div>
    <div role="status" aria-live="polite" className="fixed bottom-7 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-[#141414] px-4 py-2 text-[13px] font-medium text-[#f4f1ea] shadow-[0_12px_32px_rgba(20,16,12,0.24)]" />
  </main>;
}
