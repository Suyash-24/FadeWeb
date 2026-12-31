import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Menu, X } from 'lucide-react';
import KineticFieldCanvas from './KineticFieldCanvas';
import CollectorCard3D from './CollectorCard3D';
import { CORE_TEAM, INVITE_URL, SUPPORT_URL } from './data';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers', active: true },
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

/* Unified obsidian glass navbar reading crisply across both Noir and Porcelain halves */
function SplitNavbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 bottom-5 sm:top-5 sm:bottom-auto z-50 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-[44rem] pointer-events-auto">
        <div className="relative rounded-full border border-white/[0.14] bg-[#0c0c12]/86 text-white backdrop-blur-xl shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
            <a
              href="/"
              aria-label="fade home"
              className="group inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full"
            >
              <img
                src="logo-dark.png"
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
                  className={`relative px-3 py-1.5 rounded-full text-[13.5px] font-medium transition-opacity ${
                    item.active ? 'opacity-100 font-semibold' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                  {item.active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-[#e11d48]"
                    />
                  )}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white/14 px-3.5 py-1.5 text-[13px] font-semibold tracking-[-0.015em] text-white transition-transform hover:scale-[1.03]"
              >
                <span>Invite</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className="inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-full border border-white/15 cursor-pointer"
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
                className="absolute inset-x-0 bottom-14 sm:top-14 sm:bottom-auto rounded-3xl border border-white/15 bg-[#0c0c12]/95 p-3 text-white backdrop-blur-2xl shadow-2xl sm:hidden"
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium hover:bg-white/[0.06] ${
                        item.active ? 'font-semibold' : ''
                      }`}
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

