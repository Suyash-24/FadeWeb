import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { STATIONS, searchDocs } from './data';

export default function SearchPaletteModal({ open, onClose, onSelectStation }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setCursor(0);
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return ['getting-started', 'antinuke', 'trapwire', 'customization', 'ai-memory', 'tempvoice', 'music']
        .map((id) => STATIONS.find((s) => s.id === id))
        .filter(Boolean);
    }
    return searchDocs(query, 8);
  }, [query]);

  const pick = (station) => {
    if (!station) return;
    onSelectStation?.(station.id);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[1000] flex items-start justify-center overscroll-contain px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search documentation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 touch-none overscroll-contain bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[38rem] overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0c0c12] text-white shadow-[0_36px_120px_rgba(0,0,0,0.85)]"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    onClose?.();
                  } else if (e.key === 'ArrowDown' && results.length) {
                    e.preventDefault();
                    setCursor((c) => (c + 1) % results.length);
                  } else if (e.key === 'ArrowUp' && results.length) {
                    e.preventDefault();
                    setCursor((c) => (c - 1 + results.length) % results.length);
                  } else if (e.key === 'Enter' && results.length) {
                    e.preventDefault();
                    pick(results[cursor] || results[0]);
                  }
                }}
                placeholder="Jump to any station, command, filter, or variable..."
                className="w-full bg-transparent text-[14.5px] text-white placeholder-zinc-500 outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-md border border-white/15 p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results */}
            <div
              className="dark-scrollbar max-h-[55vh] overflow-y-auto overscroll-contain p-2"
              data-lenis-prevent
            >
              <div className="px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                {query.trim() ? `${results.length} matching stations` : 'Quick Jumps'}
              </div>

              {results.length === 0 ? (
                <div className="px-4 py-8 text-center text-[13.5px] text-zinc-500">
                  No station matches &ldquo;{query}&rdquo;. Try antinuke, trapwire, pgvector, or
                  bassboost.
                </div>
              ) : (
                results.map((st, idx) => {
                  const selected = idx === cursor;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => pick(st)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        selected ? 'bg-white/[0.08] text-white' : 'text-zinc-300 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: st.trackAccent }}
                          />
                          <span className="font-medium text-[13.5px]">{st.title}</span>
                          <span className="font-mono-tech text-[10.5px] text-zinc-500">
                            {st.trackName}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-zinc-500">{st.lead}</p>
                      </div>
                      {selected && (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[#fda4af]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#08080c] px-4 py-2 font-mono-tech text-[10.5px] text-zinc-500">
              <span>↑↓ Navigate · ↵ Open station</span>
              <span>ESC Close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

