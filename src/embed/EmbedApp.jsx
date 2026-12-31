import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Menu,
  Minus,
  MousePointerClick,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Share2,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import DiscordPreview from './DiscordPreview';
import {
  ALL_TEMPLATES,
  COLOR_SWATCHES,
  COMMAND_TARGETS,
  DISCORD_LIMITS,
  EMBED_PRESETS,
  INVITE_URL,
  SCRIPT_VARIABLES,
  SUPPORT_URL,
  TEMPLATE_CATEGORIES,
} from './data';
import {
  buildBotCommand,
  buildDiscordJson,
  countEmbedTotalChars,
  countV2Components,
  createDefaultState,
  createV2Block,
  decodeStateFromHash,
  encodeStateToHash,
  makeId,
  normalizeHexColor,
  parseAnyInputToState,
  sanitizeImportedState,
  serializeToFadeScript,
} from './scriptCodec';
import { useLiveStats } from '../lib/useLiveStats';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder', active: true },
  { label: 'Team', href: 'developers' },
];

const EMBED_TABS = [
  { id: 'message', label: 'Message' },
  { id: 'author', label: 'Author & Footer' },
  { id: 'fields', label: 'Fields' },
  { id: 'media', label: 'Images' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'vars', label: 'Variables' },
];

const V2_TABS = [
  { id: 'blocks', label: 'V2 Blocks' },
  { id: 'vars', label: 'Variables' },
];

const SOFT_ELEVATION =
  'shadow-[0_4px_10px_rgba(170,169,193,0.10),0_18px_24px_rgba(170,169,193,0.08)]';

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

function StudioNavbar() {
  const [open, setOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const darkEl = document.getElementById('studio-dark-section');
      if (!darkEl) return;
      const rect = darkEl.getBoundingClientRect();
      setOverDark(rect.top < 72);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <header className="fixed inset-x-0 bottom-5 sm:top-6 sm:bottom-auto z-50 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-[44rem] pointer-events-auto">
        <div
          className={`relative rounded-full border backdrop-blur-xl transition-all duration-300 ${
            overDark
              ? 'border-white/12 bg-[#26272d]/92 text-white shadow-[0_18px_36px_rgba(17,19,29,0.28)]'
              : 'border-[#eff0f4] bg-white/92 text-[#111111] shadow-[0_4px_10px_rgba(170,169,193,0.10),0_18px_24px_rgba(170,169,193,0.10)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
            <a
              href="/"
              aria-label="fade home"
              className="group inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full"
            >
              <img
                src={overDark ? 'logo-dark.png' : 'logo.png'}
                alt=""
                className="h-5 w-5 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-[15.5px] font-semibold tracking-[-0.03em]">fade</span>
            </a>

            <nav aria-label="Main navigation" className="hidden sm:flex items-center gap-0.5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`relative px-3 py-1.5 rounded-full text-[13.5px] transition-colors ${
                    item.active
                      ? overDark
                        ? 'text-white font-semibold'
                        : 'text-[#111111] font-semibold'
                      : overDark
                        ? 'text-white/70 hover:text-white'
                        : 'text-[#5b5b74] hover:text-[#111111]'
                  }`}
                >
                  {item.label}
                  {item.active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-[#e11d48]"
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
                className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.015em] transition-transform hover:scale-[1.03] ${
                  overDark ? 'bg-white text-[#111111]' : 'bg-[#111111] text-white'
                }`}
              >
                <span>Invite</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className={`inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-full border cursor-pointer ${
                  overDark ? 'border-white/15' : 'border-[#eff0f4]'
                }`}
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
                className={`absolute inset-x-0 bottom-14 rounded-3xl border p-3 backdrop-blur-2xl shadow-2xl sm:hidden ${
                  overDark
                    ? 'border-white/12 bg-[#26272d] text-white'
                    : 'border-[#eff0f4] bg-white text-[#111111]'
                }`}
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium hover:bg-black/5"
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

function StudioInput({ label, value, onChange, placeholder, maxLen, quickAction }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12.5px] font-medium text-[#111111]">{label}</label>
        <div className="flex items-center gap-2">
          {quickAction}
          {maxLen && (
            <span
              className={`text-[11px] tabular-nums ${
                (value || '').length > maxLen ? 'text-[#e11d48]' : 'text-[#5b5b74]'
              }`}
            >
              {(value || '').length}/{maxLen}
            </span>
          )}
        </div>
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLen ? maxLen + 50 : undefined}
        className="w-full rounded-xl border border-[#ebecf2] bg-[#f7f7fa] px-3.5 py-2.5 text-[13.5px] text-[#111111] placeholder:text-[#8b8ba1] outline-none transition-all focus:border-[#e11d48]/45 focus:bg-white focus:ring-4 focus:ring-[#e11d48]/8"
      />
    </div>
  );
}

const DRAFT_STORAGE_KEY = 'fade-builder-drafts-v2';

function buildDefaultDraftMap() {
  const map = {};
  for (const tpl of ALL_TEMPLATES) {
    map[tpl.id] = sanitizeImportedState(structuredClone(tpl.state)) || createDefaultState();
  }
  return map;
}

function loadInitialStudioData() {
  const defaults = buildDefaultDraftMap();
  let saved = defaults;
  let initialActiveId = ALL_TEMPLATES[0].id;

  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw && raw.length < 350000) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.drafts && typeof parsed.drafts === 'object') {
          for (const tpl of ALL_TEMPLATES) {
            const candidate = sanitizeImportedState(parsed.drafts[tpl.id]);
            if (candidate) saved[tpl.id] = candidate;
          }
        }
        if (typeof parsed.activePresetId === 'string' && saved[parsed.activePresetId]) {
          initialActiveId = parsed.activePresetId;
        }
      }
    }
  } catch {
    // ignore malformed localStorage state
  }

  const fromHash = decodeStateFromHash(window.location.hash);
  if (fromHash) {
    saved[initialActiveId] = fromHash;
  }

  return { drafts: saved, activePresetId: initialActiveId };
}

