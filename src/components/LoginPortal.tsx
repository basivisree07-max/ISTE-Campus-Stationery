import React, { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Printer,
  Shield,
  GraduationCap,
} from 'lucide-react';

export type UserRole = 'student' | 'admin';

export interface ShopOrder {
  id: string;
  token: string;
  studentName: string;
  studentId: string;
  item: string;
  copies: number;
  finish: string;
  status: 'Pending' | 'Printing' | 'Ready' | 'Picked up';
  time: string;
}

const STORAGE_KEY = 'campus_stationery_orders_v1';

const DEFAULT_ORDERS: ShopOrder[] = [
  {
    id: 'ord-101',
    token: 'A-14',
    studentName: 'Ananya Rao',
    studentId: 'CS24-081',
    item: 'A4 Color Printout (Lab Manual)',
    copies: 24,
    finish: 'Spiral Bound',
    status: 'Ready',
    time: '09:42',
  },
  {
    id: 'ord-102',
    token: 'A-15',
    studentName: 'Rohan Mehta',
    studentId: 'EC23-114',
    item: 'A4 B&W Notes (Signals)',
    copies: 48,
    finish: 'Stapled',
    status: 'Printing',
    time: '09:50',
  },
  {
    id: 'ord-103',
    token: 'A-16',
    studentName: 'Priya Nair',
    studentId: 'AR25-019',
    item: 'A3 Ruled Sketchbook + Fine Liner',
    copies: 1,
    finish: 'Pickup Pack',
    status: 'Pending',
    time: '09:56',
  },
];

function loadOrders(): ShopOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ORDERS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return DEFAULT_ORDERS;
  } catch {
    return DEFAULT_ORDERS;
  }
}

interface LoginPortalProps {
  initialRole: UserRole;
  onBack: () => void;
  onRoleChange?: (role: UserRole) => void;
  onLogin?: (role: UserRole, identifier: string) => void;
}

const ITEM_OPTIONS = [
  'A4 B&W Printout',
  'A4 Color Printout',
  'Lab Record Book (200p)',
  'A3 Drawing Sheet Pack',
  'Grid Notebook + Gel Pen',
];

const FINISH_OPTIONS = ['Loose', 'Stapled', 'Spiral Bound', 'Pickup Pack'];

