import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Check, Lock } from 'lucide-react';

const DECK_CARDS = [
  {
    index: '01',
    cmd: 'f!antinuke',
    title: 'Zero-Trust Antinuke',
    desc: 'Detects unauthorized channel deletion, mass bans, or webhook injection and strips permissions instantaneously.',
    theme: 'obsidian',
    ui: 'antinuke',
  },
  {
    index: '02',
    cmd: '/tempvoice',
    title: 'VoiceMaster Lounges',
    desc: 'Members join your trigger hub to spawn private, renameable rooms with live lock, hide, and bitrate controls.',
    theme: 'alabaster',
    ui: 'voice',
  },
  {
    index: '03',
    cmd: '/askai · pgvector',
    title: 'Server Brain AI',
    desc: 'Indexes announcements and channels into vector memory so Fade cites answers automatically with zero keys.',
    theme: 'obsidian',
    ui: 'ai',
  },
  {
    index: '04',
    cmd: '/play · 8D DSP',
    title: 'Studio Lossless Player',
    desc: 'Dedicated Rust audio pipeline with Spotify sync, live lyrics, bass sculpting, and 320kbps FLAC streaming.',
    theme: 'alabaster',
    ui: 'audio',
  },
  {
    index: '05',
    cmd: '163+ commands',
    title: 'One Unified Suite',
    desc: 'Starboards, sticky roles, marriage trees, rep, economy, and ticket triage compiled into a single bot.',
    theme: 'obsidian',
    ui: 'suite',
  },
];

