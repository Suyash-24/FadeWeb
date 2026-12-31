import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  Check,
  Copy,
  Database,
  Eye,
  FileText,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import LegalSealCanvas from './LegalSealCanvas';
import CipherText from './CipherText';
import {
  DATA_LIFECYCLE_TIERS,
  DSAR_TEMPLATE,
  EFFECTIVE_DATE,
  INVITE_URL,
  LEGAL_DOCS,
  SUPPORT_URL,
} from './data';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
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

/* Unified Floating Obsidian Navbar matching Fade ecosystem */
function LegalNavbar() {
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
        <div className="relative rounded-full border border-white/[0.14] bg-[#0b0b10]/86 text-white backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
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
                  className="px-3 py-1.5 rounded-full text-[13.5px] font-medium opacity-75 transition-opacity hover:opacity-100"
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
                className="absolute inset-x-0 bottom-14 sm:top-14 sm:bottom-auto rounded-3xl border border-white/15 bg-[#0b0b10]/95 p-3 text-white backdrop-blur-2xl shadow-2xl sm:hidden"
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium hover:bg-white/[0.06]"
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

function parseDocFromHash() {
  const h = window.location.hash.replace('#', '').toLowerCase();
  if (h.startsWith('privacy')) return 'privacy';
  return 'terms';
}

export default function LegalApp() {
  const [docId, setDocId] = useState(parseDocFromHash);
  const [globalPlain, setGlobalPlain] = useState(false);
  const [localPlainMap, setLocalPlainMap] = useState({});
  const [activeClauseId, setActiveClauseId] = useState(LEGAL_DOCS[parseDocFromHash()].clauses[0].id);
  const [tierId, setTierId] = useState(DATA_LIFECYCLE_TIERS[0].id);
  const [toastMsg, setToastMsg] = useState('');

  const lenisRef = useRef(null);
  const progBarRef = useRef(null);
  const barRef = useRef(null);
  const topShelfRef = useRef(null);
  const toastTimerRef = useRef(0);

  const activeDoc = LEGAL_DOCS[docId] || LEGAL_DOCS.terms;
  const activeTier =
    DATA_LIFECYCLE_TIERS.find((t) => t.id === tierId) || DATA_LIFECYCLE_TIERS[0];

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  const switchDoc = useCallback((nextId) => {
    if (!LEGAL_DOCS[nextId]) return;
    setDocId(nextId);
    setLocalPlainMap({});
    setActiveClauseId(LEGAL_DOCS[nextId].clauses[0].id);
    try {
      history.replaceState(null, '', `#${nextId}`);
    } catch {
      // ignore history errors
    }
    const barEl = barRef.current;
    if (barEl && window.scrollY > barEl.offsetTop) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(barEl, { duration: 0.75, offset: -76 });
      } else {
        barEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  const jumpToClause = useCallback((cid) => {
    const el = document.getElementById(cid);
    if (!el) return;
    setActiveClauseId(cid);
    try {
      history.replaceState(null, '', `#${cid}`);
    } catch {
      // ignore history errors
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 0.85, offset: -162 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Respond cleanly to URL hashes (#privacy, #terms-3, etc.)
  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash.replace('#', '');
      if (!h) return;
      if (h.startsWith('privacy')) {
        setDocId('privacy');
        if (h.includes('-')) {
          setTimeout(() => jumpToClause(h), 120);
        }
      } else if (h.startsWith('terms')) {
        setDocId('terms');
        if (h.includes('-')) {
          setTimeout(() => jumpToClause(h), 120);
        }
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [jumpToClause]);

  // Lenis + Top Seal Horizon + Scroll Progress + Active Clause Spy
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;
    if (!reduced) {
      lenis = new Lenis({
        duration: 1.02,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
    }

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (progBarRef.current) {
        progBarRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
      }

      if (barRef.current && topShelfRef.current) {
        const stuck = barRef.current.getBoundingClientRect().top <= 78;
        topShelfRef.current.style.opacity = stuck ? '1' : '0';
      }

      const clauseEls = Array.from(document.querySelectorAll('[data-clause-id]'));
      if (clauseEls.length > 0) {
        const horizon = window.innerHeight * 0.42;
        let picked = clauseEls[0].getAttribute('data-clause-id');
        for (const el of clauseEls) {
          if (el.getBoundingClientRect().top <= horizon) {
            picked = el.getAttribute('data-clause-id');
          }
        }
        if (picked) {
          setActiveClauseId((prev) => (prev === picked ? prev : picked));
        }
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
  }, [docId]);

  const toggleClausePlain = (cid) => {
    setLocalPlainMap((prev) => {
      const cur = prev[cid] !== undefined ? prev[cid] : globalPlain;
      return { ...prev, [cid]: !cur };
    });
  };

  const toggleAllPlain = () => {
    const next = !globalPlain;
    setGlobalPlain(next);
    setLocalPlainMap({});
  };

  const isPlainShown = (cid) =>
    localPlainMap[cid] !== undefined ? localPlainMap[cid] : globalPlain;

  const activeIndex = Math.max(
    0,
    activeDoc.clauses.findIndex((c) => c.id === activeClauseId)
  );
  const accentColor = docId === 'privacy' ? '#818cf8' : '#fb7185';

  return (
    <div className="relative min-h-screen bg-[#050507] text-white selection:bg-[#e11d48]/35">
      {/* Top 2px precision crimson progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-white/[0.06]"
      >
        <div
          ref={progBarRef}
          className="h-full origin-left bg-[#e11d48] shadow-[0_0_12px_#e11d48]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <LegalNavbar />

      {/* Solid Obsidian Top Horizon Seal (desktop): stops text from bleeding behind floating navbar */}
      <div
        ref={topShelfRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[29] hidden h-[78px] bg-[#050507] opacity-0 transition-opacity duration-150 sm:block"
      />

      {/* ── BAND 01: WebGL Refraction Optical Covenant Hero ────────────────── */}
      <section className="relative overflow-hidden border-b border-white/[0.09] pt-24 pb-12 sm:pt-32 sm:pb-16">
        <LegalSealCanvas docId={docId} plainMode={globalPlain} />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050507] to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[92rem] px-5 sm:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-zinc-400">
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: accentColor }}
                />
                <span>{activeDoc.code} · EFFECTIVE {EFFECTIVE_DATE.toUpperCase()}</span>
              </div>

              <div className="overflow-hidden mt-4">
                <motion.h1
                  initial={{ y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-[clamp(3rem,7.2vw,6.4rem)] leading-[0.88] tracking-[-0.055em] text-white"
                >
                  The fine print,
                  <span className="block text-zinc-500">declassified.</span>
                </motion.h1>
              </div>

              <p className="mt-5 max-w-[46ch] text-[15.5px] leading-[1.65] text-zinc-300">
                {activeDoc.summary} Flip the{' '}
                <span className="font-mono-tech text-[#fda4af]">PLAIN ENGLISH</span> decoder to
                scramble-translate legal prose into direct answers.
              </p>
            </div>

            {/* Right: 3 Minimal Unboxed Covenant Pillars (morphing smoothly with doc switch) */}
            <div className="min-w-0 border-t border-white/[0.1] pt-5 lg:border-t-0 lg:border-l lg:border-white/[0.1] lg:pl-8 lg:pt-0">
              <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-zinc-500">
                IN SHORT // {activeDoc.name.toUpperCase()}
              </p>
              <AnimatePresence mode="wait">
                <motion.dl
                  key={docId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="mt-4 divide-y divide-white/[0.08]"
                >
                  {activeDoc.principles.map((pr) => (
                    <div key={pr.num} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 py-3">
                      <dt
                        className="font-mono-tech text-[11px] font-semibold"
                        style={{ color: accentColor }}
                      >
                        {pr.num}
                      </dt>
                      <dd className="min-w-0">
                        <p className="text-[14px] font-semibold text-white">{pr.title}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-zinc-400">
                          {pr.copy}
                        </p>
                      </dd>
                    </div>
                  ))}
                </motion.dl>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 02: Sticky Optical Document & Plain-English Control Strip ───── */}
      <div
        ref={barRef}
        className="sticky top-0 sm:top-[76px] z-30 bg-[#050507]"
      >
        <div className="border-b border-white/[0.1] bg-[#050507]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-10">
            {/* Document Segmented Control */}
            <div
              role="tablist"
              aria-label="Legal document"
              className="relative inline-flex items-center rounded-full border border-white/[0.12] bg-[#0b0b11] p-1"
            >
              {['terms', 'privacy'].map((id) => {
                const active = docId === id;
                const d = LEGAL_DOCS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchDoc(id)}
                    className={`relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono-tech text-[11.5px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      active ? 'text-zinc-950 font-semibold' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="legalDocPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white"
                      />
                    )}
                    <FileText className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{d.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Master Plain-English X-Ray Decoder */}
            <div className="flex items-center gap-4">
              <span className="hidden md:inline font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                CLAUSE {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(activeDoc.clauses.length).padStart(2, '0')}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={globalPlain}
                onClick={toggleAllPlain}
                className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  globalPlain
                    ? 'border-[#e11d48]/70 bg-[#e11d48]/18 text-[#fecdd3] shadow-[0_0_24px_rgba(225,29,72,0.28)]'
                    : 'border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/35 hover:text-white'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{globalPlain ? 'Plain English: ON' : 'Decode: Plain English'}</span>
                <span
                  className={`h-2 w-2 rounded-full transition-colors ${
                    globalPlain ? 'bg-[#e11d48] shadow-[0_0_8px_#e11d48]' : 'bg-zinc-600'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Soft bottom haze melting scrolled text seamlessly underneath control bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-5 w-full"
          style={{
            background:
              'linear-gradient(to bottom, rgba(5,5,7,0.92) 0%, rgba(5,5,7,0.35) 60%, rgba(5,5,7,0) 100%)',
          }}
        />
      </div>

      {/* ── BAND 03: Two-Column Specimen Codex & Privacy Lifecycle X-Ray ───── */}
      <main id="main" className="mx-auto -mt-2 max-w-[92rem] px-5 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          {/* LEFT RAIL: Clause Index Navigator */}
          <aside className="hidden lg:block lg:sticky lg:top-[150px] lg:self-start lg:border-r lg:border-white/[0.08] lg:py-12 lg:pr-8 min-w-0">
            <div className="flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-zinc-500">
              <span>INDEX · {activeDoc.name}</span>
              <span style={{ color: accentColor }}>
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(activeDoc.clauses.length).padStart(2, '0')}
              </span>
            </div>

            <nav aria-label="Clauses index" className="mt-5">
              <ol className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {activeDoc.clauses.map((cl) => {
                  const active = cl.id === activeClauseId;
                  return (
                    <li key={cl.id}>
                      <button
                        type="button"
                        onClick={() => jumpToClause(cl.id)}
                        className={`relative flex w-full items-center gap-3 py-2.5 pl-3 text-left transition-colors cursor-pointer ${
                          active ? 'text-white font-medium' : 'text-zinc-500 hover:text-zinc-200'
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1.5 bottom-1.5 left-0 w-[2px]"
                            style={{ backgroundColor: accentColor }}
                          />
                        )}
                        <span className="font-mono-tech text-[10.5px] opacity-65">{cl.num}</span>
                        <span className="truncate text-[13.5px]">{cl.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="mt-6 flex items-center justify-between font-mono-tech text-[10.5px] text-zinc-500">
              <span>{globalPlain ? 'Showing Plain English' : 'Showing Full Clauses'}</span>
              <button
                type="button"
                onClick={toggleAllPlain}
                className="text-zinc-200 underline underline-offset-4 hover:text-white cursor-pointer"
              >
                {globalPlain ? 'Switch Legal' : 'Decode All'}
              </button>
            </div>
          </aside>

          {/* RIGHT CODEX: Privacy Lifecycle X-Ray (when Privacy active) + Clauses */}
          <div className="min-w-0 py-10 pb-24 lg:py-12 lg:pl-12">
            {/* Interactive Schema Lifecycle X-Ray exclusively enriches Privacy view cleanly */}
            {docId === 'privacy' && (
              <section
                aria-label="Data lifecycle inspector"
                className="mb-12 border border-white/[0.1] bg-[#09090e] p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#a5b4fc]">
                    <Database className="h-3.5 w-3.5" />
                    <span>VERIFIED RUNTIME STORAGE X-RAY · SRC/DB/SCHEMA.TS</span>
                  </div>
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                    SELECT STORAGE LAYER
                  </span>
                </div>

                {/* Tier Selector Tabs */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {DATA_LIFECYCLE_TIERS.map((tier) => {
                    const active = tier.id === activeTier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                          active
                            ? 'border-[#818cf8]/65 bg-[#818cf8]/15 text-white'
                            : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span>{tier.tag}</span>
                        <span className="opacity-55">· {tier.ttl}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                  <div>
                    <h3 className="font-display text-[20px] text-white">{activeTier.title}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-400">
                      {activeTier.details}
                    </p>
                  </div>
                  <div className="border-t border-white/[0.08] pt-3 md:border-t-0 md:border-l md:pl-5 md:pt-0">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      WHAT LIVES HERE
                    </p>
                    <ul className="mt-2 space-y-1.5 font-mono-tech text-[11.5px] text-zinc-300">
                      {activeTier.stores.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#818cf8]" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {/* Clauses Hairline Stream */}
            <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
              {activeDoc.clauses.map((cl) => {
                const plainOn = isPlainShown(cl.id);
                const isActive = cl.id === activeClauseId;
                return (
                  <article
                    key={cl.id}
                    id={cl.id}
                    data-clause-id={cl.id}
                    className={`group relative py-8 sm:py-10 scroll-mt-40 transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* Glowing active indicator along left seam when decoded to Plain English */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-8 bottom-8 -left-4 hidden lg:block w-[2px] transition-all duration-300 ${
                        plainOn ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ backgroundColor: accentColor }}
                    />

                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span
                          className="font-mono-tech text-[12px] font-semibold"
                          style={{ color: isActive ? accentColor : 'rgb(113,113,122)' }}
                        >
                          {cl.num}
                        </span>
                        <h2 className="font-display text-[clamp(1.5rem,2.7vw,2.2rem)] leading-tight tracking-[-0.04em] text-white">
                          {cl.title}
                        </h2>
                      </div>

                      {/* Individual Per-Clause X-Ray Switch */}
                      <button
                        type="button"
                        onClick={() => toggleClausePlain(cl.id)}
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          plainOn
                            ? 'border-[#e11d48]/50 bg-[#e11d48]/15 text-[#fecdd3]'
                            : 'border-white/12 bg-white/[0.02] text-zinc-500 hover:border-white/30 hover:text-zinc-200'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{plainOn ? 'Plain English' : 'Simplify'}</span>
                      </button>
                    </div>

                    <div className="mt-4 max-w-[66ch] pl-0 sm:pl-9">
                      <p
                        className={`leading-[1.7] transition-colors duration-200 ${
                          plainOn
                            ? 'text-[16.5px] font-medium text-white'
                            : 'text-[14.5px] text-zinc-400'
                        }`}
                      >
                        <CipherText text={plainOn ? cl.plain : cl.formal} />
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Compact Data Removal & Support Action Row */}
            <div className="mt-12 flex flex-col justify-between gap-6 border border-white/[0.1] bg-[#09090e] p-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#fda4af]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>DATA DELETION &amp; LEGAL INQUIRIES</span>
                </div>
                <p className="mt-2 max-w-[48ch] text-[14px] leading-relaxed text-zinc-400">
                  Want every record linked to your Discord user ID or server wiped, or need clarity
                  on a clause? Copy the request line and ping Kai or Billy in Support Discord.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    copyText(DSAR_TEMPLATE, () => showToast('Copied deletion request template'))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tech text-[11px] text-zinc-200 hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Removal Template</span>
                </button>
                <a
                  href={SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[13px] font-semibold text-zinc-950 transition-transform hover:scale-[1.02]"
                >
                  <span>Support Discord</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer Line */}
      <footer className="border-t border-white/[0.09] pt-8 pb-24 sm:py-8">
        <div className="mx-auto flex max-w-[92rem] flex-col items-center justify-between gap-4 px-5 font-mono-tech text-[11px] text-zinc-500 sm:flex-row sm:px-10">
          <div className="flex items-center gap-2.5">
            <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
            <span className="text-zinc-300">FADE LEGAL</span>
            <span>·</span>
            <span>EFFECTIVE {EFFECTIVE_DATE.toUpperCase()}</span>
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
            <a href="docs" className="hover:text-white transition-colors">
              Docs
            </a>
            <a href="embed" className="hover:text-white transition-colors">
              Embed
            </a>
            <a href="developers" className="hover:text-white transition-colors">
              Team
            </a>
            <a href="changelog" className="hover:text-white transition-colors">
              Changelog
            </a>
          </div>
          <span>© 2026 FADE</span>
        </div>
      </footer>

      {/* Clipboard Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 sm:bottom-8 left-1/2 z-[100] -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090d]/95 px-4 py-2 font-mono-tech text-[12px] text-white shadow-2xl backdrop-blur-xl"
          >
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
