import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check, Copy, Lock, Pause, Play, Unlock } from 'lucide-react';
import HeroLiquidShader from '../three/HeroLiquidShader';
import { INVITE_URL } from './Navbar';

// Spatial physics parameters for floating composition
const FLOAT_SPECS = [
  // 0: Center Optical Refractive Disc
  { depth: 18, ampY: 8, ampX: 5, speed: 0.82, phase: 0.2, tilt: 0, expX: 0, expY: -35, expRot: 6 },
  // 1: Top-Left Unboxed Giant Metric (11ms)
  { depth: 32, ampY: 10, ampX: 6, speed: 0.7, phase: 1.5, tilt: 0, expX: -200, expY: -145, expRot: -8 },
  // 2: Top-Right Crisp Alabaster Audio Capsule
  { depth: 38, ampY: 9, ampX: 7, speed: 0.64, phase: 2.8, tilt: 2.5, expX: 215, expY: -125, expRot: 10 },
  // 3: Bottom-Left Frosted VoiceMaster Pill
  { depth: 28, ampY: 11, ampX: 6, speed: 0.75, phase: 4.1, tilt: -2, expX: -185, expY: 165, expRot: -9 },
  // 4: Bottom-Right Optical Glass Vector Lens (1536d)
  { depth: 34, ampY: 10, ampX: 8, speed: 0.68, phase: 5.2, tilt: 2, expX: 195, expY: 155, expRot: 11 },
  // 5: Mid-Left Unboxed Technical Index
  { depth: 42, ampY: 12, ampX: 5, speed: 0.9, phase: 3.4, tilt: 0, expX: -230, expY: 30, expRot: -6 },
  // 6..8: Clear Optical Refraction Lenses Behind Foreground
  { depth: 12, ampY: 15, ampX: 9, speed: 0.48, phase: 0.9, tilt: 0, expX: -120, expY: -90, expRot: 15 },
  { depth: 14, ampY: 13, ampX: 10, speed: 0.52, phase: 2.3, tilt: 0, expX: 140, expY: 105, expRot: -18 },
  { depth: 10, ampY: 11, ampX: 8, speed: 0.44, phase: 3.7, tilt: 0, expX: 50, expY: -150, expRot: 12 },
];

