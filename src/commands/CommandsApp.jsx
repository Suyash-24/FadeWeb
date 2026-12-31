import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Search,
  X,
} from 'lucide-react';
import HeroCommandsShader from './HeroCommandsShader';
import { useLiveStats } from '../lib/useLiveStats';
import {
  CATEGORY_TABS,
  MODULES,
  MODULES_BY_ID,
  TOTAL_COMMANDS,
  matchesTokens,
  searchFlatCommands,
  tokenizeQuery,
} from './data';

const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';
const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands', active: true },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
];

const DEMO_WORDS = ['ban', 'antinuke', 'play', 'askai', 'tempvoice', 'trapwire', 'rank', 'giveaway'];

const SCROLL_RIBBON_TERMS = [
  `${TOTAL_COMMANDS} COMMANDS`,
  'ANTINUKE · 11MS',
  '23 MODULES',
  'TEMPVOICE · 384K',
  'ZERO PAYWALL',
  'SERVER BRAIN · 1536D',
  'LOSSLESS · 320K',
  'MODERATION',
];

const HERO_SHARDS = [
  { modId: 'antinuke', label: 'antinuke trust', tag: '11ms', pos: 'top-[-18px] left-[22px]', expX: -95, expY: -65, amp: 7, speed: 0.72, ph: 0.3 },
  { modId: 'tempvoice', label: 'tempvoice setup', tag: '384k', pos: 'bottom-[-16px] right-[26px]', expX: 105, expY: 75, amp: 8, speed: 0.64, ph: 2.1 },
];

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

function HighlightText({ text, queryTokens, className = '' }) {
  if (!queryTokens || queryTokens.length === 0 || !text) {
    return <span className={className}>{text}</span>;
  }

  const low = text.toLowerCase();
  const mask = new Array(text.length).fill(false);
  queryTokens.forEach((tk) => {
    if (!tk) return;
    let from = 0;
    while (true) {
      const idx = low.indexOf(tk, from);
      if (idx === -1) break;
      for (let k = idx; k < idx + tk.length; k += 1) mask[k] = true;
      from = idx + tk.length;
    }
  });

  const parts = [];
  let buf = '';
  let on = false;
  for (let i = 0; i < text.length; i += 1) {
    if (mask[i] !== on) {
      if (buf) parts.push({ buf, on });
      buf = '';
      on = mask[i];
    }
    buf += text[i];
  }
  if (buf) parts.push({ buf, on });

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part.on ? (
          <mark
            key={idx}
            className="rounded-[3px] bg-[#e11d48]/30 px-0.5 text-[#fecdd3] font-medium"
          >
            {part.buf}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part.buf}</React.Fragment>
        )
      )}
    </span>
  );
}

