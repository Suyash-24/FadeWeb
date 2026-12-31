import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { ArrowUpRight, Check, Menu, Search, X } from 'lucide-react';
import VersionSignatureCanvas from './VersionSignatureCanvas';
import { INVITE_URL, KIND_FILTERS, RELEASES, SUPPORT_URL } from './data';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
];

const KIND_SIGNS = {
  new: { code: '+ NEW', tone: 'text-white' },
  improved: { code: '~ IMP', tone: 'text-zinc-400' },
  security: { code: '! SEC', tone: 'text-[#fb7185]' },
  fixed: { code: '* FIX', tone: 'text-zinc-300' },
};

const CODE_TOKEN_RE =
  /(\/(?:vc|scrapbook|aisetup|aicard|ai|fun|social|utility|moderation|economy|leveling|stats|roles\scolor|roles|vanityrole|server|help|color\ssetup|color|punch|shoot|kick|tickle|feed|baka|runcode)|f!help|@Fade|@Bot|@napi-rs\/canvas)/g;

function TokenizedText({ text, onCopy }) {
  const parts = text.split(CODE_TOKEN_RE);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (i % 2 === 1) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onCopy?.(part)}
              title={`Copy ${part}`}
              className="mx-0.5 inline-flex items-center rounded border border-[#e11d48]/25 bg-[#e11d48]/[0.08] px-1.5 py-[1px] font-mono-tech text-[0.87em] font-medium text-[#fecdd3] transition-colors hover:border-[#fb7185]/60 hover:bg-[#e11d48]/25 hover:text-white cursor-pointer"
            >
              {part}
            </button>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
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