export default function HeroPortal({
  servers = 104,
  commands = 370,
  modules = 20,
  latencyMs = null,
  onToneChange,
  ready = true,
}) {
  const stage2Specs = [
    { val: `${commands}`, label: 'Commands' },
    { val: `${modules}`, label: 'Modules' },
    { val: latencyMs !== null ? `${latencyMs}ms` : '11ms', label: latencyMs !== null ? 'Live Ping' : 'Antinuke' },
    { val: '1536d', label: 'Vector Brain' },
  ];
  const trackRef = useRef(null);
  const scrollRef = useRef(0);
  const leftLineRef = useRef(null);
  const rightLineRef = useRef(null);
  const entryMetaRef = useRef(null);
  const stageFieldRef = useRef(null);
  const midRevealRef = useRef(null);
  const shardsRef = useRef([]);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const [copied, setCopied] = useState(false);
  const [lightPhase, setLightPhase] = useState(false);
  const [roomLocked, setRoomLocked] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [pulseKey, setPulseKey] = useState(0);

  // Unified 60fps Spatial Parallax + Zero-Gravity Drift + Scroll Dispersion Engine
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    let enterStart = readyRef.current ? performance.now() : null;
    let raf = 0;
    const t0 = performance.now();

    const onPointerMove = (e) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const updateScroll = () => {
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      const p = scrolled / total;
      scrollRef.current = p;

      const partP = Math.min(1, p / 0.42);
      const shiftX = partP * 5.8;
      const entryFade = Math.max(0, 1 - partP * 1.28);

      if (leftLineRef.current) {
        leftLineRef.current.style.transform = `translate3d(${(-shiftX).toFixed(2)}vw, 0, 0)`;
        leftLineRef.current.style.opacity = entryFade.toFixed(3);
      }
      if (rightLineRef.current) {
        rightLineRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}vw, 0, 0)`;
        rightLineRef.current.style.opacity = entryFade.toFixed(3);
      }
      if (entryMetaRef.current) {
        entryMetaRef.current.style.transform = `translate3d(0, ${(partP * 26).toFixed(1)}px, 0)`;
        entryMetaRef.current.style.opacity = Math.max(0, 1 - partP * 1.45).toFixed(3);
        entryMetaRef.current.style.pointerEvents = entryFade > 0.25 ? 'auto' : 'none';
      }
      if (stageFieldRef.current) {
        stageFieldRef.current.style.pointerEvents = entryFade > 0.2 ? 'auto' : 'none';
      }

      const midIn = Math.min(1, Math.max(0, (p - 0.26) / 0.26));
      const midOut = Math.min(1, Math.max(0, (p - 0.8) / 0.2));
      const midOp = midIn * (1 - midOut * 0.25);
      const midScale = 0.9 + midIn * 0.1 - midOut * 0.03;
      const midBlur = (1 - midIn) * 8;

      if (midRevealRef.current) {
        midRevealRef.current.style.opacity = midOp.toFixed(3);
        midRevealRef.current.style.transform = `scale(${midScale.toFixed(4)}) translate3d(0, ${(midOut * -20).toFixed(1)}px, 0)`;
        midRevealRef.current.style.filter = `blur(${midBlur.toFixed(2)}px)`;
        midRevealRef.current.style.pointerEvents = midOp > 0.4 ? 'auto' : 'none';
      }

      const isLight = p > 0.77;
      setLightPhase(isLight);
      const nextTone = isLight ? 'light' : 'dark';
      track.setAttribute('data-nav-tone', nextTone);
      const probeY = window.innerWidth < 640 ? window.innerHeight - 60 : 56;
      if (rect.bottom >= probeY && rect.top <= probeY) {
        onToneChange?.(nextTone);
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);

      if (readyRef.current && enterStart === null) {
        enterStart = now;
      }

      let enterEased = 0;
      if (reduced) {
        enterEased = 1;
      } else if (enterStart !== null) {
        const raw = Math.min(1, (now - enterStart) / 920);
        enterEased = 1 - Math.pow(1 - raw, 3);
      }

      mx += (tx - mx) * 0.065;
      my += (ty - my) * 0.065;

      const t = (now - t0) * 0.001;
      const p = scrollRef.current;
      const scatter = Math.min(1, p / 0.44);
      const scatterEase = scatter * scatter;

      if (stageFieldRef.current && !reduced) {
        stageFieldRef.current.style.transform = `perspective(1200px) rotateY(${(mx * 5).toFixed(2)}deg) rotateX(${(-my * 4).toFixed(2)}deg)`;
      }

      FLOAT_SPECS.forEach((spec, idx) => {
        const el = shardsRef.current[idx];
        if (!el) return;

        const bobX = reduced ? 0 : Math.cos(t * spec.speed * 0.8 + spec.phase) * spec.ampX;
        const bobY = reduced ? 0 : Math.sin(t * spec.speed + spec.phase) * spec.ampY;
        const parX = reduced ? 0 : mx * spec.depth;
        const parY = reduced ? 0 : my * (spec.depth * 0.75);

        const enterPull = 1 - enterEased;
        const x = bobX + parX + spec.expX * scatterEase + spec.expX * 0.35 * enterPull;
        const y = bobY + parY + spec.expY * scatterEase + spec.expY * 0.35 * enterPull;
        const rot = spec.tilt + spec.expRot * scatterEase;
        const scale = (0.86 + 0.14 * enterEased) * (1 + scatterEase * 0.15);
        const op = enterEased * Math.max(0, 1 - scatter * 1.32);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
      });
    };

    updateScroll();
    raf = requestAnimationFrame(tick);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [onToneChange]);

  const handleCopy = () => {
    navigator.clipboard?.writeText('f!help').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="top"
      ref={trackRef}
      data-nav-tone={lightPhase ? 'light' : 'dark'}
      className="relative h-[230vh] bg-[#060608]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden">
        {/* WebGL Liquid Obsidian & Crimson Specular Background */}
        <div
          className={`pointer-events-none absolute inset-0 transition-transform duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            ready ? 'scale-100' : 'scale-[1.06]'
          }`}
        >
          <HeroLiquidShader scrollRef={scrollRef} />
        </div>

        {/* Fine matte film grain */}
        <div
          aria-hidden="true"
          className="bg-matte-grain pointer-events-none absolute inset-0 z-[1] opacity-[0.04]"
        />

        {/* Desktop Corner Telemetry */}
        <div
          className={`relative z-20 hidden lg:flex items-center justify-between px-10 pt-7 text-[12px] font-medium transition-colors duration-500 pointer-events-none ${
            lightPhase ? 'text-zinc-700' : 'text-zinc-400'
          }`}
        >
          <span className="font-mono-tech tracking-[0.06em]">fadebot.me</span>
          <span className="inline-flex items-center gap-2 font-mono-tech tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span>{servers} active servers</span>
            {latencyMs !== null && (
              <>
                <span className="text-zinc-600">·</span>
                <span>{latencyMs}ms ping</span>
              </>
            )}
          </span>
        </div>

        {/* STAGE 1: Brutalist Editorial Left + Clear Optical & Porcelain Spatial Field Right */}
        <div className="relative z-10 mx-auto flex w-full max-w-[84rem] flex-1 flex-col justify-center px-5 pt-8 sm:px-10 lg:pt-0">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            {/* Left Statement */}
            <motion.div
              initial={false}
              animate={{
                opacity: ready ? 1 : 0,
                y: ready ? 0 : 24,
              }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="text-left"
            >
              <h1 className="font-display text-[clamp(2.5rem,5vw,4.95rem)] uppercase leading-[0.9] tracking-[-0.05em] text-white select-none">
                <span ref={leftLineRef} className="block sm:whitespace-nowrap will-change-transform">
                  Quiet Power.
                </span>
                <span
                  ref={rightLineRef}
                  className="mt-1.5 block sm:whitespace-nowrap bg-gradient-to-r from-white via-zinc-200 to-[#fda4af] bg-clip-text text-transparent will-change-transform"
                >
                  Built to Lead.
                </span>
              </h1>

              <div ref={entryMetaRef} className="mt-6 sm:mt-8 will-change-transform">
                <p className="max-w-[32rem] text-[15px] leading-[1.6] text-zinc-300/85 sm:text-[16px]">
                  Zero-latency antinuke defense, dynamic VoiceMaster rooms, lossless audio,
                  and vector server memory — unified inside one fast Discord bot.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-5 sm:gap-6">
                  <a
                    href={INVITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-7 text-[14px] font-semibold text-zinc-950 shadow-[0_12px_40px_rgba(255,255,255,0.16)] transition-transform duration-300 hover:scale-[1.03]"
                  >
                    <span>Invite Fade</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>

                  <a
                    href="commands"
                    className="group relative inline-flex items-baseline gap-1.5 py-1 text-[14px] font-medium text-zinc-200 transition-colors hover:text-white"
                  >
                    <span>Explore commands</span>
                    <span className="font-mono-tech text-[10.5px] text-[#fda4af] tabular-nums">
                      {commands}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1px] origin-left scale-x-100 bg-white/25 transition-all duration-300 group-hover:bg-white"
                    />
                  </a>

                  <span aria-hidden="true" className="hidden sm:inline-block h-4 w-[1px] bg-white/15" />

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="group inline-flex items-center gap-2 py-1 font-mono-tech text-[12.5px] text-zinc-400 transition-colors hover:text-white cursor-pointer"
                  >
                    <span className="text-[#fb7185]">$</span>
                    <span>f!help</span>
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-zinc-200" />
                    )}
                  </button>
                </div>

                {/* Minimal inline spec line on Mobile (< lg) */}
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-400 lg:hidden">
                  <span>11ms Antinuke</span>
                  <span className="text-white/20">/</span>
                  <span>384k VoiceMaster</span>
                  <span className="text-white/20">/</span>
                  <span>FLAC Audio</span>
                </div>
              </div>
            </motion.div>

            {/* Right: Sheer Clear Optical Glass + Matte White Hardware Contrast + Unboxed Typography */}
            <div
              ref={stageFieldRef}
              className="relative hidden lg:block h-[450px] w-full max-w-[540px] ml-auto select-none will-change-transform"
            >
              {/* 6..8 Sheer Clear Glass Bokeh Lenses & Catchlight Orbs */}
              <div
                ref={(el) => {
                  shardsRef.current[6] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute left-[16%] top-[22%] h-28 w-28 rounded-full border border-white/[0.14] bg-white/[0.015] backdrop-blur-[4px] will-change-transform"
              />
              <div
                ref={(el) => {
                  shardsRef.current[7] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute right-[12%] bottom-[24%] h-24 w-24 rounded-full bg-[#a31c29]/30 blur-[22px] will-change-transform"
              />
              <div
                ref={(el) => {
                  shardsRef.current[8] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute right-[24%] top-[14%] h-14 w-14 rounded-full border border-white/[0.18] bg-gradient-to-br from-white/[0.08] to-transparent backdrop-blur-sm will-change-transform"
              />

              {/* 0. Centerpiece: Sheer Refractive Optical Disc (Zero dark opaque card fill!) */}
              <div
                ref={(el) => {
                  shardsRef.current[0] = el;
                }}
                className="absolute left-1/2 top-1/2 -ml-[104px] -mt-[104px] z-20 will-change-transform"
              >
                <div
                  onClick={() => setPulseKey((k) => k + 1)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setPulseKey((k) => k + 1)}
                  aria-label="Trigger Fade signal pulse"
                  className="group relative flex h-[208px] w-[208px] items-center justify-center rounded-full border border-white/[0.22] bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent shadow-[0_32px_90px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.32)] backdrop-blur-xl transition-transform duration-500 hover:scale-[1.05] cursor-pointer"
                >
                  {pulseKey > 0 && (
                    <span
                      key={pulseKey}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-white/60"
                      style={{ animation: 'shock-ring 0.8s cubic-bezier(0.22,1,0.36,1) forwards' }}
                    />
                  )}

                  {/* Precision thin orbital reticle */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-3.5 rounded-full border border-white/[0.1]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-7 rounded-full border border-white/[0.08]"
                    style={{ animation: 'spin-orbit 26s linear infinite' }}
                  >
                    <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#fda4af] shadow-[0_0_10px_#fb7185]" />
                  </span>

                  <img
                    src="logo-dark.png"
                    alt="Fade Core"
                    className="relative z-10 h-16 w-16 object-contain drop-shadow-[0_0_28px_rgba(163,28,41,0.55)] transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>

              {/* 1. Top-Left: Unboxed Editorial Display Telemetry (Pure Air, Zero Box!) */}
              <div
                ref={(el) => {
                  shardsRef.current[1] = el;
                }}
                className="pointer-events-none absolute left-[2%] top-[7%] z-30 will-change-transform"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-[54px] leading-none tracking-[-0.06em] text-white tabular-nums drop-shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
                    11ms
                  </span>
                  <div className="border-l border-white/25 pl-2.5 text-left">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#fda4af]">
                      Antinuke
                    </div>
                    <div className="font-mono-tech text-[10.5px] text-zinc-400">
                      Audit Intercept
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Top-Right: Crisp Alabaster Matte Hardware Capsule (High Light Contrast!) */}
              <div
                ref={(el) => {
                  shardsRef.current[2] = el;
                }}
                className="absolute right-[1%] top-[10%] z-30 will-change-transform"
              >
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="flex items-center gap-3.5 rounded-full bg-[#f4f4f6] py-2 pl-4 pr-2 text-zinc-950 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:scale-[1.05] cursor-pointer"
                >
                  <div className="text-left">
                    <div className="text-[12px] font-semibold tracking-[-0.02em] leading-tight">
                      Studio FLAC
                    </div>
                    <div className="font-mono-tech text-[10px] text-zinc-500">
                      {playing ? '320kbps · 8D' : 'Paused'}
                    </div>
                  </div>

                  {/* Clean hairline audio curve SVG */}
                  <svg viewBox="0 0 36 16" className="h-4 w-9 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d={
                        playing
                          ? 'M1 8 Q6 1 11 8 T21 8 T31 8 T35 8'
                          : 'M1 8 L35 8'
                      }
                      stroke="#a31c29"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>

                  <span className="grid h-8 w-8 place-items-center rounded-full bg-zinc-950 text-white">
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                  </span>
                </button>
              </div>

              {/* 3. Bottom-Left: Sheer Translucent Glass Voice Capsule */}
              <div
                ref={(el) => {
                  shardsRef.current[3] = el;
                }}
                className="absolute left-[4%] bottom-[10%] z-30 will-change-transform"
              >
                <button
                  type="button"
                  onClick={() => setRoomLocked((l) => !l)}
                  className="flex items-center gap-3 rounded-full border border-white/[0.2] bg-white/[0.045] py-2 pl-4 pr-2.5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl transition-transform duration-300 hover:scale-[1.05] cursor-pointer"
                >
                  <span className="text-[12px] font-medium tracking-[-0.01em]">
                    VoiceMaster
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-zinc-400">384k</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-[10px] transition-colors ${
                      roomLocked
                        ? 'bg-white text-zinc-950 font-semibold'
                        : 'bg-white/10 text-zinc-200'
                    }`}
                  >
                    {roomLocked ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
                    {roomLocked ? 'Locked' : 'Open'}
                  </span>
                </button>
              </div>

              {/* 4. Bottom-Right: Minimalist Translucent Glass Vector Chip */}
              <div
                ref={(el) => {
                  shardsRef.current[4] = el;
                }}
                className="pointer-events-none absolute right-[2%] bottom-[12%] z-30 will-change-transform"
              >
                <div className="rounded-2xl border border-white/[0.18] bg-gradient-to-b from-white/[0.08] to-white/[0.02] px-5 py-3.5 text-left shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    pgvector memory
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-display text-[26px] leading-none tracking-[-0.04em] text-white">
                      1536d
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#fda4af]">/askai</span>
                  </div>
                </div>
              </div>

              {/* 5. Mid-Left: Unboxed Precision Spec Line */}
              <div
                ref={(el) => {
                  shardsRef.current[5] = el;
                }}
                className="pointer-events-none absolute left-0 top-[48%] z-10 will-change-transform"
              >
                <div className="border-l border-[#fb7185]/60 pl-3 text-left font-mono-tech text-[10.5px] uppercase tracking-[0.15em] text-zinc-300/80">
                  <div className="tabular-nums">{commands} Commands</div>
                  <div className="text-zinc-500 tabular-nums">{modules} Modules</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 2: Scroll-Scrubbed Center Statement Emerging After Floating Shards Disperse */}
        <div
          ref={midRevealRef}
          className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-[66rem] flex-col items-center justify-center px-6 text-center opacity-0 will-change-transform"
        >
          <p
            className={`font-mono-tech text-[11.5px] uppercase tracking-[0.2em] transition-colors duration-300 ${
              lightPhase ? 'text-[#a31c29]' : 'text-[#fda4af]'
            }`}
          >
            All-In-One Runtime
          </p>

          <h2
            className={`font-display mt-4 max-w-[16ch] text-[clamp(2.3rem,5.4vw,4.9rem)] leading-[0.94] tracking-[-0.045em] transition-colors duration-300 ${
              lightPhase ? 'text-zinc-950' : 'text-white'
            }`}
          >
            Five separate bots, replaced by one.
          </h2>

          <div
            className={`mt-10 grid w-full max-w-[44rem] grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-y-0 sm:divide-x transition-colors duration-300 ${
              lightPhase ? 'sm:divide-zinc-900/15' : 'sm:divide-white/15'
            }`}
          >
            {stage2Specs.map((item) => (
              <div key={item.label} className="px-4 text-center">
                <div
                  className={`font-display text-[clamp(1.65rem,2.6vw,2.35rem)] leading-none tracking-[-0.04em] tabular-nums transition-colors duration-300 ${
                    lightPhase ? 'text-zinc-950' : 'text-white'
                  }`}
                >
                  {item.val}
                </div>
                <div
                  className={`mt-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                    lightPhase ? 'text-zinc-500' : 'text-zinc-400'
                  }`}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Bottom Scroll Cue */}
        <div
          className={`relative z-20 flex items-center justify-between px-5 pb-20 sm:px-10 sm:pb-7 text-[12px] font-medium transition-colors duration-500 pointer-events-none ${
            lightPhase ? 'text-zinc-600' : 'text-zinc-400'
          }`}
        >
          <span>Scroll</span>
          <span className="inline-flex items-center gap-1.5 font-mono-tech">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            <span>01 / 06</span>
          </span>
        </div>
      </div>
    </section>
  );
}