function AestheticCardVisual({ kind, commands, modules }) {
  if (kind === 'antinuke') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-left">
        <div className="flex items-center justify-between font-mono-tech text-[10.5px]">
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48] shadow-[0_0_8px_#e11d48]" />
            AUDIT INTERCEPT
          </span>
          <span className="text-emerald-400">0.011s</span>
        </div>

        {/* Crisp signal wave / diff line */}
        <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-mono-tech text-zinc-400">CHANNEL_DELETE</span>
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 font-mono-tech text-[10px] text-white">
              Blocked
            </span>
          </div>
          <div className="flex items-center justify-between text-[11.5px] text-zinc-400">
            <span>Snapshot integrity</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <Check className="h-3 w-3" /> 100% Intact
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'voice') {
    return (
      <div className="rounded-xl border border-zinc-900/[0.08] bg-[#f4f4f7] p-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold tracking-[-0.01em] text-zinc-900">
            Kai&apos;s Studio
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 font-mono-tech text-[10px] text-white">
            <Lock className="h-2.5 w-2.5" /> Locked
          </span>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          {['Limit 5', 'Bitrate 384k', 'Rename'].map((tag, idx) => (
            <span
              key={tag}
              className={`flex-1 rounded-lg py-1.5 text-center font-mono-tech text-[10px] ${
                idx === 1
                  ? 'bg-[#a31c29] text-white font-medium'
                  : 'border border-zinc-900/10 bg-white text-zinc-700'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-left">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[10.5px] text-[#fda4af]">
            pgvector · 1536d
          </span>
          <span className="font-mono-tech text-[10.5px] text-zinc-400">98% match</span>
        </div>

        <p className="mt-2.5 text-[12px] leading-relaxed text-zinc-300">
          &ldquo;Boosters run <span className="font-mono-tech text-white">/claim</span> to auto-sync custom accent roles.&rdquo;
        </p>

        <div className="mt-3 flex items-center gap-2 border-t border-white/[0.07] pt-2.5 font-mono-tech text-[10px] text-zinc-400">
          <span className="rounded bg-white/[0.06] px-2 py-0.5 text-zinc-200">#booster-perks</span>
          <span className="rounded bg-white/[0.06] px-2 py-0.5">#server-guide</span>
        </div>
      </div>
    );
  }

  if (kind === 'audio') {
    return (
      <div className="rounded-xl border border-zinc-900/[0.08] bg-[#f4f4f7] p-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12.5px] font-semibold tracking-[-0.01em] text-zinc-950">
              After Hours · Studio Mix
            </div>
            <div className="font-mono-tech text-[10.5px] text-zinc-500">
              320kbps FLAC · 8D Spatial
            </div>
          </div>
          <div className="flex h-5 items-end gap-[3px]">
            {[0.45, 0.95, 0.6, 1, 0.7].map((h, i) => (
              <span
                key={i}
                className="w-[3px] rounded-full bg-[#a31c29]"
                style={{
                  height: '18px',
                  transformOrigin: 'bottom',
                  animation: `eq-bar 0.85s ease-in-out ${i * 0.11}s infinite`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="mt-3.5 h-1 w-full overflow-hidden rounded-full bg-zinc-200">
          <div className="h-full w-[64%] rounded-full bg-zinc-950" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/[0.09] bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-4 text-left">
      <div className="flex items-center justify-between">
        <img src="logo-dark.png" alt="" className="h-6 w-6 object-contain" />
        <span className="font-mono-tech text-[10.5px] text-[#fda4af]">v2.6.0 LIVE</span>
      </div>

      <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-3 text-center">
        <div>
          <div className="font-display text-[17px] leading-none text-white tabular-nums">
            {commands}
          </div>
          <div className="mt-1 font-mono-tech text-[9.5px] uppercase text-zinc-500">Commands</div>
        </div>
        <div>
          <div className="font-display text-[17px] leading-none text-white tabular-nums">
            {modules}
          </div>
          <div className="mt-1 font-mono-tech text-[9.5px] uppercase text-zinc-500">Modules</div>
        </div>
        <div>
          <div className="font-display text-[17px] leading-none text-emerald-400">Free</div>
          <div className="mt-1 font-mono-tech text-[9.5px] uppercase text-zinc-500">Core</div>
        </div>
      </div>
    </div>
  );
}

export default function VoiceDeckSection({ commands = 370, modules = 20 }) {
  const trackRef = useRef(null);
  const sheetRef = useRef(null);
  const cardsRef = useRef([]);
  const progressRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    const sheet = sheetRef.current;
    if (!track || !sheet) return;

    const update = () => {
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      const p = scrolled / total;
      progressRef.current = p;

      // Scroll-scrubbed column line reveal (--vreveal: 0 -> 1 over first 32% of scroll)
      const vreveal = Math.min(1, Math.max(0, p / 0.32));
      sheet.style.setProperty('--vreveal', vreveal.toFixed(4));

      // Scroll-scrubbed deck peel across 22% -> 82% of scroll
      const deckSpan = Math.min(1, Math.max(0, (p - 0.22) / 0.6));
      const floatIdx = deckSpan * (DECK_CARDS.length - 1);

      cardsRef.current.forEach((el, idx) => {
        if (!el) return;
        const delta = idx - floatIdx;

        if (delta < 0) {
          // Completely fades to opacity 0 BEFORE fly reaches 0.88 so second-to-last card NEVER lingers blurred!
          const fly = Math.min(1.5, -delta);
          const dir = idx % 2 === 0 ? -1 : 1;
          const tx = dir * fly * 220;
          const ty = -fly * 245;
          const rot = dir * fly * 17;
          const scale = Math.max(0.86, 1 - fly * 0.1);
          const opacity = Math.max(0, 1 - Math.pow(fly / 0.84, 1.35));

          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
          el.style.zIndex = String(20 + (DECK_CARDS.length - idx));
          el.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none';
        } else {
          const stackPos = Math.min(4, delta);
          const tilt = (idx % 2 === 0 ? 1 : -1) * stackPos * 2.2;
          const tx = (idx % 2 === 0 ? 1 : -1) * stackPos * 7;
          const ty = stackPos * 10;
          const scale = 1 - stackPos * 0.042;
          const opacity = stackPos > 3.2 ? 0 : Math.max(0.32, 1 - stackPos * 0.18);

          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
          el.style.zIndex = String(20 + (DECK_CARDS.length - idx));
          el.style.pointerEvents = stackPos < 0.5 ? 'auto' : 'none';
        }
      });

      // Sheet exit scale + border-radius peel (84% -> 100%)
      const exitP = Math.min(1, Math.max(0, (p - 0.84) / 0.16));
      const sheetScale = 1 - exitP * 0.065;
      const sheetRadius = exitP * 38;
      sheet.style.transform = `scale(${sheetScale.toFixed(4)})`;
      sheet.style.borderRadius = `${sheetRadius.toFixed(1)}px`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Clicking the active card smoothly scrolls down to peel cleanly into the next card
  const handleAdvanceCard = () => {
    const track = trackRef.current;
    if (!track) return;
    const total = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = progressRef.current;
    const currentIdx = Math.min(
      DECK_CARDS.length - 1,
      Math.max(0, Math.round(((p - 0.22) / 0.6) * (DECK_CARDS.length - 1)))
    );
    const nextIdx = currentIdx >= DECK_CARDS.length - 1 ? 0 : currentIdx + 1;
    const targetP = 0.22 + (nextIdx / (DECK_CARDS.length - 1)) * 0.6;
    window.scrollTo({ top: track.offsetTop + total * targetP, behavior: 'smooth' });
  };

  return (
    <section
      id="deck"
      ref={trackRef}
      data-nav-tone="light"
      className="relative h-[300vh] bg-[#060608]"
    >
      <div
        ref={sheetRef}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#f5f5f7] text-zinc-950 will-change-transform"
        style={{ transformOrigin: 'center center' }}
      >
        {/* Subtle studio pearl top spotlight (no dot/grid lines) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 55% at 50% 44%, rgba(255,255,255,0.95) 0%, rgba(245,245,247,0) 76%)',
          }}
        />

        {/* Top Colontitle matching Fade crimson brand accent */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-6 sm:px-8 sm:pt-7 text-[12px] font-medium text-zinc-500">
          <span className="font-mono-tech">01 / Platform Suite</span>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#a31c29]">
            Scroll to step deck
          </span>
        </div>

        {/* Split Display Columns + Aesthetic Collector Stack */}
        <div className="relative z-10 mx-auto grid w-full max-w-[82rem] flex-1 grid-cols-1 items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left Staggered Headline */}
          <div className="hidden lg:block text-left">
            <h2 className="voice-col-l font-display text-[clamp(2.3rem,4vw,3.9rem)] leading-[0.95] tracking-[-0.045em] text-zinc-950">
              <span>One Runtime.</span>
              <span>Five Systems.</span>
              <span>Zero Bloat.</span>
            </h2>
            <p className="voice-body mt-5 max-w-[30ch] text-[14.5px] leading-[1.55] text-zinc-600">
              Replace five disconnected Discord bots with one deterministic engine — shared PostgreSQL
              permissions, shared logs, sub-15ms responses.
            </p>
          </div>

          {/* Center Stacked Aesthetic Cards */}
          <div className="relative mx-auto flex flex-col items-center justify-center">
            <div
              onClick={handleAdvanceCard}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceCard();
                }
              }}
              aria-label="Inspect next module card"
              className="relative h-[385px] w-[296px] cursor-pointer select-none sm:h-[420px] sm:w-[346px]"
            >
              {DECK_CARDS.map((card, i) => {
                const isDark = card.theme === 'obsidian';

                const surface = isDark
                  ? 'border-white/[0.14] text-white shadow-[0_32px_70px_-14px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.16)]'
                  : 'border-zinc-950/[0.1] text-zinc-950 shadow-[0_28px_64px_-14px_rgba(9,9,11,0.16),inset_0_1px_0_rgba(255,255,255,1)]';

                const bgStyle = isDark
                  ? { background: 'linear-gradient(155deg, #16161d 0%, #09090d 62%, #130b0e 100%)' }
                  : { background: 'linear-gradient(155deg, #ffffff 0%, #f9f9fb 100%)' };

                return (
                  <article
                    key={card.index}
                    ref={(el) => {
                      cardsRef.current[i] = el;
                    }}
                    style={bgStyle}
                    className={`absolute inset-0 flex flex-col justify-between rounded-[24px] border p-5 sm:p-6 will-change-transform ${surface}`}
                  >
                    <div>
                      {/* Clean Typographic Top Row (No cheesy pill wrappers) */}
                      <div
                        className={`flex items-center justify-between border-b pb-3 ${
                          isDark ? 'border-white/[0.08]' : 'border-zinc-900/[0.08]'
                        }`}
                      >
                        <span
                          className={`font-mono-tech text-[11px] tabular-nums ${
                            isDark ? 'text-zinc-500' : 'text-zinc-400'
                          }`}
                        >
                          {card.index} / 05
                        </span>
                        <span
                          className={`font-mono-tech text-[11px] ${
                            isDark ? 'text-[#fda4af]' : 'text-[#a31c29]'
                          }`}
                        >
                          {card.ui === 'suite' ? `${commands} commands` : card.cmd}
                        </span>
                      </div>

                      <h3 className="font-display mt-5 text-[24px] leading-[1.08] tracking-[-0.035em]">
                        {card.title}
                      </h3>

                      <p
                        className={`mt-2.5 text-[13px] leading-[1.55] ${
                          isDark ? 'text-zinc-400' : 'text-zinc-600'
                        }`}
                      >
                        {card.desc}
                      </p>
                    </div>

                    <AestheticCardVisual kind={card.ui} commands={commands} modules={modules} />
                  </article>
                );
              })}
            </div>

            <div className="mt-5 text-center lg:hidden">
              <h2 className="voice-col-l font-display text-[2rem] leading-[0.98] text-zinc-950">
                <span>One Runtime. Zero Bloat.</span>
              </h2>
            </div>
          </div>

          {/* Right Staggered Headline */}
          <div className="hidden lg:block text-right">
            <h2 className="voice-col-r font-display text-[clamp(2.3rem,4vw,3.9rem)] leading-[0.95] tracking-[-0.045em] text-zinc-950">
              <span>Built for</span>
              <span>Production</span>
              <span>Servers.</span>
            </h2>
            <p className="voice-body ml-auto mt-5 max-w-[29ch] text-[14.5px] leading-[1.55] text-zinc-600">
              Isolates heavy audio DSP, pgvector memory, and raid firewalls so commands never stall
              under server spikes.
            </p>
          </div>
        </div>

        {/* Bottom Clean Bar */}
        <div className="relative z-10 flex items-center justify-between px-4 pb-6 sm:px-8 sm:pb-7 text-[12px] text-zinc-500">
          <span>Scroll or tap stack to cycle modules</span>
          <a
            href="commands"
            className="inline-flex items-center gap-1 font-semibold text-zinc-950 underline decoration-[#a31c29]/45 underline-offset-4 hover:decoration-[#a31c29] transition-colors"
          >
            <span>Inspect all {commands} commands</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