export default function EmbedApp() {
  const initialStudio = useMemo(() => loadInitialStudioData(), []);
  const stats = useLiveStats();
  const shareApiBase = useMemo(() => {
    const explicit = (import.meta.env.VITE_BUILDER_SHARE_API || '').trim().replace(/\/+$/, '');
    if (explicit) return explicit;
    if (!stats?.liveUrl) return '';
    try {
      return new URL(stats.liveUrl).origin;
    } catch {
      return '';
    }
  }, [stats?.liveUrl]);

  const [draftsByPreset, setDraftsByPreset] = useState(initialStudio.drafts);
  const [activePresetId, setActivePresetId] = useState(initialStudio.activePresetId);
  const [activeTab, setActiveTab] = useState(() =>
    initialStudio.drafts[initialStudio.activePresetId]?.mode === 'card' ? 'blocks' : 'message'
  );
  const [history, setHistory] = useState({ past: [], future: [] });

  const state = useMemo(
    () => draftsByPreset[activePresetId] || createDefaultState(),
    [draftsByPreset, activePresetId]
  );

  const [codeTab, setCodeTab] = useState('script'); // 'script' | 'command' | 'json'
  const [cmdTarget, setCmdTarget] = useState('ce');
  const [cmdChannel, setCmdChannel] = useState('#general');
  const [cmdWebhook, setCmdWebhook] = useState('announcements');

  const [resolveVars, setResolveVars] = useState(true);
  const [sampleCtx, setSampleCtx] = useState({
    username: 'billy',
    displayName: 'Billy',
    userId: '115794102948512',
    server: 'Fade Headquarters',
    count: '1402',
    channel: 'welcome',
  });

  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templateCategory, setTemplateCategory] = useState('All');
  const [templateSearch, setTemplateSearch] = useState('');
  const [sharing, setSharing] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const descRef = useRef(null);
  const historyDebounce = useRef(null);
  const pendingPrev = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ activePresetId, drafts: draftsByPreset })
      );
    } catch {
      // ignore quota errors
    }
  }, [activePresetId, draftsByPreset]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2500);
  }, []);

  const commitState = useCallback(
    (updater, immediateHistory = false) => {
      setDraftsByPreset((prevMap) => {
        const prev = prevMap[activePresetId] || createDefaultState();
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (immediateHistory) {
          if (historyDebounce.current) {
            clearTimeout(historyDebounce.current);
            historyDebounce.current = null;
          }
          pendingPrev.current = null;
          setHistory((h) => ({
            past: [...h.past.slice(-39), { slot: activePresetId, state: prev }],
            future: [],
          }));
        } else {
          if (!pendingPrev.current || pendingPrev.current.slot !== activePresetId) {
            pendingPrev.current = { slot: activePresetId, state: prev };
          }
          if (historyDebounce.current) clearTimeout(historyDebounce.current);
          historyDebounce.current = setTimeout(() => {
            const snapshot = pendingPrev.current;
            pendingPrev.current = null;
            if (snapshot) {
              setHistory((h) => ({
                past: [...h.past.slice(-39), snapshot],
                future: [],
              }));
            }
          }, 450);
        }
        return { ...prevMap, [activePresetId]: next };
      });
    },
    [activePresetId]
  );

  // Hydrate ?share=<id> when shared link is opened
  useEffect(() => {
    const shareId = new URLSearchParams(window.location.search).get('share')?.trim();
    if (!shareId || !/^[a-zA-Z0-9_-]{4,16}$/.test(shareId) || !shareApiBase) return;
    let active = true;
    fetch(`${shareApiBase}/api/builder/share/${encodeURIComponent(shareId)}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok || !json?.state) return;
        const clean = sanitizeImportedState(json.state);
        if (clean) {
          commitState(clean, true);
          setActiveTab(clean.mode === 'card' ? 'blocks' : 'message');
          showToast('Loaded shared layout');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [shareApiBase, commitState, showToast]);

  const undo = () => {
    if (!history.past.length) return;
    const entry = history.past[history.past.length - 1];
    const targetSlot = entry.slot;
    const currentSnapshot = draftsByPreset[targetSlot] || createDefaultState();
    setHistory((h) => ({
      past: h.past.slice(0, -1),
      future: [{ slot: targetSlot, state: currentSnapshot }, ...h.future.slice(0, 39)],
    }));
    setDraftsByPreset((prev) => ({ ...prev, [targetSlot]: entry.state }));
    setActivePresetId(targetSlot);
    setActiveTab(entry.state.mode === 'card' ? 'blocks' : 'message');
  };

  const redo = () => {
    if (!history.future.length) return;
    const entry = history.future[0];
    const targetSlot = entry.slot;
    const currentSnapshot = draftsByPreset[targetSlot] || createDefaultState();
    setHistory((h) => ({
      past: [...h.past.slice(-39), { slot: targetSlot, state: currentSnapshot }],
      future: h.future.slice(1),
    }));
    setDraftsByPreset((prev) => ({ ...prev, [targetSlot]: entry.state }));
    setActivePresetId(targetSlot);
    setActiveTab(entry.state.mode === 'card' ? 'blocks' : 'message');
  };

  const scriptOutput = useMemo(() => serializeToFadeScript(state), [state]);
  const commandOutput = useMemo(
    () => buildBotCommand(state, cmdTarget, { channel: cmdChannel, webhookName: cmdWebhook }),
    [state, cmdTarget, cmdChannel, cmdWebhook]
  );
  const jsonOutput = useMemo(() => buildDiscordJson(state), [state]);
  const totalEmbedChars = useMemo(() => countEmbedTotalChars(state), [state]);
  const v2ComponentCount = useMemo(() => countV2Components(state), [state]);

  const activeCodeText =
    codeTab === 'command' ? commandOutput : codeTab === 'json' ? jsonOutput : scriptOutput;

  const insertIntoDescription = (before, after = '', fallback = 'text') => {
    const el = descRef.current;
    const cur = state.description || '';
    if (!el) {
      commitState((s) => ({ ...s, description: `${cur}${before}${fallback}${after}` }), true);
      return;
    }
    const start = el.selectionStart ?? cur.length;
    const end = el.selectionEnd ?? cur.length;
    const selected = cur.slice(start, end) || fallback;
    const updated = `${cur.slice(0, start)}${before}${selected}${after}${cur.slice(end)}`;
    commitState((s) => ({ ...s, description: updated }), true);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + before.length + selected.length + after.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const switchMode = (nextMode) => {
    commitState((s) => ({ ...s, mode: nextMode }), true);
    if (nextMode === 'card') {
      setActiveTab('blocks');
    } else if (activeTab === 'blocks') {
      setActiveTab('message');
    }
  };

  const handleLoadTemplate = (tpl) => {
    if (historyDebounce.current) {
      clearTimeout(historyDebounce.current);
      historyDebounce.current = null;
      const snapshot = pendingPrev.current;
      pendingPrev.current = null;
      if (snapshot) {
        setHistory((h) => ({ past: [...h.past.slice(-39), snapshot], future: [] }));
      }
    }
    const targetDraft = draftsByPreset[tpl.id] || sanitizeImportedState(structuredClone(tpl.state));
    setActivePresetId(tpl.id);
    setActiveTab(targetDraft?.mode === 'card' ? 'blocks' : 'message');
    setTemplatesOpen(false);
  };

  const handleResetActivePreset = () => {
    const tpl = ALL_TEMPLATES.find((p) => p.id === activePresetId);
    if (!tpl) return;
    const clean = sanitizeImportedState(structuredClone(tpl.state)) || createDefaultState();
    commitState(clean, true);
    setActiveTab(clean.mode === 'card' ? 'blocks' : 'message');
    showToast(`Reset "${tpl.label}" to default`);
  };

  const handleImportSubmit = () => {
    const parsed = parseAnyInputToState(importText);
    if (!parsed) {
      setImportError('Paste a valid {embed}$v... script, {card}$v... script, f!ce command, or Discord JSON.');
      return;
    }
    setImportError('');
    commitState(parsed, true);
    setActiveTab(parsed.mode === 'card' ? 'blocks' : 'message');
    setImportOpen(false);
    setImportText('');
    showToast('Loaded imported payload');
  };

  const handleShareLink = async () => {
    setSharing(true);
    try {
      if (shareApiBase) {
        const res = await fetch(`${shareApiBase}/api/builder/share`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state }),
          signal: AbortSignal.timeout(4500),
        }).catch(() => null);

        if (res?.ok) {
          const json = await res.json().catch(() => null);
          if (json?.ok && json?.id) {
            const url = `${window.location.origin}${window.location.pathname}?share=${json.id}`;
            window.history.replaceState(null, '', `?share=${json.id}`);
            copyText(url, () => showToast('Short share link copied'));
            return;
          }
        }
      }

      const hash = encodeStateToHash(state);
      if (!hash) {
        showToast('Layout too large for URL link — copy the script instead');
        return;
      }
      const url = `${window.location.origin}${window.location.pathname}#s=${hash}`;
      window.history.replaceState(null, '', `#s=${hash}`);
      copyText(url, () => showToast('Share link copied'));
    } finally {
      setSharing(false);
    }
  };

  // Classic Embed helpers
  const updateField = (id, patch) => {
    commitState((s) => ({
      ...s,
      fields: s.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const moveField = (idx, dir) => {
    commitState((s) => {
      const next = [...s.fields];
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= next.length) return s;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return { ...s, fields: next };
    }, true);
  };

  const addField = () => {
    if (state.fields.length >= DISCORD_LIMITS.fieldsMax) return;
    commitState(
      (s) => ({
        ...s,
        fields: [...s.fields, { id: makeId('fld'), name: 'Field title', value: 'Value', inline: true }],
      }),
      true
    );
  };

  const removeField = (id) => {
    commitState((s) => ({ ...s, fields: s.fields.filter((f) => f.id !== id) }), true);
  };

  const addButton = () => {
    if (state.buttons.length >= DISCORD_LIMITS.buttonsMax) return;
    commitState(
      (s) => ({
        ...s,
        buttons: [...s.buttons, { id: makeId('btn'), label: 'Button Label', url: 'https://fadebot.me' }],
      }),
      true
    );
  };

  const updateButton = (id, patch) => {
    commitState((s) => ({
      ...s,
      buttons: s.buttons.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const removeButton = (id) => {
    commitState((s) => ({ ...s, buttons: s.buttons.filter((b) => b.id !== id) }), true);
  };

  // Multi-block V2 helpers
  const addV2Block = (type) => {
    if ((state.blocks || []).length >= 30) return;
    commitState(
      (s) => ({ ...s, blocks: [...(s.blocks || []), createV2Block(type)] }),
      true
    );
  };

  const updateV2Block = (id, patch) => {
    commitState((s) => ({
      ...s,
      blocks: (s.blocks || []).map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const moveV2Block = (idx, dir) => {
    commitState((s) => {
      const next = [...(s.blocks || [])];
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= next.length) return s;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return { ...s, blocks: next };
    }, true);
  };

  const removeV2Block = (id) => {
    commitState((s) => ({ ...s, blocks: (s.blocks || []).filter((b) => b.id !== id) }), true);
  };

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return ALL_TEMPLATES.filter((t) => {
      if (templateCategory !== 'All' && t.category !== templateCategory) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q)
      );
    });
  }, [templateCategory, templateSearch]);

  const isCard = state.mode === 'card';
  const budgetPct = isCard
    ? Math.min(100, Math.round((v2ComponentCount / DISCORD_LIMITS.v2ComponentsMax) * 100))
    : Math.min(100, Math.round((totalEmbedChars / DISCORD_LIMITS.embedTotalMax) * 100));
  const budgetOver = isCard
    ? v2ComponentCount > DISCORD_LIMITS.v2ComponentsMax
    : totalEmbedChars > DISCORD_LIMITS.embedTotalMax;

  const activePresetLabel = ALL_TEMPLATES.find((p) => p.id === activePresetId)?.label || 'Custom';
  const visibleTabs = isCard ? V2_TABS : EMBED_TABS;

  return (
    <div id="top" className="min-h-screen bg-[#fafafc] text-[#111111]" style={{ fontFamily: "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif" }}>
      <StudioNavbar />

      <main id="main" className="pt-8 sm:pt-28">
        {/* Editorial Hero Header */}
        <section className="mx-auto max-w-[84rem] px-5 pb-8 sm:px-8 sm:pb-10">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-[clamp(2.35rem,4.6vw,4.25rem)] font-medium leading-[0.98] tracking-[-0.045em] text-[#111111]">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span>Design</span>
                  <span className="relative inline-flex items-center">
                    <span className="grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-2xl bg-white border border-[#eff0f4] shadow-[0_12px_24px_rgba(20,35,92,0.08)]">
                      <img src="logo.png" alt="" className="h-7 w-7 sm:h-8 sm:w-8 object-contain" />
                    </span>
                    <span className="ml-2 inline-flex items-center rounded-[18px] rounded-bl-none bg-white px-4 py-2 text-[14px] sm:text-[15px] font-normal tracking-normal text-[#111111] shadow-[0_20px_24px_rgba(20,35,92,0.09),0_4px_10px_rgba(20,35,92,0.06)] border border-[#eff0f4]">
                      Hey @{sampleCtx.username}!
                    </span>
                  </span>
                </span>
                <span className="block mt-1.5">Embeds &amp; Components v2.</span>
              </h1>
              <p className="mt-3.5 max-w-xl text-[16px] sm:text-[18px] leading-[1.45] tracking-[-0.02em] text-[#5b5b74]">
                Design classic embeds or multi-block Components v2 messages visually, start from {ALL_TEMPLATES.length} templates, and copy scripts with no account needed.
              </p>
            </div>

            {/* Right Capsule Control Stack */}
            <div className="flex flex-col items-start lg:items-end gap-3">
              <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-[#5b5b74]">
                <div className="inline-flex rounded-full border border-[#eff0f4] bg-white p-1 shadow-[0_4px_12px_rgba(170,169,193,0.08)]">
                  {[
                    { id: 'embed', label: 'Classic Embed' },
                    { id: 'card', label: 'Components v2' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => switchMode(m.id)}
                      className={`rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        state.mode === m.id ? 'bg-[#111111] text-white' : 'text-[#5b5b74] hover:text-[#111111]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={undo}
                  disabled={!history.past.length}
                  title="Undo"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#eff0f4] bg-white text-[#5b5b74] hover:text-[#111111] disabled:opacity-35 cursor-pointer"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!history.future.length}
                  title="Redo"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#eff0f4] bg-white text-[#5b5b74] hover:text-[#111111] disabled:opacity-35 cursor-pointer"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#eff0f4] bg-white px-3.5 hover:text-[#111111] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import</span>
                </button>
                <button
                  type="button"
                  disabled={sharing}
                  onClick={() => void handleShareLink()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#eff0f4] bg-white px-3.5 hover:text-[#111111] cursor-pointer disabled:opacity-50"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{sharing ? 'Saving…' : 'Share'}</span>
                </button>
              </div>

              {/* Capsule Template Selector */}
              <div
                className={`flex w-full sm:w-auto flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-3xl sm:rounded-full border border-[#eff0f4] bg-white p-1.5 pl-2.5 sm:pl-3 ${SOFT_ELEVATION}`}
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-0.5 pr-1">
                  {EMBED_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleLoadTemplate(p)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        activePresetId === p.id
                          ? 'bg-[#f1f2f7] text-[#111111]'
                          : 'text-[#5b5b74] hover:text-[#111111]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTemplatesOpen(true)}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[#e11d48] hover:bg-[#fff1f2] transition-colors cursor-pointer"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>All {ALL_TEMPLATES.length}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => copyText(scriptOutput, () => showToast('Copied Fade script'))}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-[13px] font-medium text-white transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Script</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Studio Stage */}
        <section className="mx-auto max-w-[84rem] px-3 sm:px-8">
          <div
            className="rounded-[28px] sm:rounded-[38px] p-3 sm:p-6 shadow-[0_28px_70px_rgba(163,28,41,0.16)]"
            style={{
              background:
                'radial-gradient(95% 110% at 15% 10%, #fb7185 0%, #e11d48 34%, #881337 72%, #240914 100%)',
            }}
          >
            <div className="overflow-hidden rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_32px_80px_rgba(10,8,14,0.38)] grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT HALF: Tabbed Form Studio */}
              <div className="lg:col-span-6 flex flex-col justify-between bg-white p-5 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#eff0f4]">
                    <div className="flex flex-wrap items-center gap-1">
                      {visibleTabs.map((tab) => {
                        const countBadge =
                          tab.id === 'fields'
                            ? state.fields.length
                            : tab.id === 'buttons'
                              ? state.buttons.length
                              : tab.id === 'blocks'
                                ? (state.blocks || []).length
                                : null;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer ${
                              activeTab === tab.id
                                ? 'bg-[#111111] text-white shadow-sm'
                                : 'text-[#5b5b74] hover:bg-[#f4f4f8] hover:text-[#111111]'
                            }`}
                          >
                            <span>{tab.label}</span>
                            {typeof countBadge === 'number' && countBadge > 0 && (
                              <span
                                className={`text-[11px] tabular-nums ${
                                  activeTab === tab.id ? 'text-white/75' : 'text-[#8b8ba1]'
                                }`}
                              >
                                {countBadge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setTemplatesOpen(true)}
                      className="text-[12px] font-medium text-[#e11d48] hover:underline cursor-pointer"
                    >
                      Templates ({ALL_TEMPLATES.length})
                    </button>
                  </div>

                  {/* Active Inspector Body */}
                  <div className="pt-5 space-y-5">
                    {activeTab === 'blocks' && isCard && (
                      <div className="space-y-4">
                        {/* Container Accent Color */}
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <label className="text-[12.5px] font-medium text-[#111111]">
                              Container Accent Stripe
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                commitState(
                                  (s) => ({
                                    ...s,
                                    color: normalizeHexColor(s.color) === 'none' ? '#e11d48' : 'none',
                                  }),
                                  true
                                )
                              }
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer border ${
                                normalizeHexColor(state.color) === 'none'
                                  ? 'border-[#111111] bg-[#111111] text-white'
                                  : 'border-[#ebecf2] bg-[#f7f7fa] text-[#5b5b74]'
                              }`}
                            >
                              {normalizeHexColor(state.color) === 'none' ? 'Stripe Hidden' : 'Hide Stripe'}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="relative h-9 w-11 cursor-pointer overflow-hidden rounded-xl border border-[#ebecf2] shadow-xs">
                              <input
                                type="color"
                                value={normalizeHexColor(state.color) === 'none' ? '#e11d48' : normalizeHexColor(state.color)}
                                onChange={(e) => commitState((s) => ({ ...s, color: e.target.value }))}
                                aria-label="Pick container accent color"
                                className="absolute -inset-2 h-14 w-14 cursor-pointer border-0 bg-transparent"
                              />
                            </label>
                            <input
                              type="text"
                              value={state.color}
                              onChange={(e) => commitState((s) => ({ ...s, color: e.target.value }))}
                              className="h-9 w-24 rounded-xl border border-[#ebecf2] bg-[#f7f7fa] px-3 font-mono-tech text-[12.5px] text-[#111111] outline-none"
                            />
                            <div className="flex flex-wrap items-center gap-1.5 pl-1">
                              {COLOR_SWATCHES.map((sw) => (
                                <button
                                  key={sw.hex}
                                  type="button"
                                  onClick={() => commitState((s) => ({ ...s, color: sw.hex }), true)}
                                  title={`${sw.name} (${sw.hex})`}
                                  className={`h-6 w-6 rounded-full border border-black/10 transition-transform hover:scale-110 cursor-pointer ${
                                    normalizeHexColor(state.color) === sw.hex
                                      ? 'ring-2 ring-[#111111] ring-offset-2 ring-offset-white'
                                      : ''
                                  }`}
                                  style={{ backgroundColor: sw.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Ordered Block Canvas */}
                        <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                          {(state.blocks || []).map((blk, idx) => (
                            <div
                              key={blk.id}
                              className="rounded-2xl border border-[#ebecf2] bg-[#f9f9fc] p-3.5 space-y-2.5"
                            >
                              <div className="flex items-center justify-between gap-2 text-[12px]">
                                <span className="inline-flex items-center gap-1.5 font-semibold capitalize text-[#111111]">
                                  <Layers className="h-3.5 w-3.5 text-[#e11d48]" />
                                  {blk.type}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => moveV2Block(idx, -1)}
                                    className="p-1 text-[#5b5b74] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                                    title="Move up"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx >= (state.blocks || []).length - 1}
                                    onClick={() => moveV2Block(idx, 1)}
                                    className="p-1 text-[#5b5b74] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                                    title="Move down"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeV2Block(blk.id)}
                                    className="p-1 text-[#5b5b74] hover:text-[#e11d48] cursor-pointer"
                                    title="Remove block"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {(blk.type === 'heading' || blk.type === 'text') && (
                                <textarea
                                  rows={blk.type === 'heading' ? 1 : 3}
                                  value={blk.text}
                                  onChange={(e) => updateV2Block(blk.id, { text: e.target.value })}
                                  placeholder={blk.type === 'heading' ? 'Heading text...' : 'Markdown content (-# for muted subtext)...'}
                                  className="w-full resize-y rounded-xl border border-[#ebecf2] bg-white px-3 py-2 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                                />
                              )}

                              {blk.type === 'section' && (
                                <div className="space-y-2.5">
                                  <textarea
                                    rows={2}
                                    value={blk.text}
                                    onChange={(e) => updateV2Block(blk.id, { text: e.target.value })}
                                    placeholder="Section text..."
                                    className="w-full resize-y rounded-xl border border-[#ebecf2] bg-white px-3 py-2 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                                  />
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                                    {[
                                      { id: 'thumb', label: 'Thumbnail' },
                                      { id: 'button', label: 'Link Button' },
                                      { id: 'none', label: 'Text Only' },
                                    ].map((acc) => (
                                      <button
                                        key={acc.id}
                                        type="button"
                                        onClick={() => updateV2Block(blk.id, { accessoryType: acc.id })}
                                        className={`rounded-full px-2.5 py-1 font-medium cursor-pointer ${
                                          blk.accessoryType === acc.id
                                            ? 'bg-[#111111] text-white'
                                            : 'bg-white border border-[#ebecf2] text-[#5b5b74]'
                                        }`}
                                      >
                                        {acc.label}
                                      </button>
                                    ))}
                                  </div>
                                  {blk.accessoryType === 'thumb' && (
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={blk.thumbUrl}
                                        onChange={(e) => updateV2Block(blk.id, { thumbUrl: e.target.value })}
                                        placeholder="Thumbnail URL or {user.avatar} / {servericon}"
                                        className="min-w-0 flex-1 rounded-xl border border-[#ebecf2] bg-white px-3 py-1.5 text-[12px] text-[#111111] outline-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => updateV2Block(blk.id, { thumbUrl: '{user.avatar}' })}
                                        className="rounded-xl border border-[#ebecf2] bg-white px-2.5 py-1 text-[11px] text-[#e11d48] cursor-pointer"
                                      >
                                        Avatar
                                      </button>
                                    </div>
                                  )}
                                  {blk.accessoryType === 'button' && (
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                      <input
                                        type="text"
                                        value={blk.btnLabel}
                                        onChange={(e) => updateV2Block(blk.id, { btnLabel: e.target.value })}
                                        placeholder="Button label"
                                        maxLength={80}
                                        className="rounded-xl border border-[#ebecf2] bg-white px-3 py-1.5 text-[12px] text-[#111111] outline-none"
                                      />
                                      <input
                                        type="url"
                                        value={blk.btnUrl}
                                        onChange={(e) => updateV2Block(blk.id, { btnUrl: e.target.value })}
                                        placeholder="https://..."
                                        className="rounded-xl border border-[#ebecf2] bg-white px-3 py-1.5 font-mono-tech text-[11.5px] text-[#111111] outline-none"
                                      />
                                    </div>
                                  )}
                                </div>
                              )}

                              {blk.type === 'separator' && (
                                <div className="flex flex-wrap items-center gap-3 text-[12px]">
                                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={blk.divider !== false}
                                      onChange={(e) => updateV2Block(blk.id, { divider: e.target.checked })}
                                      className="accent-[#e11d48]"
                                    />
                                    <span>Visible line</span>
                                  </label>
                                  <div className="inline-flex rounded-full bg-white border border-[#ebecf2] p-0.5 text-[11px]">
                                    {['sm', 'lg'].map((sp) => (
                                      <button
                                        key={sp}
                                        type="button"
                                        onClick={() => updateV2Block(blk.id, { spacing: sp })}
                                        className={`rounded-full px-2.5 py-0.5 cursor-pointer ${
                                          blk.spacing === sp ? 'bg-[#111111] text-white' : 'text-[#5b5b74]'
                                        }`}
                                      >
                                        {sp === 'lg' ? 'Large gap' : 'Small gap'}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {blk.type === 'gallery' && (
                                <div className="space-y-2">
                                  {(blk.items || ['']).map((url, uIdx) => (
                                    <div key={uIdx} className="flex gap-1.5">
                                      <input
                                        type="url"
                                        value={url}
                                        onChange={(e) => {
                                          const nextItems = [...(blk.items || [])];
                                          nextItems[uIdx] = e.target.value;
                                          updateV2Block(blk.id, { items: nextItems });
                                        }}
                                        placeholder="https://example.com/image.png"
                                        className="min-w-0 flex-1 rounded-xl border border-[#ebecf2] bg-white px-3 py-1.5 font-mono-tech text-[11.5px] text-[#111111] outline-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextItems = (blk.items || []).filter((_, j) => j !== uIdx);
                                          updateV2Block(blk.id, { items: nextItems.length ? nextItems : [''] });
                                        }}
                                        className="p-1.5 text-[#5b5b74] hover:text-[#e11d48] cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                  {(blk.items || []).length < 10 && (
                                    <button
                                      type="button"
                                      onClick={() => updateV2Block(blk.id, { items: [...(blk.items || []), ''] })}
                                      className="text-[11.5px] font-medium text-[#e11d48] hover:underline cursor-pointer"
                                    >
                                      + Add image slot
                                    </button>
                                  )}
                                </div>
                              )}

                              {blk.type === 'row' && (
                                <div className="space-y-2">
                                  {(blk.buttons || []).map((rb, rIdx) => (
                                    <div key={rb.id} className="flex flex-col gap-1.5 sm:flex-row">
                                      <input
                                        type="text"
                                        value={rb.label}
                                        onChange={(e) => {
                                          const nextBtns = blk.buttons.map((item, j) =>
                                            j === rIdx ? { ...item, label: e.target.value } : item
                                          );
                                          updateV2Block(blk.id, { buttons: nextBtns });
                                        }}
                                        placeholder="Label"
                                        maxLength={80}
                                        className="sm:w-32 rounded-xl border border-[#ebecf2] bg-white px-2.5 py-1.5 text-[12px] text-[#111111] outline-none"
                                      />
                                      <input
                                        type="url"
                                        value={rb.url}
                                        onChange={(e) => {
                                          const nextBtns = blk.buttons.map((item, j) =>
                                            j === rIdx ? { ...item, url: e.target.value } : item
                                          );
                                          updateV2Block(blk.id, { buttons: nextBtns });
                                        }}
                                        placeholder="https://..."
                                        className="min-w-0 flex-1 rounded-xl border border-[#ebecf2] bg-white px-2.5 py-1.5 font-mono-tech text-[11.5px] text-[#111111] outline-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateV2Block(blk.id, {
                                            buttons: blk.buttons.filter((_, j) => j !== rIdx),
                                          })
                                        }
                                        className="p-1.5 text-[#5b5b74] hover:text-[#e11d48] cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                  {(blk.buttons || []).length < 5 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateV2Block(blk.id, {
                                          buttons: [
                                            ...(blk.buttons || []),
                                            { id: makeId('rbtn'), label: 'Link', url: 'https://fadebot.me' },
                                          ],
                                        })
                                      }
                                      className="text-[11.5px] font-medium text-[#e11d48] hover:underline cursor-pointer"
                                    >
                                      + Add button ({(blk.buttons || []).length}/5)
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Add Block Palette */}
                        <div>
                          <div className="mb-1.5 text-[11.5px] font-medium text-[#5b5b74]">Add V2 Block</div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { type: 'heading', label: 'Heading', icon: Type },
                              { type: 'text', label: 'Text', icon: Plus },
                              { type: 'section', label: 'Section', icon: LayoutGrid },
                              { type: 'separator', label: 'Divider', icon: Minus },
                              { type: 'gallery', label: 'Gallery', icon: ImageIcon },
                              { type: 'row', label: 'Button Row', icon: MousePointerClick },
                            ].map((item) => {
                              const Icon = item.icon;
                              return (
                                <button
                                  key={item.type}
                                  type="button"
                                  onClick={() => addV2Block(item.type)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ebecf2] bg-white px-3 py-1.5 text-[12px] font-medium text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
                                >
                                  <Icon className="h-3.5 w-3.5 text-[#e11d48]" />
                                  <span>{item.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'message' && !isCard && (
                      <>
                        <div>
                          <div className="mb-1.5 flex items-center justify-between">
                            <label className="text-[12.5px] font-medium text-[#111111]">
                              Message above embed
                            </label>
                            <span className="text-[11px] text-[#5b5b74] tabular-nums">
                              {(state.content || '').length}/{DISCORD_LIMITS.content}
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            value={state.content}
                            onChange={(e) => commitState((s) => ({ ...s, content: e.target.value }))}
                            placeholder="Welcome {user} to **{server}**!"
                            className="w-full resize-y rounded-xl border border-[#ebecf2] bg-[#f7f7fa] px-3.5 py-2.5 text-[13.5px] text-[#111111] placeholder:text-[#8b8ba1] outline-none focus:border-[#e11d48]/45 focus:bg-white focus:ring-4 focus:ring-[#e11d48]/8"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-[12.5px] font-medium text-[#111111]">
                            Accent color
                          </label>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="relative h-9 w-11 cursor-pointer overflow-hidden rounded-xl border border-[#ebecf2] shadow-xs">
                              <input
                                type="color"
                                value={normalizeHexColor(state.color) === 'none' ? '#e11d48' : normalizeHexColor(state.color)}
                                onChange={(e) => commitState((s) => ({ ...s, color: e.target.value }))}
                                aria-label="Pick accent color"
                                className="absolute -inset-2 h-14 w-14 cursor-pointer border-0 bg-transparent"
                              />
                            </label>

                            <input
                              type="text"
                              value={state.color}
                              onChange={(e) => commitState((s) => ({ ...s, color: e.target.value }))}
                              className="h-9 w-24 rounded-xl border border-[#ebecf2] bg-[#f7f7fa] px-3 font-mono-tech text-[12.5px] text-[#111111] outline-none focus:border-[#e11d48]/45 focus:bg-white"
                            />

                            <div className="flex flex-wrap items-center gap-1.5 pl-1">
                              {COLOR_SWATCHES.map((sw) => (
                                <button
                                  key={sw.hex}
                                  type="button"
                                  onClick={() => commitState((s) => ({ ...s, color: sw.hex }), true)}
                                  title={`${sw.name} (${sw.hex})`}
                                  className={`h-6 w-6 rounded-full border border-black/10 transition-transform hover:scale-110 cursor-pointer ${
                                    normalizeHexColor(state.color) === sw.hex
                                      ? 'ring-2 ring-[#111111] ring-offset-2 ring-offset-white'
                                      : ''
                                  }`}
                                  style={{ backgroundColor: sw.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <StudioInput
                            label="Embed title"
                            value={state.title}
                            onChange={(v) => commitState((s) => ({ ...s, title: v }))}
                            placeholder="Welcome aboard, {user.name}"
                            maxLen={DISCORD_LIMITS.title}
                          />
                          <StudioInput
                            label="Title link URL"
                            value={state.url}
                            onChange={(v) => commitState((s) => ({ ...s, url: v }))}
                            placeholder="https://fadebot.me"
                          />
                        </div>

                        <div>
                          <div className="mb-1.5 flex items-center justify-between">
                            <label className="text-[12.5px] font-medium text-[#111111]">Description</label>
                            <span className="text-[11px] text-[#5b5b74] tabular-nums">
                              {(state.description || '').length}/{DISCORD_LIMITS.description}
                            </span>
                          </div>

                          <div className="rounded-2xl border border-[#ebecf2] bg-[#f7f7fa] focus-within:border-[#e11d48]/45 focus-within:bg-white focus-within:ring-4 focus-within:ring-[#e11d48]/8 transition-all">
                            <div className="flex flex-wrap items-center gap-1 border-b border-[#ebecf2] px-3 py-2 text-[11.5px] font-medium text-[#5b5b74]">
                              {[
                                { label: 'Bold', before: '**', after: '**', def: 'bold' },
                                { label: 'Italic', before: '*', after: '*', def: 'italic' },
                                { label: 'Code', before: '`', after: '`', def: 'code' },
                                { label: 'Quote', before: '> ', after: '', def: 'quote' },
                                { label: 'Subtext', before: '-# ', after: '', def: 'note' },
                                { label: 'Link', before: '[', after: '](https://fadebot.me)', def: 'Click' },
                              ].map((fmt) => (
                                <button
                                  key={fmt.label}
                                  type="button"
                                  onClick={() => insertIntoDescription(fmt.before, fmt.after, fmt.def)}
                                  className="rounded-lg px-2 py-1 hover:bg-black/[0.06] hover:text-[#111111] transition-colors cursor-pointer"
                                >
                                  {fmt.label}
                                </button>
                              ))}
                              <span className="mx-1 h-3.5 w-px bg-[#e2e3ec]" />
                              {['{user}', '{server}', '{ordinal}'].map((tok) => (
                                <button
                                  key={tok}
                                  type="button"
                                  onClick={() => insertIntoDescription(tok, '', '')}
                                  className="rounded-full bg-[#e11d48]/10 px-2.5 py-0.5 font-mono-tech text-[11px] text-[#be123c] hover:bg-[#e11d48]/18 cursor-pointer"
                                >
                                  +{tok}
                                </button>
                              ))}
                            </div>

                            <textarea
                              ref={descRef}
                              rows={5}
                              value={state.description}
                              onChange={(e) => commitState((s) => ({ ...s, description: e.target.value }))}
                              placeholder="Write using Discord markdown and Fade variables..."
                              className="w-full resize-y bg-transparent p-3.5 text-[13.5px] leading-[1.55] text-[#111111] placeholder:text-[#8b8ba1] outline-none"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === 'author' && !isCard && (
                      <div className="space-y-5">
                        <div className="space-y-3.5">
                          <h3 className="text-[13.5px] font-semibold text-[#111111]">Author Header</h3>
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <StudioInput
                              label="Author name"
                              value={state.authorName}
                              onChange={(v) => commitState((s) => ({ ...s, authorName: v }))}
                              placeholder="{server} · Dispatch"
                              maxLen={DISCORD_LIMITS.authorName}
                            />
                            <StudioInput
                              label="Author icon"
                              value={state.authorIcon}
                              onChange={(v) => commitState((s) => ({ ...s, authorIcon: v }))}
                              placeholder="{servericon} or https://..."
                              quickAction={
                                <button
                                  type="button"
                                  onClick={() => commitState((s) => ({ ...s, authorIcon: '{servericon}' }), true)}
                                  className="text-[11px] font-medium text-[#e11d48] hover:underline cursor-pointer"
                                >
                                  Use server icon
                                </button>
                              }
                            />
                          </div>
                          <StudioInput
                            label="Author link URL"
                            value={state.authorUrl}
                            onChange={(v) => commitState((s) => ({ ...s, authorUrl: v }))}
                            placeholder="https://fadebot.me"
                          />
                        </div>

                        <div className="border-t border-[#eff0f4] pt-5 space-y-3.5">
                          <h3 className="text-[13.5px] font-semibold text-[#111111]">Footer &amp; Timestamp</h3>
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <StudioInput
                              label="Footer text"
                              value={state.footerText}
                              onChange={(v) => commitState((s) => ({ ...s, footerText: v }))}
                              placeholder="Member #{count} · Fade"
                              maxLen={DISCORD_LIMITS.footerText}
                            />
                            <StudioInput
                              label="Footer icon"
                              value={state.footerIcon}
                              onChange={(v) => commitState((s) => ({ ...s, footerIcon: v }))}
                              placeholder="{servericon}"
                              quickAction={
                                <button
                                  type="button"
                                  onClick={() => commitState((s) => ({ ...s, footerIcon: '{servericon}' }), true)}
                                  className="text-[11px] font-medium text-[#e11d48] hover:underline cursor-pointer"
                                >
                                  Use server icon
                                </button>
                              }
                            />
                          </div>

                          <label className="inline-flex items-center gap-2.5 rounded-xl border border-[#ebecf2] bg-[#f7f7fa] px-3.5 py-2.5 text-[13px] font-medium text-[#111111] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(state.timestamp)}
                              onChange={(e) => commitState((s) => ({ ...s, timestamp: e.target.checked }), true)}
                              className="accent-[#e11d48] h-4 w-4"
                            />
                            <span>Show live Discord timestamp</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {activeTab === 'fields' && !isCard && (
                      <div className="space-y-3">
                        {state.fields.map((f, idx) => (
                          <div
                            key={f.id}
                            className="rounded-2xl border border-[#ebecf2] bg-[#f9f9fc] p-4 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[12px]">
                              <span className="font-medium text-[#5b5b74]">Field {idx + 1}</span>
                              <div className="flex items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#ebecf2] px-2.5 py-0.5 text-[11.5px] font-medium text-[#111111] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(f.inline)}
                                    onChange={(e) => updateField(f.id, { inline: e.target.checked })}
                                    className="accent-[#e11d48]"
                                  />
                                  <span>Inline</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() => moveField(idx, -1)}
                                  disabled={idx === 0}
                                  className="p-1 text-[#5b5b74] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveField(idx, 1)}
                                  disabled={idx === state.fields.length - 1}
                                  className="p-1 text-[#5b5b74] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeField(f.id)}
                                  className="p-1 text-[#5b5b74] hover:text-[#e11d48] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                value={f.name}
                                onChange={(e) => updateField(f.id, { name: e.target.value })}
                                placeholder="Field title"
                                maxLength={DISCORD_LIMITS.fieldName}
                                className="rounded-xl border border-[#ebecf2] bg-white px-3 py-2 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                              />
                              <input
                                type="text"
                                value={f.value}
                                onChange={(e) => updateField(f.id, { value: e.target.value })}
                                placeholder="Field content"
                                maxLength={DISCORD_LIMITS.fieldValue}
                                className="rounded-xl border border-[#ebecf2] bg-white px-3 py-2 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                              />
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={addField}
                          disabled={state.fields.length >= DISCORD_LIMITS.fieldsMax}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#d8d9e4] bg-[#fafafc] py-3 text-[13px] font-medium text-[#5b5b74] hover:border-[#111111] hover:text-[#111111] transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Embed Field ({state.fields.length}/{DISCORD_LIMITS.fieldsMax})</span>
                        </button>
                      </div>
                    )}

                    {activeTab === 'media' && !isCard && (
                      <div className="space-y-4">
                        <StudioInput
                          label="Thumbnail image URL or variable"
                          value={state.thumbnail}
                          onChange={(v) => commitState((s) => ({ ...s, thumbnail: v }))}
                          placeholder="https://... or {user.avatar}"
                          quickAction={
                            <div className="flex gap-2.5 text-[11px] font-medium text-[#e11d48]">
                              <button
                                type="button"
                                onClick={() => commitState((s) => ({ ...s, thumbnail: '{user.avatar}' }), true)}
                                className="hover:underline cursor-pointer"
                              >
                                Member avatar
                              </button>
                              <button
                                type="button"
                                onClick={() => commitState((s) => ({ ...s, thumbnail: '{servericon}' }), true)}
                                className="hover:underline cursor-pointer"
                              >
                                Server icon
                              </button>
                            </div>
                          }
                        />
                        <StudioInput
                          label="Large banner image URL"
                          value={state.image}
                          onChange={(v) => commitState((s) => ({ ...s, image: v }))}
                          placeholder="https://example.com/banner.png"
                        />
                      </div>
                    )}

                    {activeTab === 'buttons' && !isCard && (
                      <div className="space-y-3">
                        <p className="text-[12.5px] text-[#5b5b74]">
                          Attach up to 5 link buttons in <code className="font-mono-tech text-[#111111]">f!ce</code> or up to 3 in welcome &amp; webhooks.
                        </p>

                        {state.buttons.map((b, idx) => (
                          <div
                            key={b.id}
                            className="flex flex-col gap-2 rounded-2xl border border-[#ebecf2] bg-[#f9f9fc] p-3.5 sm:flex-row sm:items-center"
                          >
                            <span className="text-[12px] font-medium text-[#8b8ba1] w-5">
                              {idx + 1}.
                            </span>
                            <input
                              type="text"
                              value={b.label}
                              onChange={(e) => updateButton(b.id, { label: e.target.value })}
                              placeholder="Button label"
                              maxLength={80}
                              className="w-full sm:w-36 rounded-xl border border-[#ebecf2] bg-white px-3 py-2 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                            />
                            <input
                              type="url"
                              value={b.url}
                              onChange={(e) => updateButton(b.id, { url: e.target.value })}
                              placeholder="https://discord.gg/SmdUGNXjYv"
                              className="w-full flex-1 rounded-xl border border-[#ebecf2] bg-white px-3 py-2 font-mono-tech text-[12px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                            />
                            <button
                              type="button"
                              onClick={() => removeButton(b.id)}
                              className="self-end sm:self-center p-1.5 text-[#5b5b74] hover:text-[#e11d48] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={addButton}
                          disabled={state.buttons.length >= DISCORD_LIMITS.buttonsMax}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#d8d9e4] bg-[#fafafc] py-3 text-[13px] font-medium text-[#5b5b74] hover:border-[#111111] hover:text-[#111111] transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Link Button ({state.buttons.length}/{DISCORD_LIMITS.buttonsMax})</span>
                        </button>
                      </div>
                    )}

                    {activeTab === 'vars' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <StudioInput
                            label="Sample member display"
                            value={sampleCtx.displayName}
                            onChange={(v) =>
                              setSampleCtx((p) => ({
                                ...p,
                                displayName: v,
                                username: v.toLowerCase().replace(/[^a-z0-9_.-]/g, '') || 'billy',
                              }))
                            }
                            placeholder="Billy"
                          />
                          <StudioInput
                            label="Sample server name"
                            value={sampleCtx.server}
                            onChange={(v) => setSampleCtx((p) => ({ ...p, server: v }))}
                            placeholder="Fade Headquarters"
                          />
                        </div>

                        <div className="max-h-[300px] overflow-y-auto rounded-2xl border border-[#ebecf2] divide-y divide-[#eff0f4]">
                          {SCRIPT_VARIABLES.flatMap((g) => g.items).map((item) => (
                            <div
                              key={item.token}
                              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#f9f9fc]"
                            >
                              <div className="min-w-0 flex items-center gap-2.5">
                                <code className="rounded-md bg-[#e11d48]/10 px-2 py-0.5 font-mono-tech text-[11.5px] font-medium text-[#be123c]">
                                  {item.token}
                                </code>
                                <span className="truncate text-[12.5px] text-[#5b5b74]">{item.desc}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium">
                                {!isCard && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      insertIntoDescription(item.token, '', '');
                                      showToast(`Inserted ${item.token}`);
                                    }}
                                    className="rounded-full border border-[#ebecf2] bg-white px-2.5 py-1 text-[#111111] hover:border-[#111111] cursor-pointer"
                                  >
                                    Insert
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => copyText(item.token, () => showToast(`Copied ${item.token}`))}
                                  className="rounded-full border border-[#ebecf2] bg-white px-2.5 py-1 text-[#5b5b74] hover:text-[#111111] cursor-pointer"
                                >
                                  Copy
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Bar: Reset / Clear / Limits */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#eff0f4] pt-4 text-[12px] text-[#5b5b74]">
                  <div className="flex items-center gap-3">
                    <span>
                      Template: <strong className="font-medium text-[#111111]">{activePresetLabel}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleResetActivePreset}
                      className="inline-flex items-center gap-1 rounded-full bg-[#f4f4f8] px-2.5 py-1 text-[11px] font-medium text-[#5b5b74] hover:text-[#111111] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const clean = createDefaultState();
                        clean.mode = state.mode;
                        clean.blocks = isCard ? [createV2Block('text', { text: '' })] : [];
                        commitState(clean, true);
                        showToast(`Cleared "${activePresetLabel}"`);
                      }}
                      className="rounded-full px-2 py-1 text-[11px] font-medium text-[#5b5b74] hover:bg-[#fff1f2] hover:text-[#e11d48] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#eff0f4]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          budgetOver ? 'bg-[#e11d48]' : 'bg-[#10b981]'
                        }`}
                        style={{ width: `${budgetPct}%` }}
                      />
                    </div>
                    <span className="tabular-nums">
                      {isCard
                        ? `${v2ComponentCount} / ${DISCORD_LIMITS.v2ComponentsMax} components`
                        : `${totalEmbedChars.toLocaleString()} / ${DISCORD_LIMITS.embedTotalMax.toLocaleString()} chars`}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT HALF: Live Discord Preview + Output Console */}
              <div className="lg:col-span-6 flex flex-col justify-between bg-[#1e1f25] text-white border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                <DiscordPreview
                  state={state}
                  sample={sampleCtx}
                  resolveVars={resolveVars}
                  onToggleResolveVars={() => setResolveVars((v) => !v)}
                />

                <div className="border-t border-white/[0.08] bg-[#17181d] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div className="inline-flex rounded-full bg-[#24252d] p-0.5 text-[12px] font-medium">
                      {[
                        { id: 'script', label: 'Fade Script' },
                        { id: 'command', label: 'Command' },
                        { id: 'json', label: 'JSON' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCodeTab(tab.id)}
                          className={`rounded-full px-3.5 py-1 transition-colors cursor-pointer ${
                            codeTab === tab.id ? 'bg-white text-[#111111]' : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => copyText(activeCodeText, () => showToast(`Copied ${codeTab}`))}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#e11d48] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#be123c] transition-colors cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy Output</span>
                    </button>
                  </div>

                  {codeTab === 'command' && (
                    <div className="mb-3 flex flex-wrap items-center gap-1.5">
                      {COMMAND_TARGETS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCmdTarget(t.id)}
                          className={`rounded-full px-3 py-1 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                            cmdTarget === t.id
                              ? 'bg-white text-[#111111] font-semibold'
                              : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                      {cmdTarget === 'ce' && (
                        <input
                          type="text"
                          value={cmdChannel}
                          onChange={(e) => setCmdChannel(e.target.value)}
                          placeholder="#channel"
                          className="ml-auto w-28 rounded-full border border-white/12 bg-[#111216] px-3 py-1 font-mono-tech text-[11px] text-white outline-none"
                        />
                      )}
                      {cmdTarget === 'webhook' && (
                        <input
                          type="text"
                          value={cmdWebhook}
                          onChange={(e) => setCmdWebhook(e.target.value)}
                          placeholder="webhook"
                          className="ml-auto w-28 rounded-full border border-white/12 bg-[#111216] px-3 py-1 font-mono-tech text-[11px] text-white outline-none"
                        />
                      )}
                    </div>
                  )}

                  <textarea
                    rows={codeTab === 'json' ? 7 : 4}
                    readOnly={codeTab !== 'script'}
                    value={activeCodeText}
                    onChange={(e) => {
                      if (codeTab !== 'script') return;
                      const parsed = parseAnyInputToState(e.target.value);
                      if (parsed) commitState(parsed);
                    }}
                    spellCheck={false}
                    aria-label="Generated output"
                    className="w-full resize-y rounded-2xl border border-white/[0.08] bg-[#111216] p-3.5 font-mono-tech text-[11.5px] leading-[1.6] text-zinc-200 outline-none focus:border-white/25"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Reference Strip */}
        <section
          id="studio-dark-section"
          className="mt-20 rounded-t-[36px] sm:rounded-t-[52px] bg-[#1e1f25] text-white px-5 pt-16 pb-24 sm:px-8 sm:pt-20 sm:pb-12"
        >
          <div className="mx-auto max-w-[84rem]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.04em]">
                  One builder across embeds &amp; Components v2.
                </h2>
                <p className="mt-2 text-[15.5px] text-white/65">
                  Start from {ALL_TEMPLATES.length} templates with zero account needed, copy into Fade, or share by link.
                </p>
              </div>
              <a
                href="docs#scripts"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-5 py-2.5 text-[13.5px] font-medium text-white hover:bg-white hover:text-[#111111] transition-colors self-start"
              >
                <span>Read Scripting Docs</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  title: 'Post & edit channels',
                  desc: 'Drop scripts straight into any channel or edit existing bot embeds or V2 containers in place.',
                  cmd: 'f!ce #welcome {card}$v...',
                },
                {
                  title: 'Greet arrivals automatically',
                  desc: 'Works seamlessly with /welcome, /goodbye, {user.name}, {ordinal}, and member avatars.',
                  cmd: '/welcome script script:...',
                },
                {
                  title: 'Relay via webhooks',
                  desc: 'Send announcements under custom avatars and names — protected automatically against mass-ping abuse.',
                  cmd: 'f!webhook send news {embed}$v...',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="flex flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#25262e] p-6"
                >
                  <div>
                    <h3 className="text-[19px] font-medium tracking-[-0.025em] text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.55] text-white/65">{card.desc}</p>
                  </div>
                  <div className="mt-5 rounded-xl bg-[#17181d] px-3.5 py-2.5 font-mono-tech text-[11.5px] text-[#fda4af]">
                    {card.cmd}
                  </div>
                </div>
              ))}
            </div>

            <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-[13px] text-white/55 sm:flex-row">
              <div className="flex items-center gap-2.5">
                <img src="logo-dark.png" alt="" className="h-4 w-4 object-contain" />
                <span className="font-medium text-white">fade</span>
              </div>
              <div className="flex flex-wrap gap-6">
                <a href="/" className="hover:text-white transition-colors">Home</a>
                <a href="commands" className="hover:text-white transition-colors">Commands</a>
                <a href="faq" className="hover:text-white transition-colors">FAQ</a>
                <a href="docs" className="hover:text-white transition-colors">Docs</a>
                <a href="developers" className="hover:text-white transition-colors">Team</a>
                <a href="changelog" className="hover:text-white transition-colors">Changelog</a>
                <a href="legal" className="hover:text-white transition-colors">Legal</a>
                <a
                  href={SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:underline"
                >
                  Discord ↗
                </a>
              </div>
              <span>© 2026 Fade</span>
            </footer>
          </div>
        </section>
      </main>

      {/* 60-Template Browser Modal */}
      <AnimatePresence>
        {templatesOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#eff0f4] bg-white text-[#111111] shadow-[0_32px_70px_rgba(17,19,29,0.28)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#eff0f4] p-5 sm:px-6">
                <div>
                  <h3 className="text-[20px] font-medium tracking-[-0.03em]">
                    {ALL_TEMPLATES.length} Builder Templates
                  </h3>
                  <p className="text-[13px] text-[#5b5b74]">
                    Pick any ready-made Classic Embed or Multi-Block Components v2 layout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplatesOpen(false)}
                  aria-label="Close templates"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#f4f4f8] text-[#5b5b74] hover:text-[#111111] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="border-b border-[#eff0f4] bg-[#fafafc] px-5 py-3.5 sm:px-6 space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8ba1]" />
                  <input
                    type="text"
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    placeholder="Search templates (welcome, rules, tickets, nitro, booster, v2...)"
                    className="w-full rounded-xl border border-[#ebecf2] bg-white py-2 pl-10 pr-4 text-[13px] text-[#111111] outline-none focus:border-[#e11d48]/45"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTemplateCategory(cat)}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                        templateCategory === cat
                          ? 'bg-[#111111] text-white'
                          : 'border border-[#ebecf2] bg-white text-[#5b5b74] hover:text-[#111111]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
                {filteredTemplates.map((tpl) => {
                  const isActive = tpl.id === activePresetId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleLoadTemplate(tpl)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#e11d48] bg-[#fff5f7]'
                          : 'border-[#ebecf2] bg-[#fafafc] hover:border-[#111111] hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[#5b5b74]">
                            {tpl.category}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                              tpl.tag === 'Card v2'
                                ? 'bg-[#e11d48]/12 text-[#be123c]'
                                : 'bg-[#5865f2]/12 text-[#4752c4]'
                            }`}
                          >
                            {tpl.tag}
                          </span>
                        </div>
                        <div className="mt-2 text-[15px] font-semibold text-[#111111]">
                          {tpl.label}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11.5px] font-medium text-[#5b5b74]">
                        <span>
                          {tpl.state.mode === 'card'
                            ? `${tpl.state.blocks?.length || 0} blocks`
                            : `${tpl.state.fields?.length || 0} fields`}
                        </span>
                        <span className="text-[#111111]">Use →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import Script / JSON Modal */}
      <AnimatePresence>
        {importOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="w-full max-w-xl rounded-[28px] border border-[#eff0f4] bg-white p-6 text-[#111111] shadow-[0_32px_70px_rgba(17,19,29,0.22)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-[20px] font-medium tracking-[-0.03em]">
                    Import Script or JSON
                  </h3>
                  <p className="text-[13px] text-[#5b5b74]">
                    Paste an existing Fade script, command, or Discord JSON payload (embeds or V2 components).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  aria-label="Close modal"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#f4f4f8] text-[#5b5b74] hover:text-[#111111] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <textarea
                rows={7}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportError('');
                }}
                placeholder={'{embed}$v{title: Hello}$v{description: World}  or  {card}$v{heading: Hi}$v{text: Body}  or  JSON'}
                spellCheck={false}
                className="mt-4 w-full resize-y rounded-2xl border border-[#ebecf2] bg-[#f7f7fa] p-3.5 font-mono-tech text-[12px] leading-[1.55] text-[#111111] placeholder:text-[#8b8ba1] outline-none focus:border-[#e11d48]/45 focus:bg-white"
              />

              {importError && (
                <p className="mt-2 text-[12px] font-medium text-[#e11d48]">{importError}</p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setImportOpen(false)}
                  className="rounded-full px-4 py-2 text-[13px] font-medium text-[#5b5b74] hover:text-[#111111] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="rounded-full bg-[#111111] px-5 py-2 text-[13px] font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  Load into Builder
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 sm:bottom-8 left-1/2 z-[140] -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2 text-[13px] font-medium text-white shadow-[0_14px_30px_rgba(17,19,29,0.28)]"
          >
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