/* Bare vertical rolling numeral column without box chrome */
function BareDigitDrum({ value, max }) {
  const digits = Array.from({ length: max + 1 }, (_, i) => i);
  return (
    <span
      className="relative inline-block overflow-hidden align-top tabular-nums"
      style={{ height: '1.02em' }}
    >
      <span
        className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translate3d(0, -${(value * 1.02).toFixed(3)}em, 0)` }}
      >
        {digits.map((d) => (
          <span
            key={d}
            className="flex items-center justify-center"
            style={{ height: '1.02em' }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/* Cohesive floating Obsidian pill navbar matching Fade design system */
function ChangelogNavbar() {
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

const TAPE_TICKS = Array.from({ length: 55 }, (_, i) => i);

export default function ChangelogApp() {
  const [kindFilter, setKindFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVersion, setActiveVersion] = useState(RELEASES[0].version);
  const [toastMsg, setToastMsg] = useState('');

  const lenisRef = useRef(null);
  const needleRef = useRef(null);
  const tapeRef = useRef(null);
  const topShelfRef = useRef(null);
  const toastTimerRef = useRef(0);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1800);
  }, []);

  const handleCopyCommit = useCallback(
    (hash) => {
      copyText(hash, () => showToast(`Copied commit ${hash}`));
    },
    [showToast]
  );

  // Filtered releases preserving sequence
  const visibleReleases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RELEASES.map((rel) => {
      const filteredChanges = rel.changes.filter((c) => {
        if (kindFilter !== 'all' && c.kind !== kindFilter) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          c.desc.toLowerCase().includes(q) ||
          rel.title.toLowerCase().includes(q) ||
          rel.version.includes(q) ||
          rel.commit.toLowerCase().includes(q)
        );
      });
      return { ...rel, filteredChanges };
    }).filter((rel) => rel.filteredChanges.length > 0);
  }, [kindFilter, searchQuery]);

  useEffect(() => {
    if (visibleReleases.length > 0 && !visibleReleases.some((r) => r.version === activeVersion)) {
      setActiveVersion(visibleReleases[0].version);
    }
  }, [visibleReleases, activeVersion]);

  const activeRelease = useMemo(
    () =>
      visibleReleases.find((r) => r.version === activeVersion) ||
      visibleReleases[0] ||
      RELEASES[0],
    [visibleReleases, activeVersion]
  );

  const jumpToVersion = useCallback((ver) => {
    const el = document.getElementById(`v${ver.replace(/\./g, '-')}`);
    if (!el) return;
    setActiveVersion(ver);
    try {
      history.replaceState(null, '', `#v${ver.replace(/\./g, '-')}`);
    } catch {
      // ignore history errors
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 0.9, offset: -152 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const raw = window.location.hash.replace('#', '').replace(/^v/, '').replace(/-/g, '.');
    if (raw && RELEASES.some((r) => r.version === raw)) {
      setTimeout(() => jumpToVersion(raw), 160);
    }
  }, [jumpToVersion]);

  // Lenis + scroll horizon probe + horizontal needle tracking (DOM ref only, zero re-render lag)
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
      if (needleRef.current) {
        needleRef.current.style.left = `${(frac * 100).toFixed(2)}%`;
      }
      if (tapeRef.current && topShelfRef.current) {
        const stuck = tapeRef.current.getBoundingClientRect().top <= 78;
        topShelfRef.current.style.opacity = stuck ? '1' : '0';
      }

      const releaseEls = Array.from(document.querySelectorAll('[data-release-version]'));
      if (releaseEls.length > 0) {
        const horizon = window.innerHeight * 0.42;
        let picked = releaseEls[0].getAttribute('data-release-version');
        for (const el of releaseEls) {
          if (el.getBoundingClientRect().top <= horizon) {
            picked = el.getAttribute('data-release-version');
          }
        }
        if (picked) {
          setActiveVersion((prev) => (prev === picked ? prev : picked));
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
  }, [visibleReleases]);

  // Odometer numeric maxes
  const segMax = [0, 0, 0];
  RELEASES.forEach((rel) => {
    rel.version
      .split('.')
      .map(Number)
      .forEach((n, i) => {
        if (n > segMax[i]) segMax[i] = n;
      });
  });
  const activeSegments = activeRelease.version.split('.').map(Number);

  return (
    <div className="relative min-h-screen bg-[#050507] text-white selection:bg-[#e11d48]/35">
      <ChangelogNavbar />

      {/* Solid Obsidian Top Seal (desktop): prevents scrolled text from appearing above the sticky millimeter tape behind the navbar */}
      <div
        ref={topShelfRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[29] hidden h-[78px] bg-[#050507] opacity-0 transition-opacity duration-150 sm:block"
      />

      {/* ── SWISS BROADSHEET MASTHEAD ─────────────────────────────────────── */}
      <header className="relative overflow-hidden border-b border-white/[0.09] pt-24 pb-8 sm:pt-28 sm:pb-10">
        {/* Subtle studio crimson-violet light veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-10 h-[360px] w-[520px] rounded-full opacity-35 blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(225,29,72,0.28) 0%, rgba(79,70,229,0.08) 55%, transparent 75%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-[92rem] px-5 sm:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="overflow-hidden">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-zinc-500"
              >
                ARCHIVE · {RELEASES.length} RELEASES · V{RELEASES[0].version}
              </motion.p>
              <motion.h1
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="font-display mt-2 text-[clamp(3.1rem,9.2vw,8.4rem)] leading-[0.84] tracking-[-0.065em] text-white"
              >
                CHANGELOG
              </motion.h1>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/[0.08] pt-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-400 lg:border-t-0 lg:pt-0">
              <div>
                <span className="block text-zinc-600">Latest Build</span>
                <span className="text-white">
                  v{RELEASES[0].version} · {RELEASES[0].date}
                </span>
              </div>
              <div>
                <span className="block text-zinc-600">Head Commit</span>
                <button
                  type="button"
                  onClick={() => handleCopyCommit(RELEASES[0].commit)}
                  className="text-white hover:text-[#fda4af] transition-colors cursor-pointer"
                >
                  {RELEASES[0].commit}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── STICKY MILLIMETER TAPE FREQUENCY SCRUBBER ─────────────────────── */}
      <div
        ref={tapeRef}
        className="sticky top-0 sm:top-[76px] z-30 bg-[#050507]"
      >
        <div className="border-b border-white/[0.1] bg-[#050507]/95 backdrop-blur-md">
          <div className="mx-auto max-w-[92rem] px-5 sm:px-10">
            <div className="relative py-2.5">
              {/* Millimeter Background Ruler Ticks */}
              <div
                aria-hidden="true"
                className="pointer-events-none flex h-3.5 items-end justify-between opacity-45"
              >
                {TAPE_TICKS.map((t) => (
                  <span
                    key={t}
                    className={`w-px ${
                      t % 9 === 0
                        ? 'h-3.5 bg-zinc-300'
                        : t % 3 === 0
                          ? 'h-2.5 bg-zinc-500'
                          : 'h-1.5 bg-zinc-700'
                    }`}
                  />
                ))}
              </div>

              {/* Scrubbing 1px Crimson Laser Needle + Top Reticle */}
              <div
                ref={needleRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#e11d48] shadow-[0_0_12px_#e11d48]"
                style={{ left: '0%' }}
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-[#fb7185] shadow-[0_0_8px_#fb7185]" />
              </div>

              {/* Direct Version Labels along the ruler */}
              <div className="mt-1.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar font-mono-tech text-[10.5px] uppercase tracking-[0.12em]">
                {RELEASES.map((rel) => {
                  const active = rel.version === activeRelease.version;
                  return (
                    <button
                      key={rel.version}
                      type="button"
                      onClick={() => jumpToVersion(rel.version)}
                      className={`shrink-0 transition-colors cursor-pointer ${
                        active ? 'text-[#fda4af] font-semibold' : 'text-zinc-500 hover:text-white'
                      }`}
                    >
                      v{rel.version}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {/* Soft horizon melt under the scale so scrolled lines dissolve cleanly */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-6 w-full"
          style={{
            background:
              'linear-gradient(to bottom, rgba(5, 5, 7, 0.92) 0%, rgba(5, 5, 7, 0.45) 55%, rgba(5, 5, 7, 0) 100%)',
          }}
        />
      </div>

      {/* ── MAIN TWO-COLUMN SPECIMEN INDEX (UNBOXED EDITORIAL HAIRLINES) ──── */}
      <main id="main" className="mx-auto -mt-3 max-w-[92rem] px-5 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)]">
          {/* LEFT RAIL: Bare Rolling Numerals + Hairline Filter + Morphing Signature Canvas */}
          <aside className="relative py-10 lg:sticky lg:top-[152px] lg:self-start lg:border-r lg:border-white/[0.08] lg:pr-10 lg:py-12 min-w-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-14 -left-10 h-44 w-72 rounded-full opacity-25 blur-[90px]"
              style={{ background: 'radial-gradient(circle, rgba(225,29,72,0.35), transparent 70%)' }}
            />
            <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-zinc-500">
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48] shadow-[0_0_8px_#e11d48]" />
                {activeRelease.tag}
              </span>
              <button
                type="button"
                onClick={() => handleCopyCommit(activeRelease.commit)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                #{activeRelease.commit}
              </button>
            </div>

            {/* Colossal Unboxed Rolling Numerals */}
            <div
              role="img"
              aria-label={`Version ${activeRelease.version}`}
              className="font-display relative z-10 mt-3 flex items-baseline text-[clamp(4.2rem,6.6vw,6.4rem)] leading-[1.02] tracking-[-0.06em] text-white select-none"
            >
              {activeSegments.map((num, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="mx-0.5 text-zinc-700">.</span>}
                  <BareDigitDrum value={num} max={Math.max(num, segMax[idx])} />
                </React.Fragment>
              ))}
            </div>

            <p className="relative z-10 mt-3 font-display text-[20px] leading-snug tracking-[-0.025em] text-zinc-100">
              {activeRelease.title}
            </p>
            <p className="relative z-10 mt-1 font-mono-tech text-[11px] text-zinc-500">
              {activeRelease.dateLabel} · {activeRelease.changes.length} updates
            </p>

            {/* Minimal Hairline Filter Tabs (zero rounded badges) */}
            <div
              role="group"
              aria-label="Filter changes"
              className="relative z-10 mt-8 flex flex-wrap gap-x-5 gap-y-2 border-y border-white/[0.08] py-3 font-mono-tech text-[11px] uppercase tracking-[0.12em]"
            >
              {KIND_FILTERS.map((f) => {
                const active = kindFilter === f.id;
                const short = f.id === 'all' ? 'All' : f.label;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setKindFilter(f.id)}
                    className={`relative py-0.5 transition-colors cursor-pointer ${
                      active ? 'text-white font-semibold' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <span>{short}</span>
                    {active && (
                      <motion.span
                        layoutId="kindLine"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#e11d48]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Frameless Generative Morphing Topology Signature for the Active Release */}
            <div className="relative mt-6 h-[220px] sm:h-[250px] w-full">
              <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 font-mono-tech text-[10px] text-zinc-700">+</span>
              <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 font-mono-tech text-[10px] text-zinc-700">+</span>
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 font-mono-tech text-[10px] text-zinc-700">+</span>
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 font-mono-tech text-[10px] text-zinc-700">+</span>
              <VersionSignatureCanvas activeVersion={activeRelease.version} />
              <span className="pointer-events-none absolute bottom-1 right-3 font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-zinc-600">
                FIG. {activeRelease.version}
              </span>
            </div>
          </aside>

          {/* RIGHT STREAM: Editorial Hairline Index (Zero boxed cards) */}
          <div className="min-w-0 pb-24 lg:pl-12 lg:py-12">
            {/* Flat Underline Search Input */}
            <div className="relative flex items-center border-b border-white/[0.1] pb-3">
              <Search className="h-4 w-4 shrink-0 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search changes, /commands, or commits..."
                aria-label="Search release notes"
                className="w-full bg-transparent px-3 font-mono-tech text-[12.5px] text-white placeholder-zinc-600 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Releases List */}
            {visibleReleases.length === 0 ? (
              <div className="py-20 font-mono-tech text-[13px] text-zinc-500">
                No release notes matched &ldquo;{searchQuery}&rdquo;.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setKindFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-white underline underline-offset-4 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08]">
                {visibleReleases.map((rel) => {
                  const isCurrent = rel.version === activeRelease.version;
                  return (
                    <article
                      key={rel.version}
                      id={`v${rel.version.replace(/\./g, '-')}`}
                      data-release-version={rel.version}
                      className={`py-10 first:pt-8 sm:py-14 scroll-mt-36 transition-opacity duration-500 ${
                        isCurrent ? 'opacity-100' : 'opacity-55 hover:opacity-100'
                      }`}
                    >
                      {/* Chapter Header */}
                      <div className="flex flex-wrap items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-4">
                          <h2
                            className={`font-display inline-flex items-center gap-3 text-[clamp(1.85rem,3vw,2.65rem)] leading-none tracking-[-0.045em] transition-colors ${
                              isCurrent ? 'text-white' : 'text-zinc-400'
                            }`}
                          >
                            {isCurrent && (
                              <span
                                aria-hidden="true"
                                className="h-2 w-2 rounded-full bg-[#e11d48] shadow-[0_0_12px_#e11d48]"
                              />
                            )}
                            v{rel.version}
                          </h2>
                          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                            {rel.tag}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 font-mono-tech text-[11px] text-zinc-500">
                          <span>{rel.dateLabel}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCommit(rel.commit)}
                            className="hover:text-white transition-colors cursor-pointer"
                          >
                            #{rel.commit}
                          </button>
                        </div>
                      </div>

                      <h3 className="font-display mt-3 text-[22px] leading-snug tracking-[-0.025em] text-white sm:text-[26px]">
                        <TokenizedText
                          text={rel.title}
                          onCopy={(tk) => copyText(tk, () => showToast(`Copied ${tk}`))}
                        />
                      </h3>
                      <p className="mt-2 max-w-[62ch] text-[14.5px] leading-[1.65] text-zinc-400">
                        <TokenizedText
                          text={rel.summary}
                          onCopy={(tk) => copyText(tk, () => showToast(`Copied ${tk}`))}
                        />
                      </p>

                      {/* Hairline-Separated Entries */}
                      <ul className="mt-7 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                        {rel.filteredChanges.map((item) => {
                          const s = KIND_SIGNS[item.kind] || KIND_SIGNS.new;
                          return (
                            <li
                              key={item.title}
                              className="group relative grid grid-cols-1 gap-2 py-4 pl-3 transition-all duration-200 hover:bg-gradient-to-r hover:from-[#e11d48]/[0.05] hover:to-transparent sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
                            >
                              {/* Razor left hover bar */}
                              <span
                                aria-hidden="true"
                                className="absolute top-2 bottom-2 left-0 w-[2px] scale-y-0 bg-[#e11d48] transition-transform duration-200 origin-center group-hover:scale-y-100"
                              />

                              <span className={`font-mono-tech text-[11px] font-semibold tracking-[0.08em] ${s.tone}`}>
                                {s.code}
                              </span>

                              <div className="min-w-0">
                                <p className="text-[15px] font-medium text-zinc-100">
                                  <TokenizedText
                                    text={item.title}
                                    onCopy={(tk) => copyText(tk, () => showToast(`Copied ${tk}`))}
                                  />
                                </p>
                                <p className="mt-1 text-[13.5px] leading-[1.6] text-zinc-400">
                                  <TokenizedText
                                    text={item.desc}
                                    onCopy={(tk) => copyText(tk, () => showToast(`Copied ${tk}`))}
                                  />
                                </p>
                              </div>

                              {item.link && (
                                <a
                                  href={item.link.href}
                                  className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[11px] text-zinc-500 hover:text-white transition-colors"
                                >
                                  <span>{item.link.label}</span>
                                  <ArrowUpRight className="h-3 w-3" />
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── MINIMAL ARCHITECTURAL FOOTER LINE ──────────────────────────────── */}
      <footer className="border-t border-white/[0.09] pt-8 pb-24 sm:py-8">
        <div className="mx-auto flex max-w-[92rem] flex-col items-center justify-between gap-4 px-5 font-mono-tech text-[11px] text-zinc-500 sm:flex-row sm:px-10">
          <div className="flex items-center gap-2.5">
            <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
            <span className="text-zinc-300">FADE CHANGELOG</span>
            <span>·</span>
            <span>v{RELEASES[0].version}</span>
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
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 hover:text-white transition-colors"
            >
              Discord ↗
            </a>
            <a href="legal" className="hover:text-white transition-colors">
              Legal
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