/* Circular spinning SVG text ring + dashed orbital telemetry framing each card */
function OrbitalTextRing({ idSuffix, text, accent, active, dark, reverse = false }) {
  const pathId = `orbit-path-${idSuffix}`;
  const ringStroke = dark ? 'rgba(255,255,255,0.08)' : 'rgba(9,9,11,0.08)';
  const textFill = active
    ? dark
      ? 'rgba(255,255,255,0.44)'
      : 'rgba(9,9,11,0.46)'
    : dark
      ? 'rgba(255,255,255,0.18)'
      : 'rgba(9,9,11,0.20)';

  const repeatedText = `${text}${text}${text}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-transform duration-700 ease-out ${
        active ? 'scale-[1.04]' : 'scale-100'
      }`}
    >
      <svg
        viewBox="0 0 600 600"
        className={`h-[490px] w-[490px] sm:h-[550px] sm:w-[550px] ${
          reverse
            ? 'animate-[spin_46s_linear_infinite_reverse]'
            : 'animate-[spin_46s_linear_infinite]'
        }`}
      >
        <defs>
          <path
            id={pathId}
            d="M 300,300 m -262,0 a 262,262 0 1,1 524,0 a 262,262 0 1,1 -524,0"
          />
        </defs>

        <circle
          cx="300"
          cy="300"
          r="242"
          fill="none"
          stroke={active ? accent : ringStroke}
          strokeOpacity={active ? 0.32 : 0.7}
          strokeWidth="1"
          strokeDasharray="6 12"
        />

        <text
          fill={textFill}
          fontSize="11"
          letterSpacing="3.4"
          fontFamily="var(--font-mono)"
          className="uppercase transition-colors duration-500"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {repeatedText}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export default function DevelopersApp() {
  const [hoveredSide, setHoveredSide] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [presences, setPresences] = useState({});
  const [toastMsg, setToastMsg] = useState('');

  const kaiMarkRef = useRef(null);
  const billyMarkRef = useRef(null);
  const toastTimerRef = useRef(0);

  const kai = CORE_TEAM[0];
  const billy = CORE_TEAM[1];

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1800);
  }, []);

  const handleCopy = useCallback(
    (id) => {
      copyText(id, () => showToast(`Copied Discord ID · ${id}`));
    },
    [showToast]
  );

  // Live Discord REST (avatar-cyan primary) + Lanyard presence hydration
  useEffect(() => {
    const controller = new AbortController();

    const syncTelemetry = () => {
      CORE_TEAM.forEach((m) => {
        fetch(`https://avatar-cyan.vercel.app/api/${m.id}`, { signal: controller.signal })
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => {
            if (res && res.avatarUrl) {
              setProfiles((prev) => ({ ...prev, [m.id]: res }));
            }
          })
          .catch(() => {});

        fetch(`https://api.lanyard.rest/v1/users/${m.id}`, { signal: controller.signal })
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => {
            if (res?.data) {
              setPresences((prev) => ({ ...prev, [m.id]: res.data }));
            }
          })
          .catch(() => {});
      });
    };

    syncTelemetry();
    const timer = setInterval(syncTelemetry, 30000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);

  const handleStageMove = (e) => {
    const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    if (kaiMarkRef.current) {
      kaiMarkRef.current.style.transform = `translate3d(${(-nx * 24).toFixed(1)}px, calc(-50% + ${(-ny * 14).toFixed(1)}px), 0)`;
    }
    if (billyMarkRef.current) {
      billyMarkRef.current.style.transform = `translate3d(${(nx * 24).toFixed(1)}px, calc(-50% + ${(ny * 14).toFixed(1)}px), 0)`;
    }
  };

  return (
    <div
      onPointerMove={handleStageMove}
      onMouseLeave={() => setHoveredSide(null)}
      className="relative min-h-screen w-full overflow-x-clip bg-[#050507] text-white"
    >
      <SplitNavbar />

      {/* 60fps mix-blend-difference Magnetic Constellation Field */}
      <KineticFieldCanvas />

      {/* Dual-Polarity Razor Split Poster */}
      <main
        id="stage"
        className="relative flex min-h-[100svh] w-full flex-col lg:flex-row"
      >
        {/* Split-Color Editorial Title straddling the black/white seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[76px] z-30 hidden justify-center sm:flex mix-blend-difference"
        >
          <div className="text-center overflow-hidden">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono-tech text-[10px] uppercase tracking-[0.28em] text-white/75"
            >
              FADE ENGINEERING // TWO MINDS · ZERO BLOAT
            </motion.p>
            <motion.h1
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display mt-1 text-[clamp(1.6rem,2.7vw,2.35rem)] leading-none tracking-[-0.045em] text-white"
            >
              CORE ARCHITECTS
            </motion.h1>
          </div>
        </div>

        {/* Center Laser Seam + Interactive Nexus Tether */}
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-20 hidden w-px -translate-x-1/2 origin-top bg-gradient-to-b from-transparent via-[#e11d48]/55 to-[#4f46e5]/55 lg:block"
        />

        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-30 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#0a0a10]/90 px-2.5 py-1.5 font-mono-tech text-[10px] text-white shadow-2xl backdrop-blur-xl lg:flex"
        >
          <ArrowLeft
            className={`h-3 w-3 transition-all duration-300 ${
              hoveredSide === 'kai' ? 'text-[#fb7185] -translate-x-0.5 scale-110' : 'opacity-40'
            }`}
          />
          <span className="tracking-[0.14em] text-zinc-300">01·02</span>
          <ArrowRight
            className={`h-3 w-3 transition-all duration-300 ${
              hoveredSide === 'billy' ? 'text-[#818cf8] translate-x-0.5 scale-110' : 'opacity-40'
            }`}
          />
        </motion.div>

        {/* ── LEFT WING: 01 KAI (Noir Obsidian) ─────────────────────────────── */}
        <section
          onMouseEnter={() => setHoveredSide('kai')}
          style={{
            flexGrow: hoveredSide === 'kai' ? 1.24 : hoveredSide === 'billy' ? 0.92 : 1,
          }}
          className="relative flex min-h-[680px] flex-1 items-center justify-center overflow-hidden bg-[#050507] px-5 pt-24 pb-14 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[100svh] lg:px-10 lg:pt-32 lg:pb-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full opacity-35 blur-[130px]"
            style={{ background: 'radial-gradient(circle, #e11d48 0%, transparent 70%)' }}
          />

          {/* Vertical Kinetic Edge Strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 hidden overflow-hidden select-none xl:flex items-center"
          >
            <motion.p
              animate={{ y: ['0%', '-50%'] }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              style={{ writingMode: 'vertical-rl' }}
              className="rotate-180 whitespace-nowrap font-mono-tech text-[10px] tracking-[0.28em] text-white/[0.18]"
            >
              {`${kai.edgeTicker} · ${kai.edgeTicker} · ${kai.edgeTicker} · ${kai.edgeTicker}`}
            </motion.p>
          </div>

          <OrbitalTextRing
            idSuffix="kai"
            text={kai.orbitText}
            accent={kai.accent}
            active={hoveredSide === 'kai'}
            dark
          />

          {/* Colossal Watermark */}
          <span
            ref={kaiMarkRef}
            aria-hidden="true"
            style={{ transform: 'translate3d(0, -50%, 0)' }}
            className="pointer-events-none absolute inset-x-0 top-1/2 select-none text-center font-display text-[clamp(8.5rem,21vw,21rem)] leading-none tracking-[-0.07em] text-white/[0.045] transition-transform duration-300 ease-out"
          >
            KAI
          </span>

          {/* Card framed aesthetically by top index & bottom editorial quote */}
          <div className="relative z-20 flex w-full max-w-[380px] flex-col items-center gap-4">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-zinc-400"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48]" />
              <span>{kai.indexLabel}</span>
            </motion.div>

            <CollectorCard3D
              member={kai}
              profile={profiles[kai.id]}
              presence={presences[kai.id]}
              hovered={hoveredSide === 'kai'}
              onCopy={handleCopy}
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[34ch] text-center text-[13px] italic leading-relaxed text-zinc-400"
            >
              &ldquo;{kai.editorialQuote}&rdquo;
            </motion.p>
          </div>
        </section>

        {/* ── RIGHT WING: 02 BILLY (Gallery Porcelain) ─────────────────────── */}
        <section
          onMouseEnter={() => setHoveredSide('billy')}
          style={{
            flexGrow: hoveredSide === 'billy' ? 1.24 : hoveredSide === 'kai' ? 0.92 : 1,
          }}
          className="relative flex min-h-[680px] flex-1 items-center justify-center overflow-hidden bg-[#f4f4f7] px-5 pt-14 pb-28 text-zinc-950 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[100svh] lg:px-10 lg:pt-32 lg:pb-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -bottom-24 h-[460px] w-[460px] rounded-full opacity-25 blur-[130px]"
            style={{ background: 'radial-gradient(circle, #4f46e5 0%, transparent 70%)' }}
          />

          {/* Vertical Kinetic Edge Strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 hidden overflow-hidden select-none xl:flex items-center"
          >
            <motion.p
              animate={{ y: ['-50%', '0%'] }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              style={{ writingMode: 'vertical-rl' }}
              className="whitespace-nowrap font-mono-tech text-[10px] tracking-[0.28em] text-zinc-950/[0.18]"
            >
              {`${billy.edgeTicker} · ${billy.edgeTicker} · ${billy.edgeTicker} · ${billy.edgeTicker}`}
            </motion.p>
          </div>

          <OrbitalTextRing
            idSuffix="billy"
            text={billy.orbitText}
            accent={billy.accent}
            active={hoveredSide === 'billy'}
            dark={false}
            reverse
          />

          {/* Colossal Watermark */}
          <span
            ref={billyMarkRef}
            aria-hidden="true"
            style={{ transform: 'translate3d(0, -50%, 0)' }}
            className="pointer-events-none absolute inset-x-0 top-1/2 select-none text-center font-display text-[clamp(7.5rem,18vw,18.5rem)] leading-none tracking-[-0.07em] text-zinc-950/[0.055] transition-transform duration-300 ease-out"
          >
            BILLY
          </span>

          {/* Card framed aesthetically by top index & bottom editorial quote */}
          <div className="relative z-20 flex w-full max-w-[380px] flex-col items-center gap-4">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-zinc-500"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#4f46e5]" />
              <span>{billy.indexLabel}</span>
            </motion.div>

            <CollectorCard3D
              member={billy}
              profile={profiles[billy.id]}
              presence={presences[billy.id]}
              hovered={hoveredSide === 'billy'}
              onCopy={handleCopy}
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[34ch] text-center text-[13px] italic leading-relaxed text-zinc-600"
            >
              &ldquo;{billy.editorialQuote}&rdquo;
            </motion.p>

            {/* Compact Support link for mobile only */}
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 bg-white px-4 py-2 font-mono-tech text-[11px] font-semibold text-zinc-900 shadow-sm lg:hidden"
            >
              <span>Join Support Discord</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      </main>

      {/* Single Minimal Bottom Dock across the center axis (desktop) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center lg:flex">
        <div className="pointer-events-auto inline-flex items-center gap-3.5 rounded-full border border-white/[0.14] bg-[#0c0c12]/82 px-4 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-zinc-300 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
          <span className="text-zinc-400">FADE · CLICK CARD TO FLIP</span>
          <span className="text-zinc-600">·</span>
          <a href="docs" className="hover:text-white transition-colors">
            Docs
          </a>
          <span className="text-zinc-600">·</span>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#fda4af] transition-colors"
          >
            <span>Support Discord</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Clipboard Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-16 left-1/2 z-[100] -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090d]/95 px-4 py-2 font-mono-tech text-[12px] text-white shadow-2xl backdrop-blur-xl"
          >
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
