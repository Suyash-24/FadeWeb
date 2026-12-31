import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Menu,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import HeroFaqShader from './HeroFaqShader';
import RoleSimulatorSection from './RoleSimulatorSection';
import {
  FAQ_ITEMS,
  HERO_PRESETS,
  INVITE_URL,
  SUPPORT_URL,
  TELEMETRY_STRIP,
  matchFaqByQuery,
} from './data';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '/#plans' },
  { label: 'FAQ', href: 'faq', active: true },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
];

const CATEGORIES = ['All', 'Getting started', 'Security', 'Systems & AI', 'Community'];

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

/* Parse `command` copyable chips and [label](url) links inside live replies */
function RichAnswerParagraph({ text, onCopyCmd }) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return (
    <p className="leading-[1.64]">
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('`') && part.endsWith('`')) {
          const cmd = part.slice(1, -1);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onCopyCmd(cmd)}
              title={`Copy ${cmd}`}
              className="mx-0.5 inline-flex items-center rounded-md border border-[#fb7185]/30 bg-[#a31c29]/18 px-1.5 py-0.5 font-mono-tech text-[0.86em] font-medium text-[#fecdd3] transition-colors hover:border-[#fb7185]/70 hover:bg-[#a31c29]/40 hover:text-white cursor-pointer"
            >
              {cmd}
            </button>
          );
        }
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (match) {
          const [, label, href] = match;
          const external = /^https?:/.test(href);
          return (
            <a
              key={idx}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="font-medium text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-[#fda4af] hover:decoration-[#fda4af]"
            >
              {label}
            </a>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </p>
  );
}

