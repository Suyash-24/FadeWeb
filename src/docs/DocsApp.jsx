import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Hash,
  Lightbulb,
  Map as MapIcon,
  Menu,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import DocsTopologyCanvas from './DocsTopologyCanvas';
import RuntimeDock from './RuntimeDock';
import SearchPaletteModal from './SearchPaletteModal';
import ScriptPlayground from './ScriptPlayground';
import SecurityMatrixWidget from './SecurityMatrixWidget';
import {
  INVITE_URL,
  STATIONS,
  STATIONS_BY_ID,
  SUPPORT_URL,
  TEMPLATE_VARS,
  TRACKS,
} from './data';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs', active: true },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
];

const LS_VISITED = 'fade-docs-visited';
const LS_STEPS = 'fade-docs-steps';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) || fallback : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function copyText(text, onSuccess) {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      onSuccess?.();
    } catch {
      // ignore clipboard errors
    }
    document.body.removeChild(ta);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => onSuccess?.(), fallback);
  } else {
    fallback();
  }
}

/* Inline prose formatter tuned for Dark Obsidian manual canvas */
function RichProseDark({ text, onCopy, onNavigateStation }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('`') && part.endsWith('`')) {
          const code = part.slice(1, -1);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onCopy(code)}
              title={`Copy ${code}`}
              className="mx-0.5 inline-flex items-center rounded border border-[#fb7185]/30 bg-[#a31c29]/18 px-1.5 py-0.5 font-mono-tech text-[0.86em] font-medium text-[#fecdd3] transition-colors hover:border-[#fb7185] hover:bg-[#a31c29]/45 hover:text-white cursor-pointer"
            >
              {code}
            </button>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (match) {
          const [, label, href] = match;
          if (href.startsWith('#')) {
            const targetId = href.slice(1);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onNavigateStation(targetId)}
                className="font-medium text-[#fda4af] underline decoration-[#fda4af]/45 underline-offset-4 hover:text-white hover:decoration-white cursor-pointer"
              >
                {label}
              </button>
            );
          }
          const external = /^https?:/.test(href);
          return (
            <a
              key={idx}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#fda4af] underline decoration-[#fda4af]/45 underline-offset-4 hover:text-white hover:decoration-white"
            >
              {label}
            </a>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

/* ── Chameleon Floating Navigation Pill ───────────────────────────────── */
function DocsNavbar({ tone = 'light' }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 bottom-5 sm:top-5 sm:bottom-auto z-50 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-[44rem] pointer-events-auto">
        <div
          data-tone={tone}
          className="chameleon-pill relative rounded-full border backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.22)]"
          style={{
            backgroundColor: 'var(--pill-body)',
            borderColor: 'var(--pill-border)',
            color: 'var(--pill-ink)',
          }}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
            <a
              href="/"
              aria-label="fade home"
              className="group inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full"
            >
              <img
                src={tone === 'dark' ? 'logo-dark.png' : 'logo.png'}
                alt=""
                className="h-5 w-5 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-[15.5px] font-semibold tracking-[-0.03em]">fade</span>
            </a>

            <nav aria-label="Main navigation" className="hidden sm:flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`px-2.5 py-1.5 rounded-full text-[13.5px] font-medium transition-opacity ${
                    item.active
                      ? 'opacity-100 underline decoration-[#e11d48]/80 underline-offset-4'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-[-0.015em] transition-transform hover:scale-[1.03]"
                style={{
                  backgroundColor: 'var(--pill-btn-bg)',
                  color: 'var(--pill-btn-fg)',
                }}
              >
                <span>Invite</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className="inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--pill-border)' }}
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-x-0 bottom-14 sm:top-14 sm:bottom-auto rounded-3xl border p-3 backdrop-blur-2xl shadow-2xl sm:hidden"
                style={{
                  backgroundColor: 'var(--pill-body)',
                  borderColor: 'var(--pill-border)',
                  color: 'var(--pill-ink)',
                }}
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium hover:bg-white/10"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-45" />
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

/* ── Dark Route Spine Navigation List ─────────────────────────────────── */
function RouteRailDark({ tracks, activeId, visitedMap, onSelect, onReset }) {
  const visitedCount = STATIONS.filter((s) => visitedMap[s.id]).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono-tech text-[10.5px]">
        <span className="uppercase tracking-[0.14em] text-zinc-500">
          {visitedCount} / {STATIONS.length} read
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-zinc-500 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {tracks.map((track) => (
        <div key={track.id}>
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: track.accent }}
            />
            <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
              {track.ord} · {track.name}
            </span>
          </div>

          <div className="ml-1 border-l border-white/[0.08] pl-3 space-y-0.5">
            {track.stations.map((st) => {
              const active = st.id === activeId;
              const seen = !!visitedMap[st.id];
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelect(st.id)}
                  className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/[0.08] font-medium text-white'
                      : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="docs-dark-spy-bar"
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      className="absolute -left-[13px] h-3.5 w-[2px] rounded-full"
                      style={{ backgroundColor: track.accent }}
                    />
                  )}
                  <span className="truncate">{st.title}</span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      active ? 'bg-[#fda4af]' : seen ? 'bg-zinc-600' : 'bg-zinc-800'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DocsApp() {
  const [navTone, setNavTone] = useState('light');
  const [heroInView, setHeroInView] = useState(false);

  // Track scope filter ('all' or track.id) + active station synchronized by Scroll-Spy & click
  const [trackFilter, setTrackFilter] = useState('all');
  const [activeId, setActiveId] = useState(() => {
    const h = window.location.hash.replace('#', '');
    return STATIONS_BY_ID[h] ? h : STATIONS[0].id;
  });

  // Live preview override when clicking a command row inside the manual
  const [previewOverride, setPreviewOverride] = useState({ stationId: null, cmd: null });

  // Modals & Drawers
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Persisted Browser Progress
  const [visitedMap, setVisitedMap] = useState(() => {
    const saved = readJsonStorage(LS_VISITED, {});
    const h = window.location.hash.replace('#', '');
    const initId = STATIONS_BY_ID[h] ? h : STATIONS[0].id;
    return { ...saved, [initId]: true };
  });
  const [doneSteps, setDoneSteps] = useState(() => readJsonStorage(LS_STEPS, {}));

  const lenisRef = useRef(null);
  const heroWrapRef = useRef(null);
  const heroLeftRef = useRef(null);
  const heroGraphRef = useRef(null);
  const mainSheetRef = useRef(null);
  const bridgeDotRef = useRef(null);
  const topShelfRef = useRef(null);
  const toastTimerRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);

  const visibleTracks = useMemo(
    () => (trackFilter === 'all' ? TRACKS : TRACKS.filter((t) => t.id === trackFilter)),
    [trackFilter]
  );

  const activeStation = STATIONS_BY_ID[activeId] || STATIONS[0];
  const setupCompletedCount = [0, 1, 2, 3].filter((i) => !!doneSteps[`s${i}`]).length;
  const visitedCount = STATIONS.filter((s) => visitedMap[s.id]).length;

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  const handleCopy = useCallback(
    (text) => {
      copyText(text, () => showToast(`Copied ${text}`));
    },
    [showToast]
  );

  const markVisited = useCallback((id) => {
    setVisitedMap((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      writeJsonStorage(LS_VISITED, next);
      return next;
    });
  }, []);

  const toggleSetupStep = useCallback((key) => {
    setDoneSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      writeJsonStorage(LS_STEPS, next);
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    const clean = { [activeId]: true };
    setVisitedMap(clean);
    setDoneSteps({});
    writeJsonStorage(LS_VISITED, clean);
    writeJsonStorage(LS_STEPS, {});
    showToast('Progress cleared');
  }, [activeId, showToast]);

  const jumpToStation = useCallback(
    (id) => {
      const target = STATIONS_BY_ID[id];
      if (!target) return;

      setMobileMapOpen(false);
      setPaletteOpen(false);
      document.documentElement.style.overflow = '';
      document.documentElement.style.paddingRight = '';
      lenisRef.current?.start();
      setActiveId(id);
      setPreviewOverride({ stationId: null, cmd: null });
      markVisited(id);

      if (trackFilter !== 'all' && target.trackId !== trackFilter) {
        setTrackFilter('all');
      }

      try {
        history.replaceState(null, '', `#${id}`);
      } catch {
        // ignore
      }

      isProgrammaticScrollRef.current = true;
      requestAnimationFrame(() => {
        const el = document.getElementById(`station-${id}`);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 0.95, offset: -112 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
        setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 700);
      });
    },
    [markVisited, trackFilter]
  );

  // Initial URL Hash Navigation
  useEffect(() => {
    const h = window.location.hash.replace('#', '');
    if (h && STATIONS_BY_ID[h]) {
      setTimeout(() => jumpToStation(h), 200);
    }
    const onHash = () => {
      const nextH = window.location.hash.replace('#', '');
      if (STATIONS_BY_ID[nextH]) jumpToStation(nextH);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [jumpToStation]);

  // Lenis Smooth Scroll + Chameleon Navbar Tone + Parallax Hero Choreography
  useEffect(() => {
    setHeroInView(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
    }

    const sections = Array.from(document.querySelectorAll('[data-nav-tone]'));
    const checkTone = () => {
      const probeY = window.innerWidth < 640 ? window.innerHeight - 60 : 56;
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          setNavTone(sec.getAttribute('data-nav-tone') || 'light');
          break;
        }
      }
    };

    const updateScroll = () => {
      checkTone();
      const vh = window.innerHeight || 900;

      if (mainSheetRef.current && topShelfRef.current) {
        const mr = mainSheetRef.current.getBoundingClientRect();
        const inDark = Math.min(1, Math.max(0, (32 - mr.top) / 48));
        const aboveFooter = Math.min(1, Math.max(0, (mr.bottom - 120) / 80));
        topShelfRef.current.style.opacity = (inDark * aboveFooter).toFixed(3);
      }

      if (reduced) return;
      const topSec = document.getElementById('top');
      if (topSec) {
        const r = topSec.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, topSec.offsetHeight * 0.72)));
        const ease = prog * prog;
        if (heroWrapRef.current) {
          heroWrapRef.current.style.transform = `translate3d(0, ${(ease * 38).toFixed(1)}px, 0) scale(${(1 - ease * 0.036).toFixed(4)})`;
          heroWrapRef.current.style.opacity = Math.max(0.28, 1 - prog * 0.65).toFixed(3);
        }
        if (heroLeftRef.current) {
          heroLeftRef.current.style.transform = `translate3d(${(-ease * 2.2).toFixed(2)}vw, 0, 0)`;
        }
        if (heroGraphRef.current) {
          heroGraphRef.current.style.transform =
            prog > 0.002
              ? `perspective(1100px) rotateX(${(ease * 6).toFixed(2)}deg) translate3d(${(ease * 1.6).toFixed(2)}vw, 0, 0)`
              : '';
        }
      }

      if (mainSheetRef.current && bridgeDotRef.current) {
        const mr = mainSheetRef.current.getBoundingClientRect();
        const seamProg = Math.min(1, Math.max(0, (vh * 0.92 - mr.top) / (vh * 0.55)));
        bridgeDotRef.current.style.transform = `translate3d(-50%, ${(seamProg * 28).toFixed(1)}px, 0) scale(${(0.75 + seamProg * 0.45).toFixed(2)})`;
        bridgeDotRef.current.style.opacity = Math.sin(seamProg * Math.PI * 0.85).toFixed(3);
      }
    };

    let raf = 0;
    const tick = (now) => {
      lenis?.raf(now);
      raf = requestAnimationFrame(tick);
    };

    updateScroll();
    lenis?.on('scroll', updateScroll);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      lenis?.off?.('scroll', updateScroll);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      lenis?.destroy();
    };
  }, []);

  // Lock background + Lenis scrolling whenever Spotlight Search or Mobile Station Drawer is open
  useEffect(() => {
    if (!paletteOpen && !mobileMapOpen) return undefined;

    const html = document.documentElement;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlPaddingRight = html.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

    html.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      html.style.paddingRight = `${scrollbarWidth}px`;
    }
    lenisRef.current?.stop();

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.paddingRight = prevHtmlPaddingRight;
      lenisRef.current?.start();
    };
  }, [paletteOpen, mobileMapOpen]);

  // Scroll-Spy across visible stations inside #main -> updates Left Rail + Sticky Right Runtime Dock!
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-station-spy]'));
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topHit = visible[0];
        if (!topHit) return;
        const id = topHit.target.getAttribute('data-station-spy');
        if (id && STATIONS_BY_ID[id]) {
          setActiveId(id);
          setPreviewOverride((prev) => (prev.stationId === id ? prev : { stationId: null, cmd: null }));
          markVisited(id);
        }
      },
      { rootMargin: '-20% 0px -62% 0px', threshold: 0.01 }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [markVisited, visibleTracks]);

  // Global Keyboard Shortcuts: '/' or Cmd/Ctrl+K opens Spotlight Palette
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }

      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#f6f6f9] text-zinc-950">
      <DocsNavbar tone={navTone} />

      {/* Smooth Obsidian Top Horizon Shelf (desktop only): keeps middle column cleanly faded at y=96px matching sticky side rails */}
      <div
        ref={topShelfRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden h-28 opacity-0 lg:block"
        style={{
          background:
            'linear-gradient(to bottom, #07070a 0%, #07070a 56%, rgba(7, 7, 10, 0.86) 78%, rgba(7, 7, 10, 0) 100%)',
        }}
      />

      <SearchPaletteModal
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectStation={jumpToStation}
      />

      {/* ── BAND 01: Daylight Porcelain Architectural Atlas Hero (Flipped Polarity!) ── */}
      <section
        id="top"
        data-nav-tone="light"
        className={`relative overflow-hidden bg-[#f6f6f9] pt-24 pb-24 sm:pt-28 sm:pb-32 text-zinc-950 ${
          heroInView ? 'in-view' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 z-10"
          style={{
            background:
              'linear-gradient(to bottom, rgba(246, 246, 249, 0) 0%, rgba(226, 224, 232, 0.55) 65%, rgba(7, 7, 10, 0.14) 100%)',
          }}
        />
        <div ref={heroWrapRef} className="relative z-10 mx-auto max-w-[88rem] px-5 sm:px-10 will-change-transform">
          {/* Top Architectural Index Rule */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-900/[0.09] pb-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            <span>01 / Fade System Atlas</span>
            <span className="hidden sm:inline text-zinc-700">
              {TRACKS.length} Tracks · {STATIONS.length} Stations · Verified Against Runtime
            </span>
            <span className="text-[#a31c29]">
              {visitedCount} / {STATIONS.length} Read
            </span>
          </div>

          {/* Monumental Header + Live Interactive System Graph */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center">
            <div ref={heroLeftRef} className="min-w-0 will-change-transform">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Complete Reference Manual
              </p>

              <h1 className="font-display mt-4 text-[clamp(3.2rem,6.6vw,6rem)] leading-[0.91] tracking-[-0.048em]">
                <span className="line-mask">
                  <span className="line-rise text-zinc-950">Fade</span>
                </span>
                <span className="line-mask">
                  <span className="line-rise text-zinc-400" style={{ transitionDelay: '85ms' }}>
                    Atlas.
                  </span>
                </span>
              </h1>

              <p className="mt-5 max-w-[27rem] text-[15px] leading-[1.66] text-zinc-600">
                Inspect every node of Fade&apos;s security engine, modular configuration layers,{' '}
                <code className="font-mono-tech text-zinc-950">pgvector</code> AI, and{' '}
                <code className="font-mono-tech text-zinc-950">{'{script}'}</code> compiler — scroll
                continuously below with a live Discord output dock pinned beside you.
              </p>

              {/* Center Command Palette Trigger */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="inline-flex items-center gap-3 rounded-full border border-zinc-900/15 bg-white px-5 py-2.5 text-[13.5px] font-medium text-zinc-800 shadow-[0_8px_24px_rgba(9,9,11,0.06)] hover:border-zinc-950 hover:text-zinc-950 transition-all cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Jump to station or flag...</span>
                  <kbd className="rounded border border-zinc-900/12 bg-zinc-50 px-1.5 py-0.5 font-mono-tech text-[10px] text-zinc-500">
                    ⌘K /
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStation('getting-started')}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-[13.5px] font-semibold text-white hover:scale-[1.03] transition-transform cursor-pointer"
                >
                  <span>10s Setup ({setupCompletedCount}/4)</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive SVG Spline Architecture Map */}
            <div ref={heroGraphRef} className="min-w-0 w-full will-change-transform">
              <DocsTopologyCanvas
                activeTrackId={activeStation.trackId}
                onSelectTrack={(tid) => setTrackFilter(tid)}
                onSelectStation={jumpToStation}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 02: Continuous Dark Obsidian Monolith Sheet Rising Over Porcelain Atlas ── */}
      {/* overflow-x-clip keeps both Left & Right lg:sticky panels active without clipping page */}
      <section
        id="main"
        ref={mainSheetRef}
        data-nav-tone="dark"
        className="relative z-20 -mt-10 overflow-x-clip rounded-t-[28px] sm:rounded-t-[46px] border-t border-white/[0.12] bg-[#07070a] pt-12 pb-24 text-white shadow-[0_-36px_96px_rgba(7,7,10,0.34)] sm:pt-14 sm:pb-32"
      >
        {/* Crimson Horizon Seam Glow + Signal Conduit Bridging Hero -> Manual */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44"
          style={{
            background:
              'radial-gradient(ellipse 68% 100% at 50% 0%, rgba(163, 28, 41, 0.22) 0%, rgba(225, 29, 72, 0.06) 45%, transparent 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-10 w-[1px] -translate-x-1/2 bg-gradient-to-b from-[#fda4af]/70 via-[#e11d48]/35 to-transparent"
        >
          <span
            ref={bridgeDotRef}
            className="absolute left-1/2 top-0 h-2 w-2 rounded-full bg-[#fda4af] shadow-[0_0_12px_#e11d48] will-change-transform"
          />
        </div>

        {/* Top Track Switcher + Mobile Drawer Trigger */}
        <div className="relative z-10 mx-auto max-w-[88rem] px-5 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileMapOpen(true)}
                className="inline-flex lg:hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono-tech text-[11px] text-white cursor-pointer"
              >
                <MapIcon className="h-3.5 w-3.5 text-[#fda4af]" />
                <span>Stations</span>
              </button>

              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                  trackFilter === 'all'
                    ? 'bg-white text-zinc-950 font-semibold'
                    : 'border border-white/12 bg-white/[0.03] text-zinc-400 hover:text-white'
                }`}
              >
                All Tracks ({STATIONS.length})
              </button>

              {TRACKS.map((tr) => {
                const active = trackFilter === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setTrackFilter(tr.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#a31c29] text-white font-medium'
                        : 'border border-white/10 bg-white/[0.025] text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: active ? '#fff' : tr.accent }}
                    />
                    <span>{tr.name}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono-tech text-[11px] text-zinc-400 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
            >
              <Search className="h-3 w-3" />
              <span>Search (/)</span>
            </button>
          </div>

          {/* 3-Zone Engineering Manual Layout: Left Sticky Rail / Center Continuous Flow / Right Sticky Morphing Runtime */}
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[225px_minmax(0,1fr)_390px] xl:grid-cols-[235px_minmax(0,1fr)_435px] lg:items-start">
            {/* LEFT STICKY ROUTE SPINE (hidden native scrollbar to prevent white Windows slider chrome) */}
            <aside aria-label="Station route spine" className="hidden lg:block lg:sticky lg:top-24">
              <div className="relative">
                <div
                  data-lenis-prevent
                  className="no-scrollbar max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 pb-10"
                >
                  <RouteRailDark
                    tracks={visibleTracks}
                    activeId={activeId}
                    visitedMap={visitedMap}
                    onSelect={jumpToStation}
                    onReset={resetProgress}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#07070a] to-transparent"
                />
              </div>
            </aside>

            {/* CENTER CONTINUOUS MANUAL FLOW */}
            <div className="min-w-0 space-y-16">
              {visibleTracks.map((track) => (
                <div key={track.id} className="space-y-14">
                  {/* Track Chapter Banner */}
                  <div className="border-b border-white/[0.1] pb-5">
                    <div className="flex items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: track.accent }}
                      />
                      <span>
                        Track {track.ord} · {track.name}
                      </span>
                    </div>
                    <p className="mt-2 text-[14.5px] text-zinc-400">{track.summary}</p>
                  </div>

                  {/* Stations inside Track */}
                  {track.stations.map((st, sIdx) => {
                    const isSpyActive = activeId === st.id;
                    return (
                      <article
                        key={st.id}
                        id={`station-${st.id}`}
                        data-station-spy={st.id}
                        className="scroll-mt-28 border-b border-white/[0.07] pb-14 last:border-b-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 font-mono-tech text-[11px]">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                isSpyActive
                                  ? 'bg-[#a31c29] text-white'
                                  : 'border border-white/12 bg-white/[0.03] text-zinc-400'
                              }`}
                            >
                              {track.ord}.{String(sIdx + 1).padStart(2, '0')}
                            </span>
                            {st.badge && (
                              <span className="text-[#fda4af]/85 uppercase tracking-[0.12em]">
                                {st.badge}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopy(`${window.location.origin}/docs#${st.id}`)}
                            className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] text-zinc-500 hover:text-white transition-colors cursor-pointer"
                          >
                            <Hash className="h-3 w-3" />
                            <span>#{st.id}</span>
                          </button>
                        </div>

                        <h2 className="font-display mt-3.5 text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.02] tracking-[-0.04em] text-white">
                          {st.title}
                        </h2>
                        <p className="mt-3 text-[15px] leading-[1.68] text-zinc-300">{st.lead}</p>

                        {/* Render Station Blocks */}
                        <div className="mt-6 space-y-5">
                          {st.blocks.map((block, bIdx) => {
                            if (block.type === 'p') {
                              return (
                                <p key={bIdx} className="text-[14.5px] leading-[1.72] text-zinc-400">
                                  <RichProseDark
                                    text={block.text}
                                    onCopy={handleCopy}
                                    onNavigateStation={jumpToStation}
                                  />
                                </p>
                              );
                            }

                            if (block.type === 'h') {
                              return (
                                <h3
                                  key={bIdx}
                                  className="font-display pt-4 text-[18px] tracking-[-0.025em] text-white border-t border-white/[0.07]"
                                >
                                  {block.text}
                                </h3>
                              );
                            }

                            if (block.type === 'grid') {
                              return (
                                <div key={bIdx} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  {block.items.map((item) => (
                                    <div
                                      key={item.title}
                                      className="rounded-xl border border-white/[0.08] bg-[#0c0c12] p-4"
                                    >
                                      <div className="font-display text-[14.5px] text-white">
                                        {item.title}
                                      </div>
                                      <p className="mt-1 text-[13px] leading-[1.6] text-zinc-400">
                                        <RichProseDark
                                          text={item.desc}
                                          onCopy={handleCopy}
                                          onNavigateStation={jumpToStation}
                                        />
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              );
                            }

                            if (block.type === 'cmds') {
                              return (
                                <div
                                  key={bIdx}
                                  className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0b0b10] divide-y divide-white/[0.07]"
                                >
                                  {block.items.map((row) => {
                                    const baseCmd = row.cmd.split(/\s+\/\s+|\s+[<\[]/)[0].trim();
                                    return (
                                      <div
                                        key={row.cmd}
                                        className="flex flex-col justify-between gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 hover:bg-white/[0.025] transition-colors"
                                      >
                                        <div className="min-w-0">
                                          <div className="font-mono-tech text-[12.5px] font-semibold text-[#fecdd3]">
                                            {row.cmd}
                                          </div>
                                          <p className="mt-0.5 text-[13px] text-zinc-400">
                                            <RichProseDark
                                              text={row.desc}
                                              onCopy={handleCopy}
                                              onNavigateStation={jumpToStation}
                                            />
                                          </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1.5 self-start sm:self-center">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setActiveId(st.id);
                                              setPreviewOverride({ stationId: st.id, cmd: baseCmd });
                                            }}
                                            title="Run sample output in right dock"
                                            className="hidden lg:inline-flex items-center gap-1 rounded border border-white/12 bg-white/[0.04] px-2 py-1 font-mono-tech text-[10px] text-zinc-300 hover:border-[#fb7185]/50 hover:text-white cursor-pointer"
                                          >
                                            <Play className="h-2.5 w-2.5 text-[#fda4af]" />
                                            <span>Preview</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleCopy(baseCmd)}
                                            className="inline-flex items-center gap-1 rounded border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[10.5px] text-zinc-300 hover:border-white/30 hover:text-white cursor-pointer"
                                          >
                                            <Copy className="h-3 w-3 opacity-65" />
                                            <span>Copy</span>
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            }

                            if (block.type === 'steps') {
                              return (
                                <ol key={bIdx} className="space-y-3">
                                  {block.items.map((step, stepIdx) => {
                                    const stepKey = `s${stepIdx}`;
                                    const checked = block.persist ? !!doneSteps[stepKey] : false;
                                    return (
                                      <li
                                        key={step.title}
                                        className={`rounded-xl border p-4 transition-colors ${
                                          checked
                                            ? 'border-white/15 bg-white/[0.04]'
                                            : 'border-white/[0.08] bg-[#0b0b10]'
                                        }`}
                                      >
                                        <div className="flex items-start gap-3.5">
                                          {block.persist ? (
                                            <button
                                              type="button"
                                              onClick={() => toggleSetupStep(stepKey)}
                                              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono-tech text-[11px] font-semibold cursor-pointer ${
                                                checked
                                                  ? 'border-white bg-white text-zinc-950'
                                                  : 'border-white/25 text-zinc-300 hover:border-white'
                                              }`}
                                            >
                                              {checked ? <Check className="h-3.5 w-3.5" /> : stepIdx + 1}
                                            </button>
                                          ) : (
                                            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-zinc-950 font-mono-tech text-[11px] font-semibold">
                                              {stepIdx + 1}
                                            </span>
                                          )}

                                          <div className="min-w-0 flex-1">
                                            <div
                                              className={`text-[14.5px] font-semibold ${
                                                checked ? 'text-zinc-500 line-through' : 'text-white'
                                              }`}
                                            >
                                              {step.title}
                                            </div>
                                            <p className="mt-1 text-[13.5px] leading-[1.6] text-zinc-400">
                                              <RichProseDark
                                                text={step.desc}
                                                onCopy={handleCopy}
                                                onNavigateStation={jumpToStation}
                                              />
                                            </p>
                                            {step.cmds && (
                                              <div className="mt-3 flex flex-wrap gap-1.5">
                                                {step.cmds.map((sc) => (
                                                  <button
                                                    key={sc.cmd}
                                                    type="button"
                                                    onClick={() => handleCopy(sc.cmd)}
                                                    className="inline-flex items-center gap-1.5 rounded border border-[#fb7185]/30 bg-[#a31c29]/18 px-2.5 py-1 font-mono-tech text-[11px] text-[#fecdd3] hover:border-[#fb7185] hover:text-white cursor-pointer"
                                                  >
                                                    <span>{sc.cmd}</span>
                                                    <Copy className="h-2.5 w-2.5 opacity-60" />
                                                  </button>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </li>
                                    );
                                  })}
                                </ol>
                              );
                            }

                            if (block.type === 'note') {
                              const isWarn = block.tone === 'warn';
                              return (
                                <div
                                  key={bIdx}
                                  className={`flex items-start gap-3 rounded-xl border p-4 ${
                                    isWarn
                                      ? 'border-[#fb7185]/35 bg-[#a31c29]/12'
                                      : 'border-white/[0.1] bg-white/[0.03]'
                                  }`}
                                >
                                  {isWarn ? (
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#fda4af]" />
                                  ) : (
                                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300" />
                                  )}
                                  <div className="text-[13.5px] leading-[1.62] text-zinc-300">
                                    <div className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white">
                                      {block.title || (isWarn ? 'Important' : 'Studio Note')}
                                    </div>
                                    <div className="mt-1 text-zinc-400">
                                      <RichProseDark
                                        text={block.text}
                                        onCopy={handleCopy}
                                        onNavigateStation={jumpToStation}
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            if (block.type === 'widget') {
                              if (block.kind === 'variables') {
                                return (
                                  <div key={bIdx} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {TEMPLATE_VARS.map((tv) => (
                                      <button
                                        key={tv.token}
                                        type="button"
                                        onClick={() => handleCopy(tv.token)}
                                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0b0b10] px-3 py-2 text-left hover:border-white/25 transition-colors cursor-pointer"
                                      >
                                        <span className="font-mono-tech text-[11.5px] font-semibold text-[#fda4af]">
                                          {tv.token}
                                        </span>
                                        <span className="truncate text-[12px] text-zinc-500">
                                          {tv.desc}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                );
                              }
                              // Render interactive widgets inline ONLY on tablet/mobile (<1024px); desktop uses sticky right RuntimeDock!
                              if (block.kind === 'script-playground') {
                                return (
                                  <div key={bIdx} className="lg:hidden">
                                    <ScriptPlayground
                                      onCopy={handleCopy}
                                      defaultPresetId={
                                        st.id === 'welcome-goodbye'
                                          ? 'welcome-card'
                                          : 'welcome-embed'
                                      }
                                    />
                                  </div>
                                );
                              }
                              if (block.kind === 'antinuke-matrix') {
                                return (
                                  <div key={bIdx} className="lg:hidden">
                                    <SecurityMatrixWidget onCopy={handleCopy} />
                                  </div>
                                );
                              }
                            }

                            return null;
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* RIGHT STICKY MORPHING OBSIDIAN CONTEXT DOCK */}
            <aside className="hidden lg:block lg:sticky lg:top-24">
              <RuntimeDock
                activeStation={activeStation}
                previewCmd={
                  previewOverride.stationId === activeStation.id ? previewOverride.cmd : null
                }
                doneSteps={doneSteps}
                onToggleStep={toggleSetupStep}
                onCopy={handleCopy}
              />
            </aside>
          </div>
        </div>
      </section>

      {/* Mobile Route Map Drawer */}
      <AnimatePresence>
        {mobileMapOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              data-lenis-prevent
              onClick={() => setMobileMapOpen(false)}
              className="fixed inset-0 z-50 touch-none overscroll-contain bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              data-lenis-prevent
              className="no-scrollbar fixed inset-y-0 left-0 z-50 w-[86vw] max-w-[320px] overflow-y-auto overscroll-contain bg-[#0b0b10] p-5 text-white shadow-2xl border-r border-white/10 lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-[17px]">Station Map</span>
                <button
                  type="button"
                  onClick={() => setMobileMapOpen(false)}
                  aria-label="Close station map"
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/[0.06]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <RouteRailDark
                tracks={TRACKS}
                activeId={activeId}
                visitedMap={visitedMap}
                onSelect={jumpToStation}
                onReset={resetProgress}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── BAND 03: Clean Architectural Footer ─────────────────────────────── */}
      <footer
        data-nav-tone="dark"
        className="relative overflow-hidden border-t border-white/[0.08] bg-[#050507] py-16 text-white sm:py-20"
      >
        <div className="relative z-10 mx-auto max-w-[88rem] px-5 sm:px-10">
          <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-12 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                03 / Deploy &amp; Support
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.1rem,4.2vw,3.3rem)] leading-[0.96] tracking-[-0.045em]">
                Ready to wire your server?
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13.5px] font-semibold text-zinc-950 transition-transform hover:scale-[1.03]"
              >
                <span>Add Fade to Discord</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="commands"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-[13.5px] font-medium text-white hover:border-white/30"
              >
                <span>Commands Reference</span>
              </a>
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-[13.5px] font-medium text-white hover:border-white/30"
              >
                <span>Support Discord</span>
              </a>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center justify-between gap-4 font-mono-tech text-[11px] text-zinc-500 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
              <span className="text-zinc-300">FADEBOT.ME</span>
              <span>·</span>
              <span>
                {TRACKS.length} TRACKS · {STATIONS.length} STATIONS
              </span>
            </div>
            <div className="flex flex-wrap gap-5">
              <a href="/" className="hover:text-white transition-colors">
                Home
              </a>
              <a href="commands" className="hover:text-white transition-colors">
                Commands
              </a>
              <a href="faq" className="hover:text-white transition-colors">
                FAQ
              </a>
              <a href="embed" className="hover:text-white transition-colors">
                Embed
              </a>
              <a href="developers" className="hover:text-white transition-colors">
                Team
              </a>
              <a href="legal" className="hover:text-white transition-colors">
                Legal
              </a>
            </div>
            <span>© 2026 FADE</span>
          </div>
        </div>
      </footer>

      {/* Clipboard Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 sm:bottom-8 left-1/2 z-[10000] -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090d]/95 px-5 py-2.5 font-mono-tech text-[12.5px] text-white shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