/* ── Chameleon Floating Navigation Pill ───────────────────────────────── */
function CommandsNavbar({ tone = 'dark' }) {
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
                  className={`px-3 py-1.5 rounded-full text-[13.5px] font-medium transition-opacity ${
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

/* ── Live Micro-Telemetry Signal inside Flagship Plates ───────────────── */
function PlateMicroSignal({ modId, isPorcelain }) {
  if (modId === 'antinuke' || modId === 'security') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-[#fda4af]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e11d48] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#e11d48]" />
        </span>
        ARMED
      </span>
    );
  }
  if (modId === 'music') {
    return (
      <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
        {[0.5, 0.9, 0.4, 0.8].map((s, i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-[#e11d48]"
            style={{
              height: '12px',
              transformOrigin: 'bottom',
              animation: `eq-bar ${0.65 + i * 0.14}s ease-in-out ${i * 0.08}s infinite`,
            }}
          />
        ))}
      </span>
    );
  }
  if (modId === 'tempvoice') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
        384k
      </span>
    );
  }
  if (modId === 'utility') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-[#fb7185]" />
        1536d AI
      </span>
    );
  }
  return (
    <span
      className={`font-mono-tech text-[10px] ${isPorcelain ? 'text-zinc-400' : 'text-zinc-500'}`}
    >
      LIVE
    </span>
  );
}

/* ── Main Interactive Commands Experience ─────────────────────────────── */
export default function CommandsApp() {
  const [navTone, setNavTone] = useState('dark');
  const [prefix, setPrefix] = useState('/'); // '/' | 'f!'
  const [heroInView, setHeroInView] = useState(false);

  // Hero Console State
  const [pkValue, setPkValue] = useState('');
  const [demoQuery, setDemoQuery] = useState('');
  const [demoActive, setDemoActive] = useState(true);
  const [pkActiveIdx, setPkActiveIdx] = useState(0);

  // Module Directory Filters
  const [activeGroup, setActiveGroup] = useState('all');
  const [gridFilter, setGridFilter] = useState('');

  // Drawer Modal State
  const [sheetModId, setSheetModId] = useState(null);
  const [sheetSearch, setSheetSearch] = useState('');
  const [highlightedCmd, setHighlightedCmd] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Shared animation/physics refs (60fps zero re-renders)
  const heroTrackRef = useRef(null);
  const heroScrollRef = useRef(0);
  const shaderPulseRef = useRef(-99999);

  const heroLeftColRef = useRef(null);
  const heroLine1Ref = useRef(null);
  const heroLine2Ref = useRef(null);
  const heroMetaRef = useRef(null);
  const heroCueRef = useRef(null);
  const consoleWrapRef = useRef(null);
  const shardRefs = useRef([]);

  const ribbonRef = useRef(null);

  const browseRef = useRef(null);
  const ghostWatermarkRef = useRef(null);
  const cardScrollRefs = useRef([]);

  const footerRef = useRef(null);
  const closeLine1Ref = useRef(null);
  const closeLine2Ref = useRef(null);
  const wordmarkRef = useRef(null);

  const pkInputRef = useRef(null);
  const sheetInputRef = useRef(null);
  const sheetPanelRef = useRef(null);
  const toastTimerRef = useRef(0);
  const openerRef = useRef(null);
  const sheetModIdRef = useRef(null);
  sheetModIdRef.current = sheetModId;
  const lenisRef = useRef(null);
  const liveStats = useLiveStats({ pollMs: 25000 });
  const liveCommandCount = liveStats.commands || TOTAL_COMMANDS;
  const liveModuleCount = liveStats.modules || MODULES.length;

  const triggerShaderPulse = useCallback(() => {
    shaderPulseRef.current = performance.now();
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  const formatCmd = useCallback(
    (name, subName = null) => `${prefix}${name}${subName ? ` ${subName}` : ''}`,
    [prefix]
  );

  // ── Unified 60fps Scroll Choreography Engine (Hero Split, Shards, Velocity Ticker, 3D Card Cascade, Footer Split) ──
  useEffect(() => {
    setHeroInView(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.1,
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
          setNavTone(sec.getAttribute('data-nav-tone') || 'dark');
          break;
        }
      }
    };

    const updateScrollChoreography = () => {
      const vh = window.innerHeight || 900;

      // 1. Sticky 132vh Obsidian Hero Choreography (gentle split & depth recede under rising porcelain sheet)
      const hTrack = heroTrackRef.current;
      if (hTrack) {
        const r = hTrack.getBoundingClientRect();
        const total = Math.max(1, hTrack.offsetHeight - vh);
        const scrolled = Math.min(total, Math.max(0, -r.top));
        const p = hTrack.offsetHeight > vh + 40 ? scrolled / total : 0;
        heroScrollRef.current = p;

        if (!reduced) {
          const easeSplit = p * p;
          const shiftX = easeSplit * 5.2;
          const fadeHero = Math.max(0.28, 1 - p * 0.65);

          if (heroLine1Ref.current) {
            heroLine1Ref.current.style.transform = `translate3d(${(-shiftX).toFixed(2)}vw, 0, 0)`;
          }
          if (heroLine2Ref.current) {
            heroLine2Ref.current.style.transform = `translate3d(${shiftX.toFixed(2)}vw, 0, 0)`;
          }
          if (heroLeftColRef.current) {
            heroLeftColRef.current.style.opacity = fadeHero.toFixed(3);
          }
          if (heroMetaRef.current) {
            heroMetaRef.current.style.opacity = Math.max(0.2, 1 - p * 0.78).toFixed(3);
            heroMetaRef.current.style.transform = `translate3d(0, ${(easeSplit * 18).toFixed(1)}px, 0)`;
          }
          if (heroCueRef.current) {
            heroCueRef.current.style.opacity = Math.max(0, 1 - p * 2.2).toFixed(3);
          }
          if (consoleWrapRef.current) {
            const sc = 1 - easeSplit * 0.06;
            const op = Math.max(0.32, 1 - p * 0.62);
            consoleWrapRef.current.style.transform = `translate3d(0, ${(easeSplit * 16).toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
            consoleWrapRef.current.style.opacity = op.toFixed(3);
          }
        }
      }

      // 2. Scroll-Scrubbed Swiss Editorial Typographic Seam (seamless 33.333% loop strictly tied to scrollY)
      if (ribbonRef.current && !reduced) {
        const shiftPct = -((window.scrollY * 0.018) % 33.3333);
        ribbonRef.current.style.transform = `translate3d(${shiftPct.toFixed(3)}%, 0, 0)`;
      }

      // 2. Background Ghost Watermark Parallax inside Directory
      if (browseRef.current && ghostWatermarkRef.current && !reduced) {
        const br = browseRef.current.getBoundingClientRect();
        const prog = Math.min(1.5, Math.max(-0.5, (vh - br.top) / (vh + browseRef.current.offsetHeight)));
        ghostWatermarkRef.current.style.transform = `translate3d(${((0.5 - prog) * 180).toFixed(1)}px, 0, 0)`;
      }

      // 3. 3D Perspective Card Cascade Reveal on Scroll
      if (!reduced) {
        cardScrollRefs.current.forEach((el, idx) => {
          if (!el) return;
          const cr = el.getBoundingClientRect();
          // Reveal as card bottom/top crosses lower 98% -> 62% of viewport
          const colOffset = (idx % 4) * 0.035;
          const enter = Math.min(1, Math.max(0, (vh * (0.98 - colOffset) - cr.top) / (vh * 0.34)));
          const eased = 1 - Math.pow(1 - enter, 2.4);
          const tiltX = (1 - eased) * 12;
          const ty = (1 - eased) * 32;
          const sc = 0.94 + eased * 0.06;
          const op = 0.55 + eased * 0.45;
          el.style.opacity = op.toFixed(3);
          el.style.transform = `perspective(950px) rotateX(${tiltX.toFixed(2)}deg) translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
        });
      }

      // 4. Footer Kinetic Counter-Split Title Reveal
      if (footerRef.current && !reduced) {
        const fr = footerRef.current.getBoundingClientRect();
        const e = Math.min(1, Math.max(0, (vh * 0.96 - fr.top) / (vh * 0.56)));
        const ep = e * e * (3 - 2 * e);
        if (closeLine1Ref.current) {
          closeLine1Ref.current.style.transform = `translate3d(${((1 - ep) * -14).toFixed(2)}vw, 0, 0)`;
        }
        if (closeLine2Ref.current) {
          closeLine2Ref.current.style.transform = `translate3d(${((1 - ep) * 14).toFixed(2)}vw, 0, 0)`;
        }
      }
    };

    let pointerX = 0;
    let pointerY = 0;
    let smX = 0;
    let smY = 0;
    let raf = 0;
    const t0 = performance.now();

    const onPointer = (e) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const tick = (now) => {
      lenis?.raf(now);
      smX += (pointerX - smX) * 0.06;
      smY += (pointerY - smY) * 0.06;
      const t = (now - t0) * 0.001;
      const hp = heroScrollRef.current;

      if (!reduced) {
        const scEase = Math.pow(Math.min(1, hp / 0.65), 2);
        HERO_SHARDS.forEach((sh, i) => {
          const el = shardRefs.current[i];
          if (!el) return;
          const bobY = Math.sin(t * sh.speed + sh.ph) * sh.amp;
          const bobX = Math.cos(t * sh.speed * 0.8 + sh.ph) * (sh.amp * 0.6);
          const px = smX * 14 + bobX + sh.expX * scEase;
          const py = smY * 10 + bobY + sh.expY * scEase;
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
          el.style.opacity = Math.max(0, 1 - scEase * 1.4).toFixed(3);
        });
      }

      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      checkTone();
      updateScrollChoreography();
    };

    checkTone();
    updateScrollChoreography();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onPointer);
      lenis?.destroy();
    };
  }, []);

  // Re-run card cascade positions cleanly whenever category/filter changes visible cards
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const vh = window.innerHeight || 900;
    cardScrollRefs.current.forEach((el, idx) => {
      if (!el) return;
      const cr = el.getBoundingClientRect();
      const enter = Math.min(1, Math.max(0, (vh * 0.98 - cr.top) / (vh * 0.34)));
      const eased = 1 - Math.pow(1 - enter, 2.4);
      el.style.opacity = (0.55 + eased * 0.45).toFixed(3);
      el.style.transform = `perspective(950px) rotateX(${((1 - eased) * 12).toFixed(2)}deg) translate3d(0, ${((1 - eased) * 32).toFixed(1)}px, 0) scale(${(0.94 + eased * 0.06).toFixed(4)})`;
    });
  }, [activeGroup, gridFilter]);

  // Typewriter ghost demo before user interacts
  useEffect(() => {
    if (!demoActive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDemoActive(false);
      return;
    }

    let wordIdx = 0;
    let charIdx = 0;
    let dir = 1;
    let timer = 0;

    const step = () => {
      const word = DEMO_WORDS[wordIdx];
      if (dir > 0) {
        charIdx += 1;
        setDemoQuery(word.slice(0, charIdx));
        setPkActiveIdx(0);
        if (charIdx >= word.length) {
          dir = -1;
          timer = setTimeout(step, 1800);
          return;
        }
        timer = setTimeout(step, 85 + Math.random() * 55);
      } else {
        charIdx -= 1;
        setDemoQuery(word.slice(0, charIdx));
        if (charIdx <= 0) {
          dir = 1;
          wordIdx = (wordIdx + 1) % DEMO_WORDS.length;
          timer = setTimeout(step, 420);
          return;
        }
        timer = setTimeout(step, 34);
      }
    };

    timer = setTimeout(step, 450);
    return () => clearTimeout(timer);
  }, [demoActive]);

  const effectiveQuery = demoActive ? demoQuery : pkValue.replace(/^([/]|f!)+/i, '');
  const pkTokens = useMemo(() => tokenizeQuery(effectiveQuery), [effectiveQuery]);
  const pkResult = useMemo(() => searchFlatCommands(effectiveQuery, 5), [effectiveQuery]);

  useEffect(() => {
    if (pkActiveIdx >= pkResult.items.length) setPkActiveIdx(0);
  }, [pkResult.items.length, pkActiveIdx]);

  const stopDemo = useCallback(() => {
    if (demoActive) {
      setDemoActive(false);
      setDemoQuery('');
    }
  }, [demoActive]);

  const openSheet = useCallback((modId, opts = {}) => {
    const mod = MODULES_BY_ID[modId];
    if (!mod) return;
    if (!sheetModIdRef.current) openerRef.current = document.activeElement;
    setSheetModId(modId);
    setSheetSearch('');
    setHighlightedCmd(opts.cmd ? { cmd: opts.cmd, sub: opts.sub || null } : null);
    try {
      history.replaceState(null, '', `#${modId}`);
    } catch {
      // ignore
    }
  }, []);

  const closeSheet = useCallback(() => {
    setSheetModId(null);
    setSheetSearch('');
    setHighlightedCmd(null);
    try {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    } catch {
      // ignore
    }
    requestAnimationFrame(() => {
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    });
  }, []);

  useEffect(() => {
    if (sheetModId) {
      document.documentElement.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      document.documentElement.style.overflow = '';
      lenisRef.current?.start();
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [sheetModId]);

  useEffect(() => {
    const syncHash = () => {
      const id = location.hash.replace(/^#/, '');
      if (MODULES_BY_ID[id]) {
        setDemoActive(false);
        setSheetModId(id);
      } else {
        setSheetModId(null);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (sheetModId) {
        if (e.key === 'Escape') {
          if (document.activeElement === sheetInputRef.current && sheetSearch) {
            setSheetSearch('');
          } else {
            closeSheet();
          }
        } else if (e.key === '/' && document.activeElement !== sheetInputRef.current) {
          e.preventDefault();
          sheetInputRef.current?.focus();
        }
        return;
      }

      const tag = document.activeElement?.tagName;
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        stopDemo();
        pkInputRef.current?.focus();
        pkInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetModId, sheetSearch, closeSheet, stopDemo]);

  const visibleModules = useMemo(() => {
    const tk = tokenizeQuery(gridFilter);
    return MODULES.filter((m) => {
      if (activeGroup !== 'all' && m.group !== activeGroup) return false;
      if (!tk.length) return true;
      const hay = `${m.name} ${m.tagline} ${m.cmds
        .map((c) => `${c.n} ${c.d} ${c.subs ? c.subs.map((s) => `${s.n} ${s.d}`).join(' ') : ''}`)
        .join(' ')}`;
      return matchesTokens(hay, tk);
    });
  }, [activeGroup, gridFilter]);

  const activeModule = sheetModId ? MODULES_BY_ID[sheetModId] : null;
  const stepModule = useCallback(
    (delta) => {
      if (!activeModule) return;
      const next = MODULES[(activeModule.i + delta + MODULES.length) % MODULES.length];
      openSheet(next.id);
      if (sheetPanelRef.current) sheetPanelRef.current.scrollTop = 0;
    },
    [activeModule, openSheet]
  );

  const handleFooterPointer = (e) => {
    const wm = wordmarkRef.current;
    if (!wm) return;
    const wr = wm.getBoundingClientRect();
    wm.style.setProperty('--wx', `${(e.clientX - wr.left).toFixed(1)}px`);
    wm.style.setProperty('--wy', `${(e.clientY - wr.top).toFixed(1)}px`);
  };

  return (
    <div className="relative min-h-screen bg-[#07070a] text-white">
      <CommandsNavbar tone={navTone} />

      {/* ── SECTION 01: Obsidian Sticky 132vh Hero + Keystroke-Reactive WebGL Shader ── */}
      <section
        id="top"
        ref={heroTrackRef}
        data-nav-tone="dark"
        className={`relative min-h-[100svh] lg:h-[132vh] bg-[#07070a] ${
          heroInView ? 'in-view' : ''
        }`}
      >
        <div className="lg:sticky lg:top-0 flex min-h-[100svh] lg:h-[100svh] flex-col justify-between overflow-hidden pt-20 pb-10 sm:pt-24 sm:pb-12">
          {/* GPU Keystroke Shockwave & Liquid Crimson Obsidian Backdrop */}
          <HeroCommandsShader scrollRef={heroScrollRef} pulseRef={shaderPulseRef} />

          {/* Top Colontitle */}
          <div className="relative z-20 mx-auto flex w-full max-w-[82rem] items-center justify-between px-5 sm:px-10 text-[11.5px] font-medium text-zinc-500">
            <span className="font-mono-tech uppercase tracking-[0.14em]">
              01 / Command Reference
            </span>
            <span className="font-mono-tech text-zinc-400 tabular-nums">
              {liveCommandCount} commands · {liveModuleCount} modules
              {liveStats.latencyMs !== null ? ` · ${liveStats.latencyMs}ms ping` : ''}
            </span>
          </div>

          {/* Main Split Choreographed Stage */}
          <div className="relative z-20 mx-auto my-auto w-full max-w-[82rem] px-5 py-8 sm:px-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:items-center lg:gap-14">
              {/* Left: Counter-Splitting Editorial Title */}
              <div ref={heroLeftColRef} className="will-change-transform">
                <h1 className="font-display text-[clamp(2.8rem,6.1vw,5.4rem)] leading-[0.92] tracking-[-0.048em] text-white">
                  <span ref={heroLine1Ref} className="block will-change-transform">
                    <span className="line-mask">
                      <span className="line-rise">Every command,</span>
                    </span>
                  </span>
                  <span ref={heroLine2Ref} className="block will-change-transform">
                    <span className="line-mask">
                      <span
                        className="line-rise bg-gradient-to-r from-white via-zinc-200 to-[#fda4af] bg-clip-text text-transparent"
                        style={{ transitionDelay: '95ms' }}
                      >
                        one slash away.
                      </span>
                    </span>
                  </span>
                </h1>

                <div ref={heroMetaRef} className="will-change-transform">
                  <p className="mt-5 max-w-[31rem] text-[15px] leading-[1.65] text-zinc-400">
                    Type to pulse live results across {liveCommandCount} live commands and
                    subcommands, switch slash or prefix mode globally, and click any result to copy.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <div
                      role="group"
                      aria-label="Command syntax mode"
                      className="inline-flex items-center rounded-full border border-white/[0.12] bg-white/[0.04] p-1"
                    >
                      {[
                        { id: '/', label: '/ Slash' },
                        { id: 'f!', label: 'f! Prefix' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setPrefix(mode.id);
                            triggerShaderPulse();
                          }}
                          className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11.5px] transition-colors cursor-pointer ${
                            prefix === mode.id
                              ? 'bg-white text-zinc-950 font-semibold'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <a
                      href="#browse"
                      onClick={(e) => {
                        if (lenisRef.current) {
                          e.preventDefault();
                          lenisRef.current.scrollTo('#browse', { duration: 1.1 });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#fda4af] hover:decoration-[#fda4af]"
                    >
                      <span>Browse all {MODULES.length} modules</span>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right: Floating Spatial Command Console + Orbiting Quick-Jump Shards */}
              <div className="relative">
                {/* Floating Orbiting Command Shards */}
                {HERO_SHARDS.map((shard, sIdx) => (
                  <button
                    key={shard.modId}
                    ref={(el) => {
                      shardRefs.current[sIdx] = el;
                    }}
                    type="button"
                    onClick={() => openSheet(shard.modId)}
                    className={`hidden xl:inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#0e0c12]/90 px-3.5 py-1.5 font-mono-tech text-[11px] text-zinc-200 shadow-[0_14px_34px_rgba(0,0,0,0.6)] backdrop-blur-xl hover:border-[#fb7185]/50 hover:text-white transition-colors cursor-pointer absolute z-20 will-change-transform ${shard.pos}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48]" />
                    <span>
                      {prefix}
                      {shard.label}
                    </span>
                    <span className="text-[#fda4af]">{shard.tag}</span>
                  </button>
                ))}

                <div
                  ref={consoleWrapRef}
                  className="relative overflow-hidden rounded-[26px] border border-white/[0.13] bg-[#0b0b10]/88 p-3 sm:p-4 shadow-[0_36px_100px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl will-change-transform"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#fb7185]/55 to-transparent"
                  />

                  <div className="flex items-center justify-between px-3 pt-1 pb-2.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                    <span>
                      {pkTokens.length
                        ? `${pkResult.total} ${pkResult.total === 1 ? 'result' : 'results'} for "${effectiveQuery}"`
                        : 'Popular commands'}
                    </span>
                    <span className="hidden sm:inline text-[#fda4af]/85">
                      {demoActive ? 'Live preview' : 'Enter to open'}
                    </span>
                  </div>

                  {/* Live Matching Rows with Smooth Sliding Highlight */}
                  <ul
                    id="pk-listbox"
                    role="listbox"
                    aria-label="Matching commands"
                    className="min-h-[255px] space-y-1 px-1 pb-3"
                  >
                    {pkResult.items.length === 0 ? (
                      <li className="px-3 py-8 text-center text-[14px] text-zinc-500">
                        Nothing matching &ldquo;{effectiveQuery}&rdquo;. Try{' '}
                        <button
                          type="button"
                          onClick={() => {
                            stopDemo();
                            setPkValue('antinuke');
                            triggerShaderPulse();
                          }}
                          className="text-[#fda4af] underline cursor-pointer"
                        >
                          antinuke
                        </button>{' '}
                        or{' '}
                        <button
                          type="button"
                          onClick={() => {
                            stopDemo();
                            setPkValue('play');
                            triggerShaderPulse();
                          }}
                          className="text-[#fda4af] underline cursor-pointer"
                        >
                          play
                        </button>
                        .
                      </li>
                    ) : (
                      pkResult.items.map((item, idx) => {
                        const selected = idx === pkActiveIdx;
                        return (
                          <li
                            key={`${item.m.id}-${item.name}-${idx}`}
                            role="option"
                            aria-selected={selected}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => setPkActiveIdx(idx)}
                            onClick={() => {
                              stopDemo();
                              triggerShaderPulse();
                              openSheet(item.m.id, {
                                cmd: item.c.n,
                                sub: item.sub ? item.sub.n : null,
                              });
                            }}
                            className="relative grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 rounded-2xl px-3.5 py-2.5 cursor-pointer"
                          >
                            {selected && (
                              <motion.span
                                layoutId="pk-active-row"
                                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                                className="pointer-events-none absolute inset-0 rounded-2xl border border-[#fb7185]/25 bg-white/[0.075] shadow-[inset_2px_0_0_#e11d48]"
                              />
                            )}

                            <code className="relative z-10 font-mono-tech text-[13.5px] sm:text-[14px] font-semibold text-white truncate">
                              <span className="text-zinc-500">{prefix}</span>
                              <HighlightText text={item.c.n} queryTokens={pkTokens} />
                              {item.sub && (
                                <span className="text-[#fda4af] font-normal">
                                  {' '}
                                  <HighlightText text={item.sub.n} queryTokens={pkTokens} />
                                </span>
                              )}
                            </code>

                            <span className="relative z-10 hidden sm:block truncate text-[13px] text-zinc-400">
                              <HighlightText text={item.desc} queryTokens={pkTokens} />
                            </span>

                            <span className="relative z-10 justify-self-end rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono-tech text-[10.5px] text-zinc-300">
                              {item.m.name}
                            </span>
                          </li>
                        );
                      })
                    )}
                  </ul>

                  {/* Input Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const hit = pkResult.items[pkActiveIdx];
                      if (hit) {
                        stopDemo();
                        triggerShaderPulse();
                        openSheet(hit.m.id, {
                          cmd: hit.c.n,
                          sub: hit.sub ? hit.sub.n : null,
                        });
                      }
                    }}
                    role="search"
                    className="relative flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-black/55 px-4 py-3.5 focus-within:border-[#fb7185]/50 focus-within:ring-1 focus-within:ring-[#fb7185]/35 transition-all"
                  >
                    <span className="font-mono-tech text-[17px] font-semibold text-[#fb7185] select-none">
                      {prefix}
                    </span>

                    <div className="relative flex-1 min-w-0">
                      <label htmlFor="pk-search" className="sr-only">
                        Search Fade commands
                      </label>
                      <input
                        id="pk-search"
                        ref={pkInputRef}
                        type="search"
                        value={pkValue}
                        onFocus={stopDemo}
                        onPointerDown={stopDemo}
                        onChange={(e) => {
                          stopDemo();
                          setPkValue(e.target.value);
                          setPkActiveIdx(0);
                          triggerShaderPulse();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            if (pkResult.items.length) {
                              setPkActiveIdx((i) => (i + 1) % pkResult.items.length);
                              triggerShaderPulse();
                            }
                          } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            if (pkResult.items.length) {
                              setPkActiveIdx(
                                (i) => (i - 1 + pkResult.items.length) % pkResult.items.length
                              );
                              triggerShaderPulse();
                            }
                          } else if (e.key === 'Escape' && pkValue) {
                            setPkValue('');
                            setPkActiveIdx(0);
                          }
                        }}
                        placeholder={demoActive ? '' : 'Search any command, module, or action...'}
                        autoComplete="off"
                        spellCheck="false"
                        className="w-full bg-transparent text-[15.5px] sm:text-[16.5px] text-white placeholder-zinc-500 outline-none appearance-none [&::-webkit-search-cancel-button]:hidden"
                      />

                      {demoActive && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-[15.5px] sm:text-[16.5px] text-zinc-200"
                        >
                          <span>{demoQuery}</span>
                          <span className="ml-0.5 h-5 w-[1.5px] animate-pulse bg-[#fb7185]" />
                        </span>
                      )}
                    </div>

                    {pkValue ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPkValue('');
                          pkInputRef.current?.focus();
                        }}
                        className="rounded-md px-2 py-0.5 font-mono-tech text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                      >
                        Clear
                      </button>
                    ) : (
                      <kbd className="hidden sm:inline-flex items-center rounded-md border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono-tech text-[11px] text-zinc-400">
                        /
                      </kbd>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <div
            ref={heroCueRef}
            className="relative z-20 mx-auto hidden lg:flex w-full max-w-[82rem] items-center justify-between px-10 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500 will-change-opacity"
          >
            <span>Type to pulse shader · Click any row to open</span>
            <span>Scroll to cascade modules ↓</span>
          </div>
        </div>
      </section>

      {/* ── Rising Porcelain Folio (Seam + Module Directory rising cleanly over dark Hero) ── */}
      <div className="relative z-20 -mt-6 rounded-t-[28px] sm:rounded-t-[42px] bg-[#f6f6f9] shadow-[0_-32px_80px_rgba(0,0,0,0.48)] overflow-hidden">
        {/* Scroll-Scrubbed Swiss Editorial Typographic Seam */}
        <div
          aria-hidden="true"
          data-nav-tone="light"
          className="border-b border-zinc-900/[0.08] py-4 sm:py-5 select-none overflow-hidden"
        >
          <div ref={ribbonRef} className="flex w-max items-center will-change-transform">
            {[0, 1, 2].map((dup) => (
              <div key={dup} className="flex items-center">
                {SCROLL_RIBBON_TERMS.map((term, ti) => (
                  <React.Fragment key={`${dup}-${ti}`}>
                    <span
                      className="px-4 sm:px-6 font-display text-[clamp(1.35rem,2.6vw,2.2rem)] tracking-[-0.04em] whitespace-nowrap"
                      style={
                        ti % 2 === 1
                          ? { color: 'transparent', WebkitTextStroke: '1px rgba(24,24,27,0.34)' }
                          : { color: '#09090b' }
                      }
                    >
                      {term}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a31c29]/65 shrink-0" />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 03: Light Porcelain Directory (Tight Spacing + 3D Cascade) ── */}
        <main
          id="browse"
          ref={browseRef}
          data-nav-tone="light"
          className="relative overflow-hidden bg-[#f6f6f9] pt-12 pb-24 text-zinc-950 sm:pt-14 sm:pb-32"
        >
        {/* Out-of-Flow Parallax Architectural Ghost Wordmark Behind Header */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-4 sm:top-6 z-0 flex justify-center overflow-hidden select-none opacity-[0.04]"
        >
          <span
            ref={ghostWatermarkRef}
            className="font-display text-[clamp(5.5rem,17vw,15.5rem)] leading-none tracking-[-0.07em] whitespace-nowrap will-change-transform text-zinc-950"
          >
            COMMAND INDEX
          </span>
        </div>

        <div className="relative z-10 mx-auto max-w-[82rem] px-5 sm:px-10">
          {/* Editorial Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-zinc-900/[0.08] pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#a31c29]">
                Modular Index · {MODULES.length} Subsystems
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.4rem,5vw,4.3rem)] leading-[0.95] tracking-[-0.045em] text-zinc-950">
                Browse by module.
              </h2>
            </div>

            <p className="max-w-[26rem] text-[15px] leading-[1.6] text-zinc-600">
              Scroll through the stack or open any plate to inspect subcommands and copy exact{' '}
              <span className="font-mono-tech text-zinc-900">{prefix}command</span> syntax.
            </p>
          </div>

          {/* Interactive Category Tabs & Search */}
          <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const active = activeGroup === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveGroup(tab.id)}
                    className={`rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-zinc-950 text-white shadow-[0_8px_22px_rgba(9,9,11,0.18)] scale-[1.02]'
                        : 'border border-zinc-900/[0.1] bg-white text-zinc-600 hover:border-zinc-900/25 hover:text-zinc-950'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`ml-1.5 font-mono-tech text-[10.5px] ${
                        active ? 'text-[#fda4af]' : 'text-zinc-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-[270px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={gridFilter}
                onChange={(e) => setGridFilter(e.target.value)}
                placeholder="Filter modules..."
                aria-label="Filter modules"
                className="w-full rounded-full border border-zinc-900/[0.12] bg-white py-2 pl-9 pr-4 text-[13px] text-zinc-950 placeholder-zinc-400 outline-none focus:border-[#a31c29] transition-colors [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          </div>

          {/* 3D Scroll-Cascading + Pointer-Tilting Architectural Plates */}
          {visibleModules.length === 0 ? (
            <div className="mt-12 rounded-[26px] border border-zinc-900/[0.08] bg-white p-12 text-center">
              <p className="font-display text-[22px] text-zinc-900">
                No modules match &ldquo;{gridFilter}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveGroup('all');
                  setGridFilter('');
                }}
                className="mt-4 rounded-full bg-zinc-950 px-5 py-2 text-[13px] font-semibold text-white cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-flow-dense grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[218px] sm:auto-rows-[228px]">
              {visibleModules.map((mod, idx) => {
                const isFiltered = activeGroup !== 'all' || gridFilter.trim().length > 0;
                const spanClass = isFiltered
                  ? ''
                  : mod.span === 'big'
                    ? 'sm:col-span-2 sm:row-span-2'
                    : mod.span === 'wide'
                      ? 'sm:col-span-2'
                      : '';

                const isPorcelain = mod.theme === 'porcelain';
                const isCrimson = mod.theme === 'crimson';

                const plateStyle = isPorcelain
                  ? 'bg-white text-zinc-950 border-zinc-900/[0.09] shadow-[0_14px_40px_rgba(9,9,11,0.06)] hover:border-zinc-900/25'
                  : isCrimson
                    ? 'bg-gradient-to-br from-[#23090f] via-[#12070a] to-[#090608] text-white border-[#fb7185]/25 shadow-[0_18px_48px_rgba(163,28,41,0.18)] hover:border-[#fb7185]/50'
                    : 'bg-[#09090d] text-white border-white/[0.11] shadow-[0_18px_48px_rgba(0,0,0,0.22)] hover:border-white/25';

                const chipStyle = isPorcelain
                  ? 'border-zinc-900/[0.1] bg-[#f4f4f7] text-zinc-700'
                  : isCrimson
                    ? 'border-[#fb7185]/25 bg-[#a31c29]/20 text-[#fecdd3]'
                    : 'border-white/[0.12] bg-white/[0.05] text-zinc-300';

                const arrowRing = isPorcelain
                  ? 'border-zinc-900/15 text-zinc-900 group-hover:bg-zinc-950 group-hover:text-white'
                  : 'border-white/15 text-white group-hover:bg-white group-hover:text-zinc-950';

                return (
                  <div
                    key={mod.id}
                    ref={(el) => {
                      cardScrollRefs.current[idx] = el;
                    }}
                    className={`will-change-transform ${spanClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => openSheet(mod.id)}
                      onPointerMove={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
                        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
                        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                        e.currentTarget.style.transform = `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg) translate3d(0, -3px, 0)`;
                      }}
                      onPointerLeave={(e) => {
                        e.currentTarget.style.transform = '';
                      }}
                      style={{
                        '--mx': '50%',
                        '--my': '50%',
                        transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1), border-color 0.25s',
                      }}
                      className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] border p-5 sm:p-6 text-left cursor-pointer ${plateStyle}`}
                    >
                      {/* Specular Spotlight Hover */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background: isPorcelain
                            ? 'radial-gradient(280px circle at var(--mx) var(--my), rgba(163, 28, 41, 0.07), transparent 72%)'
                            : 'radial-gradient(300px circle at var(--mx) var(--my), rgba(225, 29, 72, 0.18), transparent 72%)',
                        }}
                      />

                      {/* Top Index + Micro Signal + Arrow Circle */}
                      <div className="relative z-10 flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono-tech text-[11.5px] tracking-[0.12em] ${
                              isPorcelain ? 'text-zinc-400' : isCrimson ? 'text-[#fda4af]' : 'text-zinc-500'
                            }`}
                          >
                            {mod.ord} · {mod.count} cmds
                          </span>
                          <PlateMicroSignal modId={mod.id} isPorcelain={isPorcelain} />
                        </div>

                        <span
                          className={`grid h-9 w-9 place-items-center rounded-full border transition-all duration-300 ${arrowRing}`}
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>

                      {/* Title + Command Chips */}
                      <div className="relative z-10 min-w-0">
                        <h3
                          className={`font-display leading-[0.94] tracking-[-0.04em] ${
                            !isFiltered && mod.span === 'big'
                              ? 'text-[clamp(2.4rem,4.5vw,3.9rem)]'
                              : !isFiltered && mod.span === 'wide'
                                ? 'text-[clamp(1.85rem,3vw,2.6rem)]'
                                : 'text-[clamp(1.55rem,2.3vw,2.05rem)]'
                          }`}
                        >
                          {mod.name}
                        </h3>

                        <p
                          className={`mt-1.5 line-clamp-1 text-[13px] ${
                            isPorcelain ? 'text-zinc-500' : 'text-zinc-400'
                          }`}
                        >
                          {mod.tagline}
                        </p>

                        <div className="mt-3.5 flex flex-wrap gap-1.5 overflow-hidden max-h-[26px] sm:max-h-[56px]">
                          {mod.preview
                            .slice(0, !isFiltered && mod.span === 'big' ? 8 : 3)
                            .map((cmd) => (
                              <span
                                key={cmd}
                                className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10.5px] whitespace-nowrap ${chipStyle}`}
                              >
                                {prefix}
                                {cmd}
                              </span>
                            ))}
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      </div>

      {/* ── SECTION 04: Scroll-Split Kinetic Closing + Cursor-Lit Wordmark ── */}
      <footer
        ref={footerRef}
        data-nav-tone="dark"
        onPointerMove={handleFooterPointer}
        className="relative overflow-hidden bg-[#050507] pt-24 pb-24 text-white sm:pt-28 sm:pb-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 55% at 50% 0%, rgba(163, 28, 41, 0.22) 0%, transparent 72%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[82rem] px-5 sm:px-10">
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="overflow-hidden">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#fda4af]">
                Ready in 10 seconds · Zero paywall
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.65rem,6vw,5.4rem)] leading-[0.91] tracking-[-0.048em]">
                <span ref={closeLine1Ref} className="block will-change-transform">
                  Add Fade to
                </span>
                <span
                  ref={closeLine2Ref}
                  className="block bg-gradient-to-r from-white via-zinc-200 to-[#fda4af] bg-clip-text text-transparent will-change-transform"
                >
                  your server.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-zinc-950 transition-transform hover:scale-[1.03]"
              >
                <span>Add to Discord</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-[14px] font-medium text-white transition-colors hover:border-white/30"
              >
                <span>Join Discord</span>
              </a>
            </div>
          </div>

          {/* Cursor-Lit Edge-to-Edge Fade Wordmark */}
          <div
            ref={wordmarkRef}
            className="relative mt-16 select-none sm:mt-20"
            style={{ '--wx': '50%', '--wy': '50%' }}
          >
            <div className="relative flex items-center justify-center overflow-hidden py-4">
              <div
                aria-hidden="true"
                className="flex items-center gap-[0.18em] font-display leading-[0.84] tracking-[-0.07em]"
                style={{
                  fontSize: 'clamp(4.8rem, 20vw, 17rem)',
                  color: 'rgba(255, 255, 255, 0.025)',
                  WebkitTextStroke: '1px rgba(255, 255, 255, 0.08)',
                }}
              >
                <img
                  src="logo-dark.png"
                  alt=""
                  className="h-[0.72em] w-[0.72em] object-contain opacity-25"
                />
                <span>fade</span>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[0.18em] font-display leading-[0.84] tracking-[-0.07em]"
                style={{
                  fontSize: 'clamp(4.8rem, 20vw, 17rem)',
                  maskImage:
                    'radial-gradient(340px circle at var(--wx) var(--wy), #000 0%, rgba(0,0,0,0.45) 42%, transparent 78%)',
                  WebkitMaskImage:
                    'radial-gradient(340px circle at var(--wx) var(--wy), #000 0%, rgba(0,0,0,0.45) 42%, transparent 78%)',
                }}
              >
                <img
                  src="logo-dark.png"
                  alt=""
                  className="h-[0.72em] w-[0.72em] object-contain"
                />
                <span className="bg-gradient-to-r from-[#fda4af] via-white to-[#e11d48] bg-clip-text text-transparent">
                  fade
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-5 font-mono-tech text-[11.5px] text-zinc-500 sm:flex-row">
              <span>
                FADEBOT.ME · {liveCommandCount} LIVE COMMANDS
                {liveStats.servers ? ` · ${liveStats.servers} SERVERS` : ''}
              </span>
              <div className="flex flex-wrap justify-center gap-5">
                <a href="/" className="hover:text-white transition-colors">
                  Home
                </a>
                <a href="docs" className="hover:text-white transition-colors">
                  Docs
                </a>
                <a href="faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
                <a href="developers" className="hover:text-white transition-colors">
                  Developers
                </a>
                <a href="legal" className="hover:text-white transition-colors">
                  Legal
                </a>
              </div>
              <span>© 2026 FADE</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Slide-Up Command Sheet Drawer (Staggered Waterfall Entrance) ── */}
      <AnimatePresence>
        {activeModule && (
          <CommandSheetDrawer
            key={activeModule.id}
            mod={activeModule}
            prefix={prefix}
            onTogglePrefix={() => setPrefix((p) => (p === '/' ? 'f!' : '/'))}
            search={sheetSearch}
            onSearch={setSheetSearch}
            highlightedCmd={highlightedCmd}
            onPrev={() => stepModule(-1)}
            onNext={() => stepModule(1)}
            onClose={closeSheet}
            onCopy={(syntax) => copyText(syntax, () => showToast(`Copied ${syntax}`))}
            formatCmd={formatCmd}
            inputRef={sheetInputRef}
            panelRef={sheetPanelRef}
          />
        )}
      </AnimatePresence>

      {/* Copy Toast */}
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

function CommandSheetDrawer({
  mod,
  prefix,
  onTogglePrefix,
  search,
  onSearch,
  highlightedCmd,
  onPrev,
  onNext,
  onClose,
  onCopy,
  formatCmd,
  inputRef,
  panelRef,
}) {
  const tokens = useMemo(() => tokenizeQuery(search), [search]);

  const filteredCmds = useMemo(() => {
    if (!tokens.length) return mod.cmds;
    return mod.cmds.filter((c) => {
      const hay = `${c.n} ${c.d} ${c.subs ? c.subs.map((s) => `${s.n} ${s.d}`).join(' ') : ''}`;
      return matchesTokens(hay, tokens);
    });
  }, [mod.cmds, tokens]);

  const matchedCount = useMemo(
    () => filteredCmds.reduce((acc, c) => acc + (c.subs ? c.subs.length : 1), 0),
    [filteredCmds]
  );

  useEffect(() => {
    if (!highlightedCmd?.cmd || !panelRef.current) return;
    const t = setTimeout(() => {
      const targetEl = panelRef.current?.querySelector(`[data-cmd="${highlightedCmd.cmd}"]`);
      if (targetEl) {
        panelRef.current.scrollTo({
          top: Math.max(0, targetEl.offsetTop - 130),
          behavior: 'smooth',
        });
      }
    }, 220);
    return () => clearTimeout(t);
  }, [highlightedCmd, panelRef]);

  return (
    <div className="fixed inset-0 z-[9000] flex items-end justify-center sm:px-5 sm:pt-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 310 }}
        className="relative z-10 h-[92svh] w-full max-w-[78rem] overflow-y-auto overscroll-contain rounded-t-[32px] border-t border-x border-white/[0.12] bg-[#09090d] text-white shadow-[0_-24px_90px_rgba(0,0,0,0.85)]"
      >
        <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2.5 border-b border-white/[0.08] bg-[#09090d]/92 px-5 py-4 backdrop-blur-xl sm:px-10">
          <span className="hidden sm:inline font-mono-tech text-[11.5px] text-[#fda4af]">
            {mod.ord} / {String(MODULES.length).padStart(2, '0')}
          </span>

          <div className="relative flex-1 min-w-[160px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              ref={inputRef}
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={`Search inside ${mod.name}...`}
              aria-label={`Search commands in ${mod.name}`}
              autoComplete="off"
              spellCheck="false"
              className="w-full rounded-full border border-white/[0.12] bg-white/[0.04] py-2 pl-9 pr-4 text-[13.5px] text-white placeholder-zinc-500 outline-none focus:border-[#fb7185]/60 transition-colors [&::-webkit-search-cancel-button]:hidden"
            />
          </div>

          <button
            type="button"
            onClick={onTogglePrefix}
            className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-2 font-mono-tech text-[11.5px] text-zinc-300 hover:border-white/30 hover:text-white cursor-pointer"
          >
            {prefix === '/' ? '/ Slash' : 'f! Prefix'}
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous module"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.12] text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next module"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.12] text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-zinc-950 hover:scale-105 transition-transform cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pt-8 pb-8 sm:px-10 sm:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <h2
                id="sheet-title"
                className="font-display text-[clamp(2.6rem,7vw,5.8rem)] leading-[0.9] tracking-[-0.05em] text-white"
              >
                {mod.name}
              </h2>
              <p className="mt-3 max-w-[40rem] text-[15px] text-zinc-400">{mod.tagline}</p>
            </div>
            <span className="font-mono-tech text-[12px] text-[#fda4af]">
              {tokens.length ? `${matchedCount} of ${mod.count} commands` : `${mod.count} commands`}
            </span>
          </motion.div>

          {filteredCmds.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-10 text-center text-zinc-400">
              No commands in {mod.name} match &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredCmds.map((cmd, idx) => (
                <CommandDetailCard
                  key={cmd.n}
                  index={idx}
                  cmd={cmd}
                  prefix={prefix}
                  tokens={tokens}
                  initialSub={highlightedCmd?.cmd === cmd.n ? highlightedCmd.sub : null}
                  highlighted={highlightedCmd?.cmd === cmd.n}
                  formatCmd={formatCmd}
                  onCopy={onCopy}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function CommandDetailCard({
  index,
  cmd,
  prefix,
  tokens,
  initialSub,
  highlighted,
  formatCmd,
  onCopy,
}) {
  const [selectedSubName, setSelectedSubName] = useState(initialSub);
  const [justCopied, setJustCopied] = useState(false);

  useEffect(() => {
    setSelectedSubName(initialSub);
  }, [initialSub]);

  const activeSub = cmd.subs
    ? cmd.subs.find((s) => s.n === selectedSubName) || null
    : null;
  const syntax = formatCmd(cmd.n, activeSub?.n || null);
  const desc = activeSub?.d || cmd.d;
  const isWide = cmd.subs && cmd.subs.length >= 9;

  const handleCopy = () => {
    onCopy(syntax);
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 1200);
  };

  return (
    <motion.article
      data-cmd={cmd.n}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index, 12) * 0.028,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`rounded-[22px] border p-5 sm:p-6 transition-colors ${
        isWide ? 'md:col-span-2' : ''
      } ${
        highlighted
          ? 'border-[#fb7185]/60 bg-[#220a10]/65 shadow-[0_0_0_1px_rgba(251,113,133,0.3)]'
          : 'border-white/[0.09] bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.045]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={handleCopy}
          title="Click to copy"
          className="text-left font-mono-tech text-[17px] sm:text-[18.5px] font-semibold tracking-[-0.02em] text-white cursor-pointer hover:text-[#fda4af] transition-colors break-words"
        >
          <span className="text-zinc-500 font-normal">{prefix}</span>
          <HighlightText text={cmd.n} queryTokens={activeSub ? [] : tokens} />
          {activeSub && <span className="text-[#fda4af] font-medium"> {activeSub.n}</span>}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${syntax}`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.1] bg-white/[0.04] text-zinc-400 hover:bg-white hover:text-zinc-950 transition-colors cursor-pointer"
        >
          {justCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      <motion.p
        key={syntax}
        initial={{ opacity: 0.45, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-2.5 text-[14.5px] leading-[1.55] text-zinc-300"
      >
        <HighlightText text={desc} queryTokens={activeSub ? [] : tokens} />
      </motion.p>

      {cmd.subs && (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.07] pt-3.5">
          {cmd.subs.map((sub) => {
            const pressed = activeSub?.n === sub.n;
            return (
              <button
                key={sub.n}
                type="button"
                aria-pressed={pressed}
                onClick={() => setSelectedSubName((prev) => (prev === sub.n ? null : sub.n))}
                className={`rounded-full border px-3 py-1 font-mono-tech text-[11.5px] transition-all cursor-pointer ${
                  pressed
                    ? 'border-[#fb7185] bg-[#a31c29] text-white font-medium scale-[1.03]'
                    : 'border-white/[0.12] bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:text-white'
                }`}
              >
                <HighlightText text={sub.n} queryTokens={tokens} />
              </button>
            );
          })}
        </div>
      )}
    </motion.article>
  );
}