export function LoginPortal({ initialRole, onBack, onRoleChange, onLogin }: LoginPortalProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{ role: UserRole; identifier: string; displayName: string } | null>(null);

  const [orders, setOrders] = useState<ShopOrder[]>(() => loadOrders());
  const [newItem, setNewItem] = useState(ITEM_OPTIONS[0]);
  const [newCopies, setNewCopies] = useState('12');
  const [newFinish, setNewFinish] = useState(FINISH_OPTIONS[1]);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  useEffect(() => {
    setRole(initialRole);
    setError(null);
  }, [initialRole]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  const handleRoleSwitch = (next: UserRole) => {
    setRole(next);
    setError(null);
    onRoleChange?.(next);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const idTrim = identifier.trim();
    if (!idTrim) {
      setError(role === 'student' ? 'Enter your student ID or campus email.' : 'Enter your admin email or staff ID.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setError(null);
    const namePart = idTrim.includes('@') ? idTrim.split('@')[0] : idTrim;
    const formatted = namePart
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    setSession({
      role,
      identifier: idTrim,
      displayName: role === 'admin' ? `${formatted} (Admin)` : formatted,
    });
    onLogin?.(role, idTrim);
  };

  const handleCreateOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    const qty = Math.max(1, Math.min(500, parseInt(newCopies, 10) || 1));
    const nextTokenNum = 14 + orders.length + 1;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const created: ShopOrder = {
      id: `ord-${Date.now()}`,
      token: `A-${nextTokenNum}`,
      studentName: session.displayName,
      studentId: session.identifier.includes('@')
        ? session.identifier.split('@')[0].toUpperCase()
        : session.identifier.toUpperCase(),
      item: newItem,
      copies: qty,
      finish: newFinish,
      status: 'Pending',
      time,
    };

    setOrders((prev) => [created, ...prev]);
    setOrderNotice(`Token ${created.token} reserved. Skip the counter until it shows Ready.`);
    window.setTimeout(() => setOrderNotice(null), 3200);
  };

  const handleUpdateStatus = (orderId: string, nextStatus: ShopOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
  };

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const printingCount = orders.filter((o) => o.status === 'Printing').length;
  const readyCount = orders.filter((o) => o.status === 'Ready').length;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto px-5 py-5 md:px-7 md:py-6"
      style={{
        backgroundColor: 'rgba(244, 241, 234, 0.84)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border bg-[#fbfaf6]/90 px-4 text-[13px] font-medium text-[#141414] shadow-[0_4px_14px_rgba(20,16,12,0.06)] transition-colors hover:bg-white"
          style={{ borderColor: 'var(--line)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="font-display text-center text-[17px] font-bold leading-tight tracking-[-0.03em] text-[#141414] sm:text-[19px]">
          Campus Stationery &amp; Print Shop
        </div>

        {session ? (
          <button
            type="button"
            onClick={() => {
              setSession(null);
              setPassword('');
              setError(null);
            }}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border bg-[#fbfaf6]/90 px-4 text-[13px] font-medium text-[#141414] transition-colors hover:bg-white"
            style={{ borderColor: 'var(--line)' }}
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        ) : (
          <div className="w-[82px]" aria-hidden="true" />
        )}
      </div>

      {/* Main Content */}
      {!session ? (
        <div className="mx-auto my-auto flex w-full max-w-[430px] flex-col py-8">
          <div
            className="rounded-3xl border p-6 shadow-[0_24px_64px_rgba(20,16,12,0.1)] sm:p-8"
            style={{
              backgroundColor: 'rgba(251, 250, 246, 0.94)',
              borderColor: 'var(--line)',
            }}
          >
            {/* Role Toggle Pill */}
            <div
              className="grid grid-cols-2 gap-1 rounded-full border p-1"
              style={{ borderColor: 'var(--line)', backgroundColor: 'rgba(20,20,20,0.03)' }}
            >
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-all ${
                  role === 'student'
                    ? 'bg-[#141414] text-[#f4f1ea] shadow-sm'
                    : 'text-[#86827a] hover:text-[#141414]'
                }`}
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-all ${
                  role === 'admin'
                    ? 'bg-[#141414] text-[#f4f1ea] shadow-sm'
                    : 'text-[#86827a] hover:text-[#141414]'
                }`}
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-[30px] font-semibold leading-[1.04] tracking-[-0.04em] text-[#141414]">
                {role === 'student' ? 'Student Login' : 'Admin Login'}
              </h2>
              <p className="mt-1.5 text-[14px] text-[#86827a]">
                {role === 'student'
                  ? 'Order printouts & stationery and track your pickup token.'
                  : 'Manage incoming print queues, binding jobs, and ready pickups.'}
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[#141414]">
                  {role === 'student' ? 'Student ID or email' : 'Admin email or staff ID'}
                </span>
                <input
                  type="text"
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={role === 'student' ? 'e.g. CS24-081 or name@campus.edu' : 'e.g. admin@campus.edu'}
                  className="h-11 w-full rounded-full border bg-white/80 px-4 text-[14px] text-[#141414] placeholder:text-[#a8a39a] transition-colors focus:border-[#141414] focus:bg-white focus:outline-none"
                  style={{ borderColor: 'var(--line)' }}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 w-full rounded-full border bg-white/80 pl-4 pr-11 text-[14px] text-[#141414] placeholder:text-[#a8a39a] transition-colors focus:border-[#141414] focus:bg-white focus:outline-none"
                    style={{ borderColor: 'var(--line)' }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#86827a] transition-colors hover:bg-black/5 hover:text-[#141414]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {error && <p className="text-[12px] font-medium text-[#b91c1c]">{error}</p>}

              <button
                type="submit"
                className="cta-btn mt-2 inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-6 text-[14px] font-medium text-[#f4f1ea] shadow-[0_10px_28px_rgba(20,16,12,0.16)] transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>{role === 'student' ? 'Sign in as Student' : 'Sign in as Admin'}</span>
                <ArrowRight className="cta-arrow h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <p className="mt-5 text-center text-[12px] text-[#86827a]">
              Local preview mode · Any valid ID and 4+ character password enters the {role} view.
            </p>
          </div>
        </div>
      ) : session.role === 'student' ? (
        /* STUDENT DASHBOARD */
        <div className="mx-auto my-8 grid w-full max-w-5xl gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* Place Order Card */}
          <form
            onSubmit={handleCreateOrder}
            className="rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)]"
            style={{ backgroundColor: 'rgba(251, 250, 246, 0.94)', borderColor: 'var(--line)' }}
          >
            <div className="text-[12px] font-medium text-[#86827a]">Student · {session.identifier}</div>
            <h2 className="font-display mt-1 text-[28px] font-semibold tracking-[-0.035em] text-[#141414]">
              New print order
            </h2>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Item</span>
                <select
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  className="h-11 w-full rounded-full border bg-white/85 px-4 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
                  style={{ borderColor: 'var(--line)' }}
                >
                  {ITEM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Qty / pages</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={newCopies}
                    onChange={(e) => setNewCopies(e.target.value)}
                    className="h-11 w-full rounded-full border bg-white/85 px-4 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
                    style={{ borderColor: 'var(--line)' }}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-medium text-[#141414]">Finish</span>
                  <select
                    value={newFinish}
                    onChange={(e) => setNewFinish(e.target.value)}
                    className="h-11 w-full rounded-full border bg-white/85 px-4 text-[13px] text-[#141414] focus:border-[#141414] focus:outline-none"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    {FINISH_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-5 text-[14px] font-medium text-[#f4f1ea] transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Reserve pickup token</span>
              </button>

              {orderNotice && (
                <div className="flex items-start gap-2 rounded-2xl border border-[#1f7a4c]/25 bg-[#1f7a4c]/10 px-3.5 py-2.5 text-[12px] text-[#14532d]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{orderNotice}</span>
                </div>
              )}
            </div>
          </form>

          {/* Student Queue List */}
          <div
            className="rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)]"
            style={{ backgroundColor: 'rgba(251, 250, 246, 0.94)', borderColor: 'var(--line)' }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
              <div>
                <h2 className="font-display text-[26px] font-semibold tracking-[-0.035em] text-[#141414]">
                  Pickup queue
                </h2>
                <p className="text-[13px] text-[#86827a]">Welcome back, {session.displayName}. Arrive only when your token is Ready.</p>
              </div>
              <span className="text-[12px] font-medium text-[#86827a]">{orders.length} active orders</span>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {orders.map((ord) => (
                <div key={ord.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-4">
                    <div className="font-display flex h-11 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141414] text-[14px] font-semibold text-[#f4f1ea]">
                      {ord.token}
                    </div>
                    <div>
                      <div className="font-display text-[16px] font-semibold tracking-tight text-[#141414]">
                        {ord.item}
                      </div>
                      <div className="text-[12px] text-[#86827a]">
                        {ord.copies} {ord.copies === 1 ? 'unit' : 'pages/units'} · {ord.finish} · {ord.time}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-[12px] font-semibold ${
                      ord.status === 'Ready'
                        ? 'text-[#1f7a4c]'
                        : ord.status === 'Printing'
                        ? 'text-[#b45309]'
                        : 'text-[#86827a]'
                    }`}
                  >
                    {ord.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ADMIN DASHBOARD */
        <div
          className="mx-auto my-8 w-full max-w-5xl rounded-3xl border p-6 shadow-[0_18px_48px_rgba(20,16,12,0.08)] sm:p-7"
          style={{ backgroundColor: 'rgba(251, 250, 246, 0.94)', borderColor: 'var(--line)' }}
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--line)' }}>
            <div>
              <div className="text-[12px] font-medium text-[#86827a]">Admin counter · {session.identifier}</div>
              <h2 className="font-display mt-1 text-[30px] font-semibold tracking-[-0.035em] text-[#141414]">
                Print &amp; stationery queue
              </h2>
            </div>

            <div className="flex items-center gap-6 text-[13px]">
              <div>
                <div className="text-[11px] text-[#86827a]">Pending</div>
                <div className="font-display text-[20px] font-semibold text-[#141414]">{pendingCount}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#86827a]">Printing</div>
                <div className="font-display text-[20px] font-semibold text-[#b45309]">{printingCount}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#86827a]">Ready</div>
                <div className="font-display text-[20px] font-semibold text-[#1f7a4c]">{readyCount}</div>
              </div>
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
            {orders.map((ord) => (
              <div key={ord.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="font-display flex h-11 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141414] text-[14px] font-semibold text-[#f4f1ea]">
                    {ord.token}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display truncate text-[16px] font-semibold tracking-tight text-[#141414]">
                      {ord.item}
                    </div>
                    <div className="text-[12px] text-[#86827a]">
                      {ord.studentName} · {ord.studentId} · {ord.copies} {ord.copies === 1 ? 'unit' : 'pages/units'} · {ord.finish}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`mr-2 text-[12px] font-semibold ${
                      ord.status === 'Ready'
                        ? 'text-[#1f7a4c]'
                        : ord.status === 'Printing'
                        ? 'text-[#b45309]'
                        : ord.status === 'Picked up'
                        ? 'text-[#86827a]'
                        : 'text-[#141414]'
                    }`}
                  >
                    {ord.status}
                  </span>

                  {ord.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(ord.id, 'Printing')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141414] px-4 text-[12px] font-medium text-[#f4f1ea] transition-opacity hover:opacity-85"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start printing</span>
                    </button>
                  )}

                  {ord.status === 'Printing' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(ord.id, 'Ready')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1f7a4c] px-4 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark ready</span>
                    </button>
                  )}

                  {ord.status === 'Ready' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(ord.id, 'Picked up')}
                      className="inline-flex h-9 items-center rounded-full border border-black/20 px-4 text-[12px] font-medium text-[#141414] transition-colors hover:bg-black/5"
                    >
                      Complete pickup
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
