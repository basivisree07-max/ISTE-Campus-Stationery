import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Shield,
  X,
} from 'lucide-react';
import { BOOKS, getBookImageUrl } from './data/books';
import { LoginPortal, UserRole } from './components/LoginPortal';
import AppShell from './components/AppShell';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import GenerateToken from './pages/GenerateToken';
import MyToken from './pages/MyToken';
import QueueStatus from './pages/QueueStatus';
import About from './pages/About';
import Display from './pages/Display';
import type { DemoSession } from './types/session';
import { SESSION_STORAGE_KEY } from './services/queueStorage';

interface SpringVec {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  o: number;
  open: number;
}

interface BookPhysics {
  p: SpringVec;
  v: SpringVec;
  tilt: number;
  released: boolean;
  seed: number;
  outAngle: number;
  lastOpen: number;
  lastGx: number;
}

interface RingTable {
  xs: Float32Array;
  ys: Float32Array;
  cumLen: Float32Array;
  totalLen: number;
}

const STIFFNESS: SpringVec = {
  x: 120,
  y: 120,
  z: 140,
  rx: 160,
  ry: 160,
  rz: 120,
  s: 170,
  o: 90,
  open: 110,
};

const DAMPING: SpringVec = {
  x: 17,
  y: 17,
  z: 20,
  rx: 18,
  ry: 18,
  rz: 15,
  s: 21,
  o: 19,
  open: 20,
};

const RING_SAMPLES = 720;
const THROW_TOASTS = ['Nice throw.', 'It always comes back.', 'Gravity: optional.'];

function computeBookMetrics(vw: number, vh: number) {
  const isMobile = vw < 760;
  const bw = isMobile
    ? Math.min(vw * 0.3, 140)
    : Math.max(130, Math.min(vw * 0.128, 230));
  const bh = bw * 1.327;
  const d = bw * 0.085;
  return { vw, vh, isMobile, bw, bh, d };
}

function buildSuperellipseRing(vw: number, vh: number, isMobile: boolean): RingTable {
  const cx = vw * 0.5;
  const cy = vh * 0.53;
  const radX = vw * (isMobile ? 0.5 : 0.42);
  const radY = vh * (isMobile ? 0.42 : 0.43);

  const xs = new Float32Array(RING_SAMPLES + 1);
  const ys = new Float32Array(RING_SAMPLES + 1);
  const cumLen = new Float32Array(RING_SAMPLES + 1);

  let total = 0;
  for (let i = 0; i <= RING_SAMPLES; i++) {
    const theta = (i / RING_SAMPLES) * Math.PI * 2 - Math.PI / 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);
    const x = cx + Math.sign(ct) * Math.pow(Math.abs(ct), 0.5) * radX;
    const y = cy + Math.sign(st) * Math.pow(Math.abs(st), 0.5) * radY;
    xs[i] = x;
    ys[i] = y;
    if (i > 0) {
      total += Math.hypot(x - xs[i - 1], y - ys[i - 1]);
    }
    cumLen[i] = total;
  }

  return { xs, ys, cumLen, totalLen: total };
}

function sampleRingByArc(ring: RingTable, uRaw: number): { x: number; y: number } {
  let u = uRaw % 1;
  if (u < 0) u += 1;
  const targetLen = u * ring.totalLen;

  let lo = 0;
  let hi = RING_SAMPLES;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ring.cumLen[mid] < targetLen) lo = mid + 1;
    else hi = mid;
  }
  const idx = Math.max(1, lo);
  const segStart = ring.cumLen[idx - 1];
  const segLen = ring.cumLen[idx] - segStart || 1;
  const t = (targetLen - segStart) / segLen;
  return {
    x: ring.xs[idx - 1] + (ring.xs[idx] - ring.xs[idx - 1]) * t,
    y: ring.ys[idx - 1] + (ring.ys[idx] - ring.ys[idx - 1]) * t,
  };
}

function createZeroVec(): SpringVec {
  return { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0, open: 0 };
}