/* ── Chameleon Floating Navigation Pill ───────────────────────────────── */
function FaqNavbar({ tone = 'dark' }) {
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

export default function FaqApp() {
  const [navTone, setNavTone] = useState('dark');
  const [heroInView, setHeroInView] = useState(false);

  // Single unified Ledger State
  const [focusedId, setFocusedId] = useState('free');
  const [activeCat, setActiveCat] = useState('All');
  const [filterText, setFilterText] = useState('');

  // Live #faq Console State (right sticky window)
  const [askedIds, setAskedIds] = useState(() => ['invite', 'free']);
  const [messages, setMessages] = useState(() => {
    const initial = [
      {
        key: 'greet',
        who: 'fade',
        paras: [
          "Hi, I'm Fade. Select any entry from the ledger or write directly below inside #faq — click any command badge to copy it.",
        ],
      },
    ];
    ['invite', 'free'].forEach((id) => {
      const item = FAQ_ITEMS.find((x) => x.id === id);
      if (item) {
        initial.push({ key: `q-${id}`, who: 'you', text: item.q });
        initial.push({ key: `a-${id}`, who: 'fade', paras: item.a });
      }
    });
    return initial;
  });
  const [typingTopic, setTypingTopic] = useState(null);
  const [composerText, setComposerText] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const heroRef = useRef(null);
  const heroScrollRef = useRef(0);
  const shaderPulseRef = useRef(-99999);
  const heroLine1Ref = useRef(null);
  const heroLine2Ref = useRef(null);
  const heroMetaRef = useRef(null);
  const telemetryRefs = useRef([]);
  const mainHeaderRef = useRef(null);
  const ledgerWrapRef = useRef(null);
  const ledgerProgressRef = useRef(null);
  const ledgerRowRefs = useRef([]);
  const consoleInnerRef = useRef(null);
  const threadRef = useRef(null);
  const filterInputRef = useRef(null);
  const lenisRef = useRef(null);
  const typingTimerRef = useRef(0);
  const toastTimerRef = useRef(0);

  const triggerPulse = useCallback(() => {
    shaderPulseRef.current = performance.now();
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 1900);
  }, []);

  const handleCopyCmd = useCallback(
    (cmd) => {
      copyText(cmd, () => showToast(`Copied ${cmd}`));
    },
    [showToast]
  );

  const smoothScrollTo = useCallback((target) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.0, offset: -16 });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const dispatchQuestion = useCallback(
    (id, { customUserText = null, scrollToLedger = false, forceAppend = false } = {}) => {
      const item = FAQ_ITEMS.find((x) => x.id === id);
      if (!item) return;

      triggerPulse();
      setFocusedId(id);

      if (scrollToLedger) {
        smoothScrollTo('#main');
      }

      const alreadyAsked = askedIds.includes(id);
      if (alreadyAsked && !forceAppend && !customUserText) {
        return;
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearTimeout(typingTimerRef.current);

      if (!alreadyAsked) {
        setAskedIds((prev) => [...prev, id]);
      }

      const stamp = Date.now();
      setMessages((prev) => [
        ...prev,
        { key: `q-${id}-${stamp}`, who: 'you', text: customUserText || item.q },
      ]);

      if (reduced) {
        setTypingTopic(null);
        setMessages((prev) => [...prev, { key: `a-${id}-${stamp}`, who: 'fade', paras: item.a }]);
        return;
      }

      setTypingTopic(item.q);
      const delay = 320 + Math.min(420, item.a.join(' ').length * 1.9);
      typingTimerRef.current = setTimeout(() => {
        setTypingTopic(null);
        setMessages((prev) => [...prev, { key: `a-${id}-${stamp}`, who: 'fade', paras: item.a }]);
      }, delay);
    },
    [askedIds, smoothScrollTo, triggerPulse]
  );

  const handleComposerSubmit = (e) => {
    e.preventDefault();
    const raw = composerText.trim();
    if (!raw) return;

    setComposerText('');
    const matched = matchFaqByQuery(raw);
    if (matched) {
      dispatchQuestion(matched.id, { customUserText: raw, forceAppend: true });
      return;
    }

    triggerPulse();
    clearTimeout(typingTimerRef.current);
    const stamp = Date.now();
    setMessages((prev) => [...prev, { key: `q-raw-${stamp}`, who: 'you', text: raw }]);
    setTypingTopic('Checking index');
    typingTimerRef.current = setTimeout(() => {
      setTypingTopic(null);
      setMessages((prev) => [
        ...prev,
        {
          key: `a-raw-${stamp}`,
          who: 'fade',
          paras: [
            `No direct entry matched "${raw}". Try Antinuke (\`/antinuke toggle\`), Fake Permissions (\`/fakeperms grant\`), 320k audio (\`/play\`), or Server Brain (\`/askai\`).`,
            `Need human assistance? Ask our engineers directly in the [support server](${SUPPORT_URL}).`,
          ],
        },
      ]);
    }, 380);
  };

  const revealAllQuestions = useCallback(() => {
    clearTimeout(typingTimerRef.current);
    setTypingTopic(null);
    triggerPulse();

    const remaining = FAQ_ITEMS.filter((item) => !askedIds.includes(item.id));
    if (!remaining.length) return;

    const stamp = Date.now();
    const added = [];
    remaining.forEach((item) => {
      added.push({ key: `q-${item.id}-${stamp}`, who: 'you', text: item.q });
      added.push({ key: `a-${item.id}-${stamp}`, who: 'fade', paras: item.a });
    });

    setAskedIds(FAQ_ITEMS.map((item) => item.id));
    setMessages((prev) => [...prev, ...added]);
  }, [askedIds, triggerPulse]);

  const resetThread = useCallback(() => {
    clearTimeout(typingTimerRef.current);
    setTypingTopic(null);
    setAskedIds(['invite', 'free']);
    const initial = [
      {
        key: 'greet-reset',
        who: 'fade',
        paras: ['Thread reset. Select an entry on the left or type a question below.'],
      },
    ];
    ['invite', 'free'].forEach((id) => {
      const item = FAQ_ITEMS.find((x) => x.id === id);
      if (item) {
        initial.push({ key: `q-${id}`, who: 'you', text: item.q });
        initial.push({ key: `a-${id}`, who: 'fade', paras: item.a });
      }
    });
    setMessages(initial);
  }, []);

  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    });
  }, [messages.length, typingTopic]);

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
          setNavTone(sec.getAttribute('data-nav-tone') || 'dark');
          break;
        }
      }
    };

    const updateScroll = () => {
      checkTone();
      const vh = window.innerHeight || 900;

      // 1. Hero Counter-Splitting Lines + Smooth Subcopy Glide (drives Silk Ribbon wave spread)
      const hEl = heroRef.current;
      if (hEl) {
        const r = hEl.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, hEl.offsetHeight * 0.72)));
        heroScrollRef.current = prog;

        if (!reduced) {
          const ease = prog * prog;
          const shiftX = ease * 4.8;
          const fade = Math.max(0.18, 1 - prog * 0.78);
          if (heroLine1Ref.current) {
            heroLine1Ref.current.style.transform = `translate3d(${(-shiftX).toFixed(2)}vw, ${(-ease * 12).toFixed(1)}px, 0)`;
            heroLine1Ref.current.style.opacity = fade.toFixed(3);
          }
          if (heroLine2Ref.current) {
            heroLine2Ref.current.style.transform = `translate3d(${shiftX.toFixed(2)}vw, ${(-ease * 6).toFixed(1)}px, 0)`;
            heroLine2Ref.current.style.opacity = fade.toFixed(3);
          }
          if (heroMetaRef.current) {
            heroMetaRef.current.style.transform = `translate3d(0, ${(ease * 22).toFixed(1)}px, 0)`;
            heroMetaRef.current.style.opacity = Math.max(0.12, 1 - prog * 0.92).toFixed(3);
          }
        }
      }

      if (reduced) return;

      // 2. Staggered 3D Perspective Unfold on 4-Column Telemetry Index
      telemetryRefs.current.forEach((cell, idx) => {
        if (!cell) return;
        const cr = cell.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh * (0.98 - idx * 0.035) - cr.top) / (vh * 0.24)));
        const eased = 1 - Math.pow(1 - enter, 2.3);
        cell.style.opacity = (0.35 + eased * 0.65).toFixed(3);
        cell.style.transform = `perspective(850px) rotateX(${((1 - eased) * 14).toFixed(2)}deg) translate3d(0, ${((1 - eased) * 24).toFixed(1)}px, 0) scale(${(0.96 + eased * 0.04).toFixed(4)})`;
      });

      // 3. #main Editorial Header Settle
      if (mainHeaderRef.current) {
        const mr = mainHeaderRef.current.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh * 0.96 - mr.top) / (vh * 0.28)));
        const eased = 1 - Math.pow(1 - enter, 2.4);
        mainHeaderRef.current.style.opacity = (0.25 + eased * 0.75).toFixed(3);
        mainHeaderRef.current.style.transform = `translate3d(0, ${((1 - eased) * 28).toFixed(1)}px, 0)`;
      }

      // 4. Ledger Reading Progress Hairline + Row Depth Cascade
      if (ledgerWrapRef.current && ledgerProgressRef.current) {
        const lr = ledgerWrapRef.current.getBoundingClientRect();
        const span = Math.max(1, lr.height - vh * 0.45);
        const prog = Math.min(1, Math.max(0, (vh * 0.45 - lr.top) / span));
        ledgerProgressRef.current.style.transform = `scaleX(${prog.toFixed(4)})`;
      }

      ledgerRowRefs.current.forEach((row) => {
        if (!row || !row.isConnected) return;
        const rr = row.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh * 0.99 - rr.top) / (vh * 0.2)));
        const eased = 1 - Math.pow(1 - enter, 2.2);
        row.style.opacity = (0.38 + eased * 0.62).toFixed(3);
        row.style.transform = `translate3d(0, ${((1 - eased) * 18).toFixed(1)}px, 0)`;
      });

      // 5. Perspective Arrival INSIDE Sticky #faq Wrapper (keeps lg:sticky working cleanly)
      if (consoleInnerRef.current) {
        const cr = consoleInnerRef.current.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (vh * 0.98 - cr.top) / (vh * 0.3)));
        const eased = 1 - Math.pow(1 - enter, 2.4);
        consoleInnerRef.current.style.transform = `perspective(1100px) rotateX(${((1 - eased) * 9).toFixed(2)}deg) translate3d(0, ${((1 - eased) * 30).toFixed(1)}px, 0) scale(${(0.955 + eased * 0.045).toFixed(4)})`;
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
      clearTimeout(typingTimerRef.current);
      lenis?.destroy();
    };
  }, []);

  // Single '/' keyboard shortcut jumps & focuses the Ledger Search Input
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA'
      ) {
        e.preventDefault();
        smoothScrollTo('#main');
        setTimeout(() => filterInputRef.current?.focus(), 220);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [smoothScrollTo]);

  const filteredQuestions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCat !== 'All' && item.c !== activeCat) return false;
      if (!q) return true;
      return `${item.q} ${item.a.join(' ')} ${item.c} ${item.tag} ${item.commands.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeCat, filterText]);

  const nextUnasked = useMemo(
    () => FAQ_ITEMS.find((item) => !askedIds.includes(item.id)) || null,
    [askedIds]
  );

  // Recalculate ledger row scroll-reveal transforms whenever category or filter query changes
  useEffect(() => {
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('scroll'));
    });
  }, [activeCat, filterText]);

  return (
    <div className="relative min-h-screen bg-[#07070a] text-white">
      <FaqNavbar tone={navTone} />

      {/* ── MOVEMENT 01: Centered Balanced Hero + evict.bot-Style Crimson Silk Ribbons ── */}
      <section
        id="top"
        ref={heroRef}
        data-nav-tone="dark"
        className={`relative flex min-h-[85svh] flex-col justify-between overflow-hidden bg-[#07070a] pt-24 pb-12 sm:pt-28 sm:pb-14 ${
          heroInView ? 'in-view' : ''
        }`}
      >
        <HeroFaqShader scrollRef={heroScrollRef} pulseRef={shaderPulseRef} />

        {/* Subtle Top Rule */}
        <div className="relative z-20 mx-auto w-full max-w-[82rem] px-5 sm:px-10">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-500">
            <span>01 / Knowledge Base</span>
            <span className="hidden sm:inline text-zinc-400">All 23 modules unlocked free</span>
            <span className="text-zinc-400">
              {askedIds.length} / {FAQ_ITEMS.length} live
            </span>
          </div>
        </div>

        {/* Centered Editorial Headline + Focused Actions (Single Search in #main, Zero Sparkles) */}
        <div className="relative z-20 mx-auto my-auto w-full max-w-[54rem] px-5 py-12 text-center sm:px-8">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#fda4af]/85">
            Frequently Asked Questions
          </p>

          <h1 className="font-display mt-5 text-[clamp(3.2rem,7.2vw,6.4rem)] leading-[0.92] tracking-[-0.048em]">
            <span ref={heroLine1Ref} className="block will-change-transform">
              <span className="line-mask">
                <span className="line-rise text-white">Zero guesswork.</span>
              </span>
            </span>
            <span ref={heroLine2Ref} className="block will-change-transform">
              <span className="line-mask">
                <span className="line-rise text-zinc-400" style={{ transitionDelay: '90ms' }}>
                  Every answer, live.
                </span>
              </span>
            </span>
          </h1>

          <div ref={heroMetaRef} className="will-change-transform">
            <p className="mx-auto mt-6 max-w-[33rem] text-[15.5px] leading-[1.65] text-zinc-400">
              Pick a question from the ledger, ask Fade directly inside{' '}
              <code className="font-mono-tech text-zinc-200">#faq</code>, or test your role setup
              hierarchy live below.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#main"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo('#main');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-950 transition-transform hover:scale-[1.03]"
              >
                <span>Open #faq Console</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </a>
              <a
                href="#simulator"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollTo('#simulator');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.04] px-5 py-3 text-[13.5px] font-medium text-zinc-200 backdrop-blur-md transition-colors hover:border-white/30 hover:text-white"
              >
                <span>Role Hierarchy Lab</span>
              </a>
            </div>

            {/* Clean Numbered Baseline Topic Jumps */}
            <div className="mx-auto mt-10 flex max-w-[44rem] flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 font-mono-tech text-[11.5px]">
              {HERO_PRESETS.map((preset) => {
                const item = FAQ_ITEMS.find((f) => f.id === preset.faqId);
                return (
                  <button
                    key={preset.faqId}
                    type="button"
                    onClick={() =>
                      dispatchQuestion(preset.faqId, { scrollToLedger: true, forceAppend: true })
                    }
                    className="group inline-flex items-center gap-2 text-zinc-400 transition-colors hover:text-white cursor-pointer"
                  >
                    <span className="text-zinc-600 group-hover:text-[#fda4af]">{item?.ord}</span>
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Anchor Cue */}
        <div className="relative z-20 mx-auto flex w-full max-w-[82rem] items-center justify-between px-5 sm:px-10 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-600">
          <span>Scroll into Question Ledger</span>
          <span>12 Entries · Interactive</span>
        </div>
      </section>

      {/* ── Crisp 4-Column Interactive Telemetry Seam ── */}
      <div
        data-nav-tone="light"
        className="border-y border-zinc-900/[0.09] bg-[#f6f6f9] text-zinc-950"
      >
        <div className="mx-auto grid max-w-[82rem] grid-cols-2 divide-x divide-y divide-zinc-900/[0.08] lg:grid-cols-4 lg:divide-y-0">
          {TELEMETRY_STRIP.map((cell, idx) => (
            <button
              key={cell.ord}
              ref={(el) => {
                telemetryRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => {
                setActiveCat(cell.cat);
                dispatchQuestion(cell.faqId, { scrollToLedger: true });
              }}
              className="group flex flex-col items-start justify-between px-5 py-4 text-left transition-colors hover:bg-white sm:px-7 sm:py-5 cursor-pointer will-change-transform"
            >
              <div className="flex w-full items-center justify-between font-mono-tech text-[10.5px] tracking-[0.14em] text-zinc-400">
                <span>
                  {cell.ord} / {cell.label}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950" />
              </div>
              <div className="font-display mt-1.5 text-[18px] sm:text-[20px] tracking-[-0.03em] text-zinc-950">
                {cell.value}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── MOVEMENT 02: Editorial Swiss Ledger (Left) + Persistent Sticky Obsidian #faq Console (Right) ── */}
      <section
        id="main"
        data-nav-tone="light"
        className="relative overflow-x-clip bg-[#f6f6f9] pt-14 pb-24 text-zinc-950 sm:pt-20 sm:pb-28"
      >
        <div className="mx-auto max-w-[82rem] px-5 sm:px-10">
          {/* Editorial Header */}
          <div
            ref={mainHeaderRef}
            className="flex flex-col justify-between gap-6 border-b border-zinc-900/[0.09] pb-8 lg:flex-row lg:items-end will-change-transform"
          >
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                02 / Ledger &amp; Live Thread
              </p>
              <h2 className="font-display mt-2.5 text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[0.95] tracking-[-0.045em] text-zinc-950">
                Questions <span className="text-zinc-400">and live replies.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={revealAllQuestions}
                disabled={askedIds.length >= FAQ_ITEMS.length}
                className="rounded-full bg-zinc-950 px-5 py-2.5 text-[13px] font-semibold text-white transition-transform hover:scale-[1.03] disabled:opacity-35 disabled:cursor-default cursor-pointer"
              >
                Dispatch all {FAQ_ITEMS.length} answers
              </button>
              <button
                type="button"
                onClick={resetThread}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 bg-white px-4 py-2.5 text-[13px] font-medium text-zinc-700 hover:border-zinc-900/35 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset thread</span>
              </button>
            </div>
          </div>

          {/* Single Unified Search Bar + Category Filter Bar */}
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = activeCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-zinc-600 hover:text-zinc-950 bg-white border border-zinc-900/[0.08]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="faq-cat-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[#09090d]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-[19rem]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                ref={filterInputRef}
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search FAQ entries (press /)..."
                aria-label="Search FAQ entries"
                className="w-full rounded-full border border-zinc-900/[0.12] bg-white py-2 pl-9 pr-4 text-[13px] text-zinc-950 placeholder-zinc-400 outline-none focus:border-zinc-950 transition-colors [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          </div>

          {/* Asymmetric Split: Swiss Hairline Editorial Ledger Left / Persistent Sticky Obsidian Console Right */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
            {/* LEFT: Crisp Swiss Hairline Accordion Ledger */}
            <div ref={ledgerWrapRef} className="relative border-t border-zinc-900/[0.1]">
              {/* Scroll-Scrubbed Reading Hairline Indicator */}
              <div
                ref={ledgerProgressRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-[1px] left-0 z-10 h-[2px] w-full origin-left bg-[#a31c29] will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
              {filteredQuestions.length === 0 ? (
                <div className="border-b border-zinc-900/[0.1] py-12 text-center text-[14px] text-zinc-500">
                  No questions match &ldquo;{filterText}&rdquo;.
                  <button
                    type="button"
                    onClick={() => {
                      setFilterText('');
                      setActiveCat('All');
                    }}
                    className="ml-2 font-medium text-zinc-950 underline cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                filteredQuestions.map((item, idx) => {
                  const isFocused = focusedId === item.id;
                  const isAnswered = askedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        ledgerRowRefs.current[idx] = el;
                      }}
                      className={`relative border-b border-zinc-900/[0.1] transition-colors will-change-transform ${
                        isFocused ? 'bg-white' : 'hover:bg-white/60'
                      }`}
                    >
                      {isFocused && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-[2px] bg-[#a31c29]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => dispatchQuestion(item.id)}
                        className="flex w-full items-start justify-between gap-4 px-4 py-4.5 text-left sm:px-5 cursor-pointer"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span
                            className={`mt-0.5 shrink-0 font-mono-tech text-[11px] font-medium ${
                              isFocused ? 'text-[#a31c29]' : 'text-zinc-400'
                            }`}
                          >
                            {item.ord}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[15.5px] font-semibold tracking-[-0.02em] text-zinc-950">
                              {item.q}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-zinc-400">
                              <span>{item.c}</span>
                              <span>·</span>
                              <span className={isFocused ? 'text-[#a31c29]' : ''}>{item.tag}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 pt-0.5">
                          <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-zinc-400">
                            {isAnswered ? 'Shown' : 'Ask'}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-zinc-400 transition-transform duration-300 ${
                              isFocused ? 'rotate-180 text-zinc-950' : ''
                            }`}
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isFocused && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-zinc-900/[0.06] px-4 py-4 pl-12 sm:px-5 sm:pl-14">
                              <p className="text-[13.5px] leading-[1.62] text-zinc-600">
                                {item.summary}
                              </p>
                              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                                {item.commands.map((cmd) => (
                                  <button
                                    key={cmd}
                                    type="button"
                                    onClick={() => handleCopyCmd(cmd)}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-900/12 bg-zinc-50 px-2.5 py-1 font-mono-tech text-[11px] font-medium text-zinc-800 hover:border-zinc-900/35 hover:bg-white transition-colors cursor-pointer"
                                  >
                                    <span>{cmd}</span>
                                    <Copy className="h-3 w-3 opacity-45" />
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => dispatchQuestion(item.id, { forceAppend: true })}
                                  className="ml-auto font-mono-tech text-[11px] font-medium text-[#a31c29] hover:underline cursor-pointer"
                                >
                                  Replay in #faq →
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>

            {/* RIGHT: Persistent Sticky Obsidian #faq Console */}
            <div className="lg:sticky lg:top-24">
              <div
                ref={consoleInnerRef}
                className="relative overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#09090d] text-white shadow-[0_28px_84px_rgba(9,9,11,0.18)] will-change-transform"
              >
                {/* Console Window Bar */}
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0c0c12] px-5 py-3.5 sm:px-6">
                  <div className="flex items-center gap-2 font-mono-tech text-[13px]">
                    <span className="text-zinc-500">#</span>
                    <span className="font-semibold text-white">faq</span>
                    <span className="hidden sm:inline text-zinc-600">·</span>
                    <span className="hidden sm:inline text-[11px] text-zinc-500">
                      Click red commands to copy
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono-tech text-[11px] text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>
                      {askedIds.length} / {FAQ_ITEMS.length} answered
                    </span>
                  </div>
                </div>

                {/* Live Conversation Log */}
                <div
                  ref={threadRef}
                  data-lenis-prevent
                  role="log"
                  aria-live="polite"
                  aria-relevant="additions"
                  aria-label="Conversation with Fade"
                  className="flex h-[430px] sm:h-[490px] flex-col gap-5 overflow-y-auto p-5 sm:p-6"
                >
                  <AnimatePresence initial={false}>
                    {messages.map((m) => {
                      const isMe = m.who === 'you';
                      return (
                        <motion.div
                          key={m.key}
                          initial={{ opacity: 0, y: 12, scale: 0.985 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className={`flex items-start gap-3 max-w-[92%] sm:max-w-[88%] ${
                            isMe ? 'self-end flex-row-reverse' : 'self-start'
                          }`}
                        >
                          {isMe ? (
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] font-mono-tech text-[10px] text-zinc-300">
                              you
                            </span>
                          ) : (
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/[0.14] bg-[#13131a]">
                              <img src="logo-dark.png" alt="Fade" className="h-4 w-4 object-contain" />
                            </span>
                          )}

                          <div className={`min-w-0 flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <span className="mb-1 px-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                              {isMe ? 'you' : 'fade'}
                            </span>

                            {isMe ? (
                              <div className="rounded-2xl rounded-tr-sm border border-white/80 bg-white px-4 py-2.5 text-[14px] font-medium text-zinc-950">
                                {m.text}
                              </div>
                            ) : (
                              <div className="space-y-2.5 rounded-2xl rounded-tl-sm border border-white/[0.1] bg-white/[0.04] px-4 py-3 text-[14px] text-zinc-200">
                                {m.paras.map((p, pi) => (
                                  <RichAnswerParagraph key={pi} text={p} onCopyCmd={handleCopyCmd} />
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}

                    {typingTopic && (
                      <motion.div
                        key="typing-indicator"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-start gap-3 self-start"
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/[0.14] bg-[#13131a]">
                          <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
                        </span>
                        <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-white/[0.1] bg-white/[0.04] px-4 py-2.5">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fda4af]" />
                          <span className="font-mono-tech text-[11px] text-zinc-400 truncate max-w-[15rem]">
                            Replying: {typingTopic}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Working #faq Message Input */}
                <div className="border-t border-white/[0.08] bg-[#0c0c12] p-3.5 sm:px-5 sm:py-4">
                  {nextUnasked && (
                    <div className="mb-2.5 flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                      <span className="uppercase tracking-[0.12em] text-zinc-600">Next:</span>
                      <button
                        type="button"
                        onClick={() => dispatchQuestion(nextUnasked.id)}
                        className="truncate text-zinc-300 hover:text-[#fda4af] transition-colors cursor-pointer"
                      >
                        {nextUnasked.q} →
                      </button>
                    </div>
                  )}

                  <form
                    onSubmit={handleComposerSubmit}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#07070a] px-3.5 py-2 focus-within:border-white/30 transition-colors"
                  >
                    <input
                      type="text"
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      placeholder="Message #faq — try 'antinuke', 'free', 'music', 'logs'..."
                      aria-label="Send a question in #faq"
                      className="w-full bg-transparent text-[13.5px] text-white placeholder-zinc-500 outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Send question"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-zinc-950 transition-transform hover:scale-105 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── MOVEMENT 03: Interactive Discord Role Hierarchy & Hardening Simulator ── */}
      <RoleSimulatorSection onCopyCmd={handleCopyCmd} />

      {/* ── MOVEMENT 04: Architectural Minimal Escalation Footer ── */}
      <footer
        data-nav-tone="dark"
        className="relative overflow-hidden border-t border-white/[0.08] bg-[#050507] py-16 text-white sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 15% 100%, rgba(163, 28, 41, 0.14) 0%, transparent 72%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-[82rem] px-5 sm:px-10"
        >
          <div className="grid grid-cols-1 gap-12 border-b border-white/[0.08] pb-14 lg:grid-cols-[1.2fr_1fr] lg:items-start">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                04 / Support &amp; Reference
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.96] tracking-[-0.045em] text-white">
                Still need a hand?
              </h2>
              <p className="mt-3 max-w-[30rem] text-[14.5px] leading-[1.65] text-zinc-400">
                Talk directly with Fade engineers in our support Discord, or inspect individual
                flags across all 440 commands.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13.5px] font-semibold text-zinc-950 transition-transform hover:scale-[1.03]"
                >
                  <span>Join Support Discord</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="commands"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-[13.5px] font-medium text-white hover:border-white/30 transition-colors"
                >
                  <span>440 Commands</span>
                </a>
                <a
                  href="docs"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-[13.5px] font-medium text-white hover:border-white/30 transition-colors"
                >
                  <span>System Docs</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-[13.5px]">
              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                  Navigation
                </div>
                <ul className="mt-3.5 space-y-2.5 text-zinc-300">
                  <li>
                    <a href="/" className="hover:text-white transition-colors">
                      Overview
                    </a>
                  </li>
                  <li>
                    <a href="commands" className="hover:text-white transition-colors">
                      Commands
                    </a>
                  </li>
                  <li>
                    <a href="docs" className="hover:text-white transition-colors">
                      Documentation
                    </a>
                  </li>
                  <li>
                    <a href="developers" className="hover:text-white transition-colors">
                      Developers
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                  Sections
                </div>
                <ul className="mt-3.5 space-y-2.5 text-zinc-300">
                  <li>
                    <button
                      type="button"
                      onClick={() => smoothScrollTo('#top')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Top Stage
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => smoothScrollTo('#main')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      #faq Console
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => smoothScrollTo('#simulator')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Role Stack Lab
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                  Discord
                </div>
                <ul className="mt-3.5 space-y-2.5 text-zinc-300">
                  <li>
                    <a
                      href={INVITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#fda4af] transition-colors"
                    >
                      Add Fade ↗
                    </a>
                  </li>
                  <li>
                    <a
                      href={SUPPORT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#fda4af] transition-colors"
                    >
                      Support Server ↗
                    </a>
                  </li>
                  <li>
                    <a href="legal" className="hover:text-white transition-colors">
                      Privacy &amp; Terms
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 font-mono-tech text-[11px] text-zinc-500 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
              <span className="text-zinc-300">FADEBOT.ME</span>
              <span>·</span>
              <span>23 MODULES UNLOCKED FREE</span>
            </div>
            <span>© 2026 FADE</span>
          </div>
        </motion.div>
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
