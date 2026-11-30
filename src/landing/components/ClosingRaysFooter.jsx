import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { INVITE_URL, SUPPORT_URL } from './Navbar';

export default function ClosingRaysFooter({ servers = 104, commands = 370, latencyMs = null }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const wordmarkRef = useRef(null);
  const pointerRef = useRef({ x: 0.55, y: 0.35, active: false });

  const [copied, setCopied] = useState(false);
  const [inView, setInView] = useState(false);

  // Slanted 18deg Volumetric Crimson Cathedral Light Blades (matching Fade emblem angle)
  useEffect(() => {
    const canvas = canvasRef.current;
    const sec = sectionRef.current;
    if (!canvas || !sec) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let smoothX = 0.55;
    let smoothY = 0.35;

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const rect = sec.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Slanted soft-edged light shafts aligned cleanly to Fade's ~18deg geometry
    const blades = [
      { cx: 0.22, cy: 0.10, rx: 0.18, ry: 0.92, rot: 0.31, speed: 0.18, col: '163, 28, 41', alpha: 0.24 },
      { cx: 0.46, cy: 0.04, rx: 0.24, ry: 0.96, rot: 0.31, speed: 0.14, col: '225, 29, 72', alpha: 0.15 },
      { cx: 0.62, cy: 0.14, rx: 0.16, ry: 0.85, rot: 0.31, speed: 0.21, col: '255, 255, 255', alpha: 0.065 },
      { cx: 0.82, cy: 0.20, rx: 0.22, ry: 0.88, rot: 0.31, speed: 0.16, col: '136, 19, 55', alpha: 0.22 },
    ];

    const start = performance.now();

    const drawSoftBlade = (x, y, rx, ry, rot, col, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(rx, ry);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, `rgba(${col}, ${alpha})`);
      grad.addColorStop(0.45, `rgba(${col}, ${(alpha * 0.4).toFixed(4)})`);
      grad.addColorStop(0.82, `rgba(${col}, ${(alpha * 0.08).toFixed(4)})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (now) => {
      if (!visible) return;
      raf = requestAnimationFrame(render);

      const t = reduced ? 0 : (now - start) * 0.001;
      smoothX += (pointerRef.current.x - smoothX) * 0.055;
      smoothY += (pointerRef.current.y - smoothY) * 0.055;

      ctx.clearRect(0, 0, width, height);

      const px = (smoothX - 0.5) * 90;
      const py = (smoothY - 0.35) * 40;

      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < blades.length; i += 1) {
        const b = blades[i];
        const driftX = Math.sin(t * b.speed + i * 1.6) * width * 0.035;
        const driftY = Math.cos(t * b.speed * 0.8 + i) * height * 0.025;
        drawSoftBlade(
          width * b.cx + driftX + px * (0.35 + i * 0.14),
          height * b.cy + driftY + py * 0.25,
          width * b.rx,
          height * b.ry,
          b.rot + Math.sin(t * 0.12 + i) * 0.025,
          b.col,
          b.alpha
        );
      }

      if (pointerRef.current.active) {
        drawSoftBlade(
          smoothX * width,
          smoothY * height,
          Math.max(240, width * 0.22),
          Math.max(240, width * 0.22),
          0,
          '251, 113, 133',
          0.075
        );
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries[0]?.isIntersecting ?? false;
        visible = hit;
        if (hit) setInView(true);
        if (hit && !raf) raf = requestAnimationFrame(render);
        if (!hit && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.04 }
    );

    resize();
    io.observe(sec);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handlePointerMove = (e) => {
    const sec = sectionRef.current;
    if (sec) {
      const r = sec.getBoundingClientRect();
      pointerRef.current = {
        x: (e.clientX - r.left) / Math.max(1, r.width),
        y: (e.clientY - r.top) / Math.max(1, r.height),
        active: true,
      };
    }

    const wm = wordmarkRef.current;
    if (wm) {
      const wr = wm.getBoundingClientRect();
      wm.style.setProperty('--wx', `${(e.clientX - wr.left).toFixed(1)}px`);
      wm.style.setProperty('--wy', `${(e.clientY - wr.top).toFixed(1)}px`);
    }
  };

  const handleCopyCmd = () => {
    navigator.clipboard?.writeText('/setup').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer
      ref={sectionRef}
      data-nav-tone="dark"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className={`relative flex flex-col justify-between overflow-hidden bg-[#050507] pt-10 pb-24 text-white sm:pt-14 sm:pb-8 ${
        inView ? 'in-view' : ''
      }`}
    >
      {/* Top Edge Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050507] to-transparent z-[2]"
      />

      {/* Slanted Volumetric Crimson Aurora Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top Colontitle */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-10 text-[11.5px] font-medium text-zinc-500">
        <span className="font-mono-tech uppercase tracking-[0.14em]">05 / Deploy</span>
        <span className="font-mono-tech text-zinc-400 tabular-nums">
          {servers} communities · {commands} commands
          {latencyMs !== null ? ` · ${latencyMs}ms ping` : ' · zero paywall'}
        </span>
      </div>

      {/* Main Asymmetric Editorial Architecture (Grail Waitlist + Directory Spirit) */}
      <div className="relative z-10 mx-auto mt-16 w-full max-w-[82rem] px-5 sm:mt-24 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          {/* Left: Bold Monumental Statement */}
          <div>
            <h2 className="font-display text-[clamp(2.85rem,6.6vw,5.8rem)] leading-[0.91] tracking-[-0.05em] text-white">
              <span className="line-mask">
                <span className="line-rise">Deploy Fade</span>
              </span>
              <span className="line-mask">
                <span
                  className="line-rise bg-gradient-to-r from-white via-zinc-200 to-[#fda4af] bg-clip-text text-transparent"
                  style={{ transitionDelay: '95ms' }}
                >
                  to your server.
                </span>
              </span>
            </h2>

            <p className="mt-5 max-w-[32rem] text-[15px] leading-[1.65] text-zinc-400">
              Ten-second setup across deterministic antinuke defense, dynamic VoiceMaster rooms,
              320kbps studio audio, and semantic vector memory.
            </p>
          </div>

          {/* Right: Unified Interactive Launch Capsule (Grail Input-Portal Style) + Index Columns */}
          <div className="flex flex-col gap-10">
            <div>
              <div className="font-mono-tech mb-2.5 text-[10.5px] uppercase tracking-[0.16em] text-zinc-500">
                Instant Invite · Free Open Access
              </div>

              {/* Single Unified Tactile Launch Bar */}
              <div className="flex items-center justify-between gap-2 rounded-full border border-white/[0.14] bg-[#0b0a0e]/85 p-1.5 pl-4 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
                <button
                  type="button"
                  onClick={handleCopyCmd}
                  title="Copy setup command"
                  className="inline-flex min-w-0 items-center gap-2 font-mono-tech text-[12px] sm:text-[12.5px] text-zinc-300 transition-colors hover:text-white cursor-pointer"
                >
                  <span className="text-[#fb7185] shrink-0">$</span>
                  <span className="truncate">/setup</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  )}
                </button>

                <a
                  href={INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-5 py-2.5 sm:px-6 sm:py-3 text-[13px] sm:text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-950 transition-transform duration-300 hover:scale-[1.02]"
                >
                  <span>Add to Discord</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Structured Architectural Directory (Replaces Generic Footer Strip) */}
            <div className="grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6 text-[13px]">
              <div>
                <div className="font-mono-tech mb-3 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  Platform
                </div>
                <ul className="space-y-2 text-zinc-300">
                  <li>
                    <a href="commands" className="hover:text-[#fda4af] transition-colors">
                      Commands
                    </a>
                  </li>
                  {/*
                  <li>
                    <a href="pricing" className="hover:text-[#fda4af] transition-colors">
                      Open Access
                    </a>
                  </li>
                  */}
                  <li>
                    <a href="changelog" className="hover:text-[#fda4af] transition-colors">
                      Changelog
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-mono-tech mb-3 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  Resources
                </div>
                <ul className="space-y-2 text-zinc-300">
                  <li>
                    <a href="docs" className="hover:text-[#fda4af] transition-colors">
                      Docs
                    </a>
                  </li>
                  <li>
                    <a href="embed" className="hover:text-[#fda4af] transition-colors">
                      Embed Studio
                    </a>
                  </li>
                  <li>
                    <a href="faq" className="hover:text-[#fda4af] transition-colors">
                      FAQ
                    </a>
                  </li>
                  <li>
                    <a href="developers" className="hover:text-[#fda4af] transition-colors">
                      Developers
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <div className="font-mono-tech mb-3 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  Connect
                </div>
                <ul className="space-y-2 text-zinc-300">
                  <li>
                    <a
                      href={SUPPORT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#fda4af] transition-colors"
                    >
                      <span>Discord</span>
                      <ArrowUpRight className="h-3 w-3 opacity-55" />
                    </a>
                  </li>
                  <li>
                    <a href="team" className="hover:text-[#fda4af] transition-colors">
                      Team
                    </a>
                  </li>
                  <li>
                    <a href="legal" className="hover:text-[#fda4af] transition-colors">
                      Legal
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental Edge-to-Edge Cursor-Lit Fade Wordmark */}
      <div
        ref={wordmarkRef}
        className="relative z-10 mx-auto mt-16 w-full max-w-[90rem] px-4 select-none sm:mt-20 sm:px-8"
        style={{ '--wx': '50%', '--wy': '50%' }}
      >
        <div className="relative flex items-center justify-center overflow-hidden py-4">
          {/* Base Sculptural Hairline Ink Wordmark */}
          <div
            aria-hidden="true"
            className="flex items-center gap-[0.18em] font-display leading-[0.84] tracking-[-0.07em]"
            style={{
              fontSize: 'clamp(5.2rem, 22vw, 19.5rem)',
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

          {/* Cursor-Spotlight Luminous Crimson & Porcelain Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[0.18em] font-display leading-[0.84] tracking-[-0.07em]"
            style={{
              fontSize: 'clamp(5.2rem, 22vw, 19.5rem)',
              maskImage:
                'radial-gradient(360px circle at var(--wx) var(--wy), #000 0%, rgba(0,0,0,0.45) 42%, transparent 78%)',
              WebkitMaskImage:
                'radial-gradient(360px circle at var(--wx) var(--wy), #000 0%, rgba(0,0,0,0.45) 42%, transparent 78%)',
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

        {/* Bottom Architectural Colophon */}
        <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-white/[0.07] pt-5 font-mono-tech text-[11px] text-zinc-500 sm:flex-row">
          <span>FADEBOT.ME · ALL SYSTEMS OPERATIONAL</span>
          <span>© 2026 FADE</span>
        </div>
      </div>
    </footer>
  );
}