function Landing() {
  const navigate = useNavigate();
  const [loginRole, setLoginRole] = useState<UserRole | null>(null);
  const [focusIdx, setFocusIdx] = useState<number | null>(null);
  const [focusReady, setFocusReady] = useState(false);
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const bookRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shadowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const tooltipTitleRef = useRef<HTMLSpanElement | null>(null);
  const tooltipAuthorRef = useRef<HTMLSpanElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const focusOpenTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    focusIdx: null as number | null,
    loginOpen: false,
    coverOpenTarget: 0,
  });

  const engineRef = useRef<{
    metrics: ReturnType<typeof computeBookMetrics>;
    ring: RingTable;
    books: BookPhysics[];
    phase: number;
    phaseV: number;
    mx: number;
    my: number;
    px: number;
    py: number;
    hovered: number | null;
    dragging: number | null;
    dragStartX: number;
    dragStartY: number;
    dragLastX: number;
    dragLastY: number;
    dragVx: number;
    dragVy: number;
    dragMoved: boolean;
    spinningBg: boolean;
    spinLastX: number;
    startTime: number;
    lastFrame: number;
    depthOrder: number[];
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast({ msg, id: Date.now() + Math.random() });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    stateRef.current.loginOpen = loginRole !== null;
    if (loginRole !== null && tooltipRef.current) {
      tooltipRef.current.style.opacity = '0';
    }
  }, [loginRole]);

  useEffect(() => {
    stateRef.current.focusIdx = focusIdx;
    if (focusOpenTimerRef.current) {
      window.clearTimeout(focusOpenTimerRef.current);
      focusOpenTimerRef.current = null;
    }

    if (focusIdx !== null) {
      document.body.classList.add('focus');
      stateRef.current.coverOpenTarget = 0;
      setFocusReady(false);
      const readyRaf = requestAnimationFrame(() => setFocusReady(true));
      focusOpenTimerRef.current = window.setTimeout(() => {
        if (stateRef.current.focusIdx === focusIdx) {
          stateRef.current.coverOpenTarget = 0.92;
        }
        focusOpenTimerRef.current = null;
      }, 650);
      return () => {
        cancelAnimationFrame(readyRaf);
        if (focusOpenTimerRef.current) {
          window.clearTimeout(focusOpenTimerRef.current);
          focusOpenTimerRef.current = null;
        }
      };
    } else {
      document.body.classList.remove('focus');
      stateRef.current.coverOpenTarget = 0;
      setFocusReady(false);
    }
  }, [focusIdx]);

  const stepFocus = useCallback((dir: 1 | -1) => {
    setFocusIdx((cur) => {
      if (cur === null) return null;
      return (cur + dir + BOOKS.length) % BOOKS.length;
    });
  }, []);

  // Main spring-physics requestAnimationFrame engine
  useEffect(() => {
    const metrics = computeBookMetrics(window.innerWidth, window.innerHeight);
    const ring = buildSuperellipseRing(metrics.vw, metrics.vh, metrics.isMobile);

    const applyMetricsCss = (m: ReturnType<typeof computeBookMetrics>) => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.style.setProperty('--w', `${m.bw}px`);
      stage.style.setProperty('--h', `${m.bh}px`);
      stage.style.setProperty('--d', `${m.d}px`);
    };
    applyMetricsCss(metrics);

    const books: BookPhysics[] = BOOKS.map((b, i) => ({
      p: {
        x: metrics.vw * 0.5,
        y: metrics.vh * 0.5,
        z: -120,
        rx: 0,
        ry: 0,
        rz: b.baseTilt * 1.4,
        s: 0.15,
        o: 0,
        open: 0,
      },
      v: createZeroVec(),
      tilt: b.baseTilt,
      released: false,
      seed: b.seed,
      outAngle: (i / BOOKS.length) * Math.PI * 2 - Math.PI / 2,
      lastOpen: -1,
      lastGx: 999,
    }));

    const engine = {
      metrics,
      ring,
      books,
      phase: 0,
      phaseV: 0,
      mx: 0.5,
      my: 0.5,
      px: metrics.vw * 0.5,
      py: metrics.vh * 0.5,
      hovered: null as number | null,
      dragging: null as number | null,
      dragStartX: 0,
      dragStartY: 0,
      dragLastX: 0,
      dragLastY: 0,
      dragVx: 0,
      dragVy: 0,
      dragMoved: false,
      spinningBg: false,
      spinLastX: 0,
      startTime: performance.now(),
      lastFrame: performance.now(),
      depthOrder: BOOKS.map((_, i) => i),
    };
    engineRef.current = engine;

    const onResize = () => {
      const next = computeBookMetrics(window.innerWidth, window.innerHeight);
      engine.metrics = next;
      engine.ring = buildSuperellipseRing(next.vw, next.vh, next.isMobile);
      applyMetricsCss(next);
    };

    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.focusIdx !== null || stateRef.current.loginOpen) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      engine.phaseV += delta * 0.00009;
    };

    const onPointerMove = (e: PointerEvent) => {
      const { vw, vh } = engine.metrics;
      engine.px = e.clientX;
      engine.py = e.clientY;
      engine.mx = vw > 0 ? e.clientX / vw : 0.5;
      engine.my = vh > 0 ? e.clientY / vh : 0.5;

      if (engine.dragging !== null) {
        const dx = e.clientX - engine.dragLastX;
        const dy = e.clientY - engine.dragLastY;
        engine.dragVx = engine.dragVx * 0.55 + dx * 0.45;
        engine.dragVy = engine.dragVy * 0.55 + dy * 0.45;
        engine.dragLastX = e.clientX;
        engine.dragLastY = e.clientY;

        if (Math.hypot(e.clientX - engine.dragStartX, e.clientY - engine.dragStartY) >= 6) {
          engine.dragMoved = true;
        }
        return;
      }

      if (engine.spinningBg) {
        const dx = e.clientX - engine.spinLastX;
        engine.spinLastX = e.clientX;
        engine.phaseV += dx * 0.00038;
        return;
      }

      const tip = tooltipRef.current;
      if (
        tip &&
        engine.hovered !== null &&
        stateRef.current.focusIdx === null &&
        !stateRef.current.loginOpen
      ) {
        const tx = Math.min(vw - 220, Math.max(16, e.clientX + 18));
        const ty = Math.min(vh - 56, Math.max(16, e.clientY - 46));
        tip.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
    };

    const onPointerUp = () => {
      if (engine.dragging !== null) {
        const idx = engine.dragging;
        const bp = engine.books[idx];
        bookRefs.current[idx]?.classList.remove('is-dragging');

        if (!engine.dragMoved) {
          setFocusIdx(idx);
        } else {
          bp.v.x = engine.dragVx * 60;
          bp.v.y = engine.dragVy * 60;
          bp.v.rz += engine.dragVx * 6;
          if (Math.hypot(engine.dragVx, engine.dragVy) > 5.5) {
            showToast(THROW_TOASTS[Math.floor(Math.random() * THROW_TOASTS.length)]);
          }
        }
        engine.dragging = null;
      }

      if (engine.spinningBg) {
        engine.spinningBg = false;
        stageRef.current?.classList.remove('is-spinning');
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    let rafId = 0;
    const keys: Array<keyof SpringVec> = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'open'];

    const frame = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - engine.lastFrame) / 1000));
      engine.lastFrame = now;
      const elapsed = (now - engine.startTime) / 1000;

      const { vw, vh, isMobile, bw, bh } = engine.metrics;
      const { focusIdx: curFocus, loginOpen, coverOpenTarget } = stateRef.current;

      if (curFocus === null) {
        engine.phase += 0.035 * dt + engine.phaseV;
      }
      engine.phaseV *= 0.93;
      if (Math.abs(engine.phaseV) < 0.00001) engine.phaseV = 0;

      const subDt = dt / 4;

      for (let i = 0; i < BOOKS.length; i++) {
        const bp = engine.books[i];

        if (!bp.released && elapsed >= 0.25 + i * 0.07) {
          bp.released = true;
          const ang = bp.outAngle;
          bp.v.x += Math.cos(ang) * 260;
          bp.v.y += Math.sin(ang) * 220;
          bp.v.s += 1.6;
        }

        const isHovered =
          engine.hovered === i && engine.dragging === null && curFocus === null && !loginOpen;
        const isDragged = engine.dragging === i;

        let tx = vw * 0.5;
        let ty = vh * 0.5;
        let tz = 0;
        let trx = 0;
        let tryy = 0;
        let trz = bp.tilt;
        let ts = 1;
        let to = bp.released ? 1 : 0;
        let topen = 0;

        if (!bp.released) {
          tz = -120;
          ts = 0.15;
          to = 0;
        } else if (isDragged) {
          bp.p.x = engine.px;
          bp.p.y = engine.py;
          bp.v.x = 0;
          bp.v.y = 0;
          tx = engine.px;
          ty = engine.py;
          tz = 110;
          ts = 1.1;
          trz = bp.tilt + engine.dragVx * 2.2;
          tryy = engine.dragVx * 3;
          trx = -engine.dragVy * 3;
        } else if (curFocus !== null) {
          if (i === curFocus) {
            if (isMobile) {
              ts = Math.min(1.18, (0.34 * vh) / bh);
              tx = vw * 0.5;
              ty = vh * 0.34;
            } else {
              ts = Math.min(1.6, (0.56 * vh) / bh);
              tx = Math.max(bw * ts * 1.5 + 30, 0.53 * vw - (bw * ts) / 2 - 24);
              ty = 0.5 * vh;
            }
            tz = 120;
            trz = 0;
            tryy = -12 + (engine.mx - 0.5) * 10;
            trx = (engine.my - 0.5) * -8;
            topen = coverOpenTarget;
          } else {
            const ang = Math.atan2(bp.p.y - vh * 0.5, bp.p.x - vw * 0.5);
            const fallbackAng =
              Number.isFinite(ang) &&
              (Math.abs(bp.p.x - vw * 0.5) > 2 || Math.abs(bp.p.y - vh * 0.5) > 2)
                ? ang
                : bp.outAngle;
            tx = vw * 0.5 + Math.cos(fallbackAng) * (vw * 0.62);
            ty = vh * 0.5 + Math.sin(fallbackAng) * (vh * 0.62);
            tz = -180;
            ts = 0.68;
            trz = bp.tilt + Math.cos(fallbackAng) * 28;
            to = 0;
          }
        } else {
          const u = engine.phase / (Math.PI * 2) + i / BOOKS.length;
          const pt = sampleRingByArc(engine.ring, u);
          const depth = 0.6 + bp.seed * 0.8;

          tx = pt.x;
          ty = pt.y;
          ts = 1;

          // Keep the top-center wordmark clear
          const dxTop = Math.abs(tx - vw * 0.5);
          if (ty < vh * 0.48 && dxTop < vw * 0.2) {
            const c = Math.cos((dxTop / (vw * 0.2)) * (Math.PI / 2));
            const topBoost = c * c;
            ty -= topBoost * (vh * 0.17 + bh * 0.35) * (1 - (ty / (vh * 0.48)) * 0.35);
            ts *= 1 - 0.25 * topBoost;
          }

          tx += (engine.mx - 0.5) * -38 * depth;
          ty += (engine.my - 0.5) * -26 * depth + Math.sin(elapsed * 0.7 + i * 1.7) * 5;
          trz = bp.tilt + Math.sin(elapsed * 0.55 + i * 1.3) * 2.2;
          trx = (engine.my - 0.5) * -16;
          tryy = (engine.mx - 0.5) * 22;

          if (!isHovered && !isMobile && !loginOpen) {
            const rxp = tx - engine.px;
            const ryp = ty - engine.py;
            const dist = Math.hypot(rxp, ryp);
            const radius = bw * 1.25;
            if (dist > 0.001 && dist < radius) {
              const force = Math.pow(1 - dist / radius, 1.4) * (bw * 0.35);
              tx += (rxp / dist) * force;
              ty += (ryp / dist) * force;
            }
          }
        }

        if (isHovered && bp.released) {
          tz = 70;
          ts = 1.07;
          trz = bp.tilt * 0.45;
          topen = 0.06;
        }

        const targetVec: SpringVec = {
          x: tx,
          y: ty,
          z: tz,
          rx: trx,
          ry: tryy,
          rz: trz,
          s: ts,
          o: to,
          open: topen,
        };

        for (let step = 0; step < 4; step++) {
          for (let k = 0; k < keys.length; k++) {
            const key = keys[k];
            if (isDragged && (key === 'x' || key === 'y')) continue;
            const accel =
              (targetVec[key] - bp.p[key]) * STIFFNESS[key] - bp.v[key] * DAMPING[key];
            bp.v[key] += accel * subDt;
            bp.p[key] += bp.v[key] * subDt;
          }
        }

        if (bp.p.o < 0) bp.p.o = 0;
        if (bp.p.o > 1) bp.p.o = 1;
        if (bp.p.open < 0) bp.p.open = 0;
        if (bp.p.open > 1) bp.p.open = 1;
      }

      engine.depthOrder.sort((a, b) => {
        if (a === curFocus) return 1;
        if (b === curFocus) return -1;
        if (a === engine.dragging) return 1;
        if (b === engine.dragging) return -1;
        if (a === engine.hovered) return 1;
        if (b === engine.hovered) return -1;
        return engine.books[a].p.z - engine.books[b].p.z;
      });

      for (let order = 0; order < engine.depthOrder.length; order++) {
        const i = engine.depthOrder[order];
        const bp = engine.books[i];
        const el = bookRefs.current[i];
        const sh = shadowRefs.current[i];

        if (el) {
          const tx = bp.p.x - bw * 0.5;
          const ty = bp.p.y - bh * 0.5;
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${bp.p.z.toFixed(1)}px) rotateZ(${bp.p.rz.toFixed(2)}deg) rotateX(${bp.p.rx.toFixed(2)}deg) rotateY(${bp.p.ry.toFixed(2)}deg) scale(${bp.p.s.toFixed(3)})`;
          el.style.opacity = bp.p.o.toFixed(3);
          el.style.zIndex = String(10 + order * 2);
          el.style.pointerEvents =
            !loginOpen && bp.p.o > 0.25 && (curFocus === null || i === curFocus) ? 'auto' : 'none';

          if (Math.abs(bp.p.open - bp.lastOpen) > 0.001) {
            bp.lastOpen = bp.p.open;
            el.style.setProperty('--open', bp.p.open.toFixed(3));
          }

          const gx = Math.max(-42, Math.min(42, bp.p.ry * 1.65 - bp.p.rx * 0.6));
          if (Math.abs(gx - bp.lastGx) > 0.1) {
            bp.lastGx = gx;
            el.style.setProperty('--gx', gx.toFixed(1));
          }
        }

        if (sh) {
          const lift = Math.max(0, bp.p.z);
          const offX = 12 + lift * 0.22;
          const offY = 22 + lift * 0.34;
          const shAlpha = Math.max(0.08, 1 - lift / 220) * bp.p.o;
          const shScale = bp.p.s * (0.94 + lift * 0.0011);
          const sx = bp.p.x - bw * 0.5 + offX;
          const sy = bp.p.y - bh * 0.5 + offY;

          sh.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, -2px) rotateZ(${(bp.p.rz * 0.92).toFixed(2)}deg) scale(${shScale.toFixed(3)})`;
          sh.style.opacity = (shAlpha * 0.85).toFixed(3);
          sh.style.zIndex = String(9 + order * 2);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stateRef.current.loginOpen) return;
      if (e.key === 'Escape' && focusIdx !== null) {
        setFocusIdx(null);
      } else if (focusIdx !== null) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepFocus(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepFocus(-1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusIdx, stepFocus]);

  const handleBookPointerDown = (e: React.PointerEvent, idx: number) => {
    e.stopPropagation();
    const eng = engineRef.current;
    if (!eng || stateRef.current.loginOpen) return;

    if (stateRef.current.focusIdx !== null) {
      if (stateRef.current.focusIdx === idx) {
        stateRef.current.coverOpenTarget = stateRef.current.coverOpenTarget > 0.5 ? 0.06 : 0.92;
      }
      return;
    }

    eng.dragging = idx;
    eng.dragStartX = e.clientX;
    eng.dragStartY = e.clientY;
    eng.dragLastX = e.clientX;
    eng.dragLastY = e.clientY;
    eng.dragVx = 0;
    eng.dragVy = 0;
    eng.dragMoved = false;
    eng.hovered = null;

    if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
    bookRefs.current[idx]?.classList.add('is-dragging');
  };

  const handleBookPointerEnter = (idx: number) => {
    const eng = engineRef.current;
    if (!eng || eng.dragging !== null || stateRef.current.focusIdx !== null || stateRef.current.loginOpen)
      return;
    eng.hovered = idx;
    const book = BOOKS[idx];
    if (tooltipTitleRef.current) tooltipTitleRef.current.textContent = book.title;
    if (tooltipAuthorRef.current) tooltipAuthorRef.current.textContent = book.author;
    if (tooltipRef.current && !eng.metrics.isMobile) {
      tooltipRef.current.style.opacity = '1';
    }
  };

  const handleBookPointerLeave = (idx: number) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (eng.hovered === idx) {
      eng.hovered = null;
      if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || loginRole !== null) return;
    if (focusIdx !== null) {
      setFocusIdx(null);
      return;
    }
    const eng = engineRef.current;
    if (!eng) return;
    eng.spinningBg = true;
    eng.spinLastX = e.clientX;
    stageRef.current?.classList.add('is-spinning');
  };

  const focusedBook = focusIdx !== null ? BOOKS[focusIdx] : null;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* FULL-SCREEN 3D BOOK STAGE */}
      <div
        id="stage"
        ref={stageRef}
        className={loginRole !== null ? 'is-dimmed' : ''}
        onPointerDown={handleStagePointerDown}
        aria-label="Interactive 3D showcase"
      >
        {BOOKS.map((book, i) => (
          <React.Fragment key={book.id}>
            <div
              className="bshadow"
              ref={(el) => {
                shadowRefs.current[i] = el;
              }}
              aria-hidden="true"
            />

            <div
              className="book"
              role="button"
              tabIndex={-1}
              aria-label={`${book.title} by ${book.author}`}
              ref={(el) => {
                bookRefs.current[i] = el;
              }}
              style={
                {
                  '--cover': book.cover,
                  '--spine': book.spine,
                  '--end': book.endpaper,
                  '--open': 0,
                  '--gx': 0,
                } as React.CSSProperties
              }
              onPointerDown={(e) => handleBookPointerDown(e, i)}
              onPointerEnter={() => handleBookPointerEnter(i)}
              onPointerLeave={() => handleBookPointerLeave(i)}
            >
              <div className="b3d">
                <div className="bface bback" />
                <div className="bface bspine" />
                <div className="bface bedge-r" />
                <div className="bface bedge-t" />
                <div className="bface bedge-b" />

                <div className="bface page1">
                  <div>
                    <div className="page1-cat">{book.category}</div>
                    <div className="page1-title">{book.title}</div>
                    <p className="page1-note">{book.note}</p>
                  </div>
                  <div className="page1-foot">
                    <span className="page1-author">{book.author}</span>
                    <span>{book.year}</span>
                  </div>
                </div>

                <div className="bface bfront">
                  <div className="cv">
                    <img
                      src={getBookImageUrl(book.id, 900)}
                      alt={book.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                    />
                    <div className="cv-sheen" />
                  </div>
                  <div className="inside" />
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Hover cursor-following black pill tooltip */}
      <div
        ref={tooltipRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[70] flex items-center gap-2 whitespace-nowrap rounded-full bg-[#141414] px-3.5 py-1.5 text-xs text-[#f4f1ea] shadow-lg transition-opacity duration-150"
        style={{ opacity: 0 }}
      >
        <span ref={tooltipTitleRef} className="font-display font-semibold tracking-tight" />
        <span className="text-white/40">·</span>
        <span ref={tooltipAuthorRef} className="text-white/75" />
      </div>

      {/* CLEAN TOP WORDMARK ONLY */}
      {loginRole === null && (
        <header className="hero-ui hero-topbar-dim pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-5 pt-5 md:pt-7">
          <div className="font-display text-center text-[22px] font-bold leading-[0.95] tracking-[-0.04em] text-[#141414] sm:text-[25px]">
            Campus Stationery
            <br />
            &amp; Print Shop
          </div>
        </header>
      )}

      {/* CENTRE HERO COPY WITH ONLY STUDENT & ADMIN LOGIN BUTTONS */}
      {loginRole === null && (
        <section className="hero-copy" aria-label="Campus Stationery and Print Shop">
          <h1
            className="hero-headline font-display font-medium text-[#141414]"
            style={{
              fontSize: 'clamp(40px, 5.6vw, 90px)',
              letterSpacing: '-0.045em',
              lineHeight: 1.02,
            }}
          >
            <span className="line-mask">
              <span className="line-inner delay-1">No more long</span>
            </span>
            <span className="line-mask">
              <span className="line-inner delay-2">waiting queues</span>
            </span>
          </h1>

          <p className="mt-4 max-w-md text-[15px] text-[#86827a] md:text-[16px]">
            Order printouts, notebooks, and campus essentials ahead of pickup.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFocusIdx(null);
                setLoginRole('student');
                navigate('/login/student');
              }}
              className="cta-btn inline-flex h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full bg-[#141414] px-6 text-[14px] font-medium text-[#f4f1ea] shadow-[0_10px_28px_rgba(20,16,12,0.18)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Student Login</span>
              <ArrowRight className="cta-arrow h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setFocusIdx(null);
                setLoginRole('admin');
                navigate('/login/admin');
              }}
              className="inline-flex h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full border border-black/15 bg-[#fbfaf6]/88 px-6 text-[14px] font-medium text-[#141414] shadow-[0_6px_20px_rgba(20,16,12,0.06)] backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:border-[#141414] hover:bg-white active:scale-[0.98]"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Admin Login</span>
            </button>
          </div>
        </section>
      )}

      {/* FOCUS VIEW (clicking any orbiting book) */}
      {focusedBook && loginRole === null && (
        <>
          <button
            type="button"
            aria-label="Close focus view"
            onClick={() => setFocusIdx(null)}
            className="fixed left-5 top-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-[#141414] text-[#f4f1ea] shadow-[0_10px_26px_rgba(20,16,12,0.2)] transition-transform duration-200 hover:scale-105 active:scale-95 md:left-7 md:top-6"
          >
            <X className="h-4.5 w-4.5" />
          </button>

          <aside
            aria-label="Item details"
            className={`focus-panel fixed left-[57%] top-1/2 z-40 flex w-[min(38vw,460px)] -translate-y-1/2 flex-col items-start text-left ${
              focusReady ? 'is-open' : ''
            }`}
          >
            <div
              className="focus-panel-item text-[12px] font-semibold uppercase tracking-[0.12em] text-[#86827a]"
              style={{ transitionDelay: '0.06s' }}
            >
              {focusedBook.category} <span className="mx-1.5 opacity-40">·</span> {focusedBook.year}
            </div>

            <h2
              className="focus-panel-item font-display mt-2 font-semibold leading-[0.98] tracking-[-0.04em] text-[#141414]"
              style={{
                fontSize: 'clamp(34px, 4vw, 62px)',
                transitionDelay: '0.12s',
              }}
            >
              {focusedBook.title}
            </h2>

            <div
              className="focus-panel-item mt-2.5 text-[15px] text-[#5c5851]"
              style={{ transitionDelay: '0.18s' }}
            >
              by <span className="font-medium text-[#141414]">{focusedBook.author}</span>
            </div>

            <div
              className="focus-panel-item focus-meta-row mt-5 flex w-full items-center gap-6 border-y py-3.5 text-[12px]"
              style={{
                borderColor: 'var(--line)',
                transitionDelay: '0.24s',
              }}
            >
              <div>
                <div className="text-[#86827a]">Pages</div>
                <div className="font-display mt-0.5 text-[15px] font-semibold text-[#141414]">
                  {focusedBook.pages}
                </div>
              </div>
              <div>
                <div className="text-[#86827a]">Edition</div>
                <div className="font-display mt-0.5 text-[15px] font-semibold text-[#141414]">
                  Hardcover
                </div>
              </div>
              <div>
                <div className="text-[#86827a]">Score</div>
                <div className="font-display mt-0.5 text-[15px] font-semibold text-[#141414]">
                  {focusedBook.score} / 5
                </div>
              </div>
            </div>

            <p
              className="focus-panel-item focus-note-text mt-5 max-w-[42ch] text-[15px] leading-[1.6] text-[#3f3c37]"
              style={{ transitionDelay: '0.3s' }}
            >
              {focusedBook.note}
            </p>
          </aside>

          <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 md:bottom-6">
            <button
              type="button"
              aria-label="Previous item"
              onClick={() => stepFocus(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-[#fbfaf6]/90 text-[#141414] shadow-sm backdrop-blur-md transition-colors hover:bg-white"
              style={{ borderColor: 'var(--line)' }}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[52px] text-center text-[12px] font-medium text-[#86827a]">
              {focusIdx !== null ? focusIdx + 1 : 0} / {BOOKS.length}
            </span>
            <button
              type="button"
              aria-label="Next item"
              onClick={() => stepFocus(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-[#fbfaf6]/90 text-[#141414] shadow-sm backdrop-blur-md transition-colors hover:bg-white"
              style={{ borderColor: 'var(--line)' }}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {/* STUDENT & ADMIN LOGIN PAGE */}
      {loginRole !== null && (
        <LoginPortal initialRole={loginRole} onBack={() => { setLoginRole(null); navigate('/'); }} onRoleChange={(role) => navigate(`/login/${role}`)} />
      )}

      {/* CENTRED BLACK TOAST PILL */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-16 left-1/2 z-[100] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#141414] px-4 py-2 text-[13px] font-medium text-[#f4f1ea] shadow-[0_12px_32px_rgba(20,16,12,0.24)] transition-all duration-300 md:bottom-7 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        {toast?.msg ?? ''}
      </div>
    </div>
  );
}

function readSession(): DemoSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as DemoSession;
    return value && (value.role === 'student' || value.role === 'admin') && value.identifier ? value : null;
  } catch { return null; }
}

function LoginRoute({ onLogin }: { onLogin: (role: UserRole, identifier: string) => void }) {
  const { role: routeRole } = useParams(); const navigate = useNavigate();
  if (routeRole !== 'student' && routeRole !== 'admin') return <Navigate to="/login/student" replace />;
  return <LoginPortal initialRole={routeRole} onBack={() => navigate('/')} onRoleChange={(next) => navigate(`/login/${next}`)} onLogin={onLogin} />;
}

function AppRouter() {
  const navigate = useNavigate(); const [session, setSession] = useState<DemoSession | null>(readSession);
  const login = (role: UserRole, identifier: string) => {
    const name = (identifier.includes('@') ? identifier.split('@')[0] : identifier).replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
    const next = { role, identifier, displayName: role === 'admin' ? `${name} (Admin)` : name };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next)); setSession(next); navigate(role === 'admin' ? '/admin' : '/student', { replace: true });
  };
  const guarded = (roles: UserRole[], content: (value: DemoSession) => React.ReactNode) => {
    if (!session) return <Navigate to={`/login/${roles.includes('admin') && roles.length === 1 ? 'admin' : 'student'}`} replace />;
    if (!roles.includes(session.role)) return <Navigate to={session.role === 'admin' ? '/admin' : '/student'} replace />;
    return <AppShell role={session.role} identifier={session.identifier} onSignOut={() => setSession(null)}>{content(session)}</AppShell>;
  };
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Navigate to="/login/student" replace />} />
    <Route path="/login/:role" element={<LoginRoute onLogin={login} />} />
    <Route path="/student" element={guarded(['student'], (value) => <StudentDashboard session={value} />)} />
    <Route path="/generate" element={guarded(['student'], () => <GenerateToken />)} />
    <Route path="/my-token" element={guarded(['student'], () => <MyToken />)} />
    <Route path="/queue" element={guarded(['student', 'admin'], () => <QueueStatus />)} />
    <Route path="/admin" element={guarded(['admin'], (value) => <AdminDashboard session={value} />)} />
    <Route path="/about" element={<AppShell role={session?.role ?? null} identifier={session?.identifier} onSignOut={() => setSession(null)}><About /></AppShell>} />
    <Route path="/display" element={<Display />} />
    <Route path="*" element={<AppShell role={null}><section className="rounded-3xl border p-8 text-center" style={{ backgroundColor: 'rgba(251,250,246,0.94)', borderColor: 'var(--line)' }}><p className="text-[12px] uppercase tracking-[0.15em] text-[#86827a]">Not found</p><h1 className="font-display my-2 text-3xl font-semibold">This page is not here</h1><button type="button" onClick={() => navigate('/')} className="mt-3 rounded-full bg-[#141414] px-5 py-3 text-[13px] text-[#f4f1ea]">Return home</button></section></AppShell>} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AppRouter /></BrowserRouter>;
}
