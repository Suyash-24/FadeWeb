import React, { useEffect, useRef } from 'react';

/* ─── Chapter data ───────────────────────────────────────────────────── */
const CHAPTERS = [
  {
    num: '01',
    word: 'FIREWALL',
    metric: '11ms',
    metricLabel: 'INTERCEPT LATENCY',
    title: 'Antinuke Firewall',
    headline: 'Blocks raids before\nthey execute.',
    sub: 'Antinuke Guard',
    cmd: 'f!antinuke',
    desc: 'Detects unauthorized channel deletes, mass bans, role escalations, and webhook injections — then strips permissions and rolls back changes in under 11ms.',
    bg: 'antinuke',
    accent: '#a31c29',
  },
  {
    num: '02',
    word: 'TEMPVOICE',
    metric: '384k',
    metricLabel: 'OPUS BITRATE',
    title: 'VoiceMaster Hubs',
    headline: 'Private voice rooms,\non demand.',
    sub: 'VoiceMaster Hubs',
    cmd: '/tempvoice',
    desc: 'Members join a trigger channel and instantly get their own private lounge — with live caps, lock toggles, and crown transfer. Auto-cleaned when empty.',
    bg: 'voice',
    accent: '#a31c29',
  },
  {
    num: '03',
    word: 'LOSSLESS',
    metric: '320k',
    metricLabel: 'FLAC STREAM',
    title: 'Studio Audio DSP',
    headline: 'Studio-grade audio,\nno compromises.',
    sub: 'Studio Audio DSP',
    cmd: '/play',
    desc: 'Rust-backed continuous playback with Spotify remote sync, synchronized lyrics, 8D spatial filters, and bass sculpt — all at 320kbps FLAC quality.',
    bg: 'audio',
    accent: '#a31c29',
  },
  {
    num: '04',
    word: 'VECTOR',
    metric: '1536d',
    metricLabel: 'EMBEDDING DIM',
    title: 'Server Brain AI',
    headline: 'Your server memory,\nalways recalled.',
    sub: 'Server Brain AI',
    cmd: '/askai',
    desc: 'Embeds your server\'s channels, rules, and announcements into 1536-dim pgvector memory. Fade answers member questions with live cited sources — zero API key.',
    bg: 'brain',
    accent: '#a31c29',
  },
];

/* ─── Pure-abstract canvas backgrounds ───────────────────────────────── */
// Each is a function(ctx, W, H, t, chapterProgress)

function bgAntinuke(ctx, W, H, t, cp) {
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.62, cy = H * 0.44;
  // expanding shockwave rings — that's it, nothing else
  for (let i = 0; i < 7; i++) {
    const phase = (t * 0.38 + i * 0.22) % 2;
    const r = phase * Math.min(W, H) * 0.72;
    const a = (1 - phase / 2) * (0.18 - i * 0.012);
    if (a <= 0) continue;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(163,28,41,${a})`;
    ctx.lineWidth = 1 + (1 - phase) * 1.5;
    ctx.stroke();
  }
  // single hot core dot
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
  const cr = 5 + pulse * 3;
  const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr * 2.5);
  grd.addColorStop(0, `rgba(251,113,133,${0.9 + pulse * 0.1})`);
  grd.addColorStop(1, 'rgba(163,28,41,0)');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(cx, cy, cr * 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function bgVoice(ctx, W, H, t, cp) {
  ctx.clearRect(0, 0, W, H);
  // Three overlapping voice waveforms, full width, offset vertically
  const waves = [
    { amp: H * 0.09, freq: 0.011, speed: 0.9, y: H * 0.38, alpha: 0.14, lw: 1 },
    { amp: H * 0.17, freq: 0.008, speed: 0.6, y: H * 0.5, alpha: 0.22, lw: 1.5 },
    { amp: H * 0.06, freq: 0.016, speed: 1.4, y: H * 0.62, alpha: 0.1, lw: 0.8 },
  ];
  waves.forEach(({ amp, freq, speed, y, alpha, lw }) => {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) {
      const wy = y + Math.sin(x * freq + t * speed) * amp * (1 + 0.3 * Math.sin(x * 0.003 + t * 0.3));
      x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
    }
    ctx.strokeStyle = `rgba(163,28,41,${alpha})`;
    ctx.lineWidth = lw;
    ctx.stroke();
  });
  // bright highlight wave front
  ctx.beginPath();
  for (let x = 0; x <= W; x += 1) {
    const wy = H * 0.5 + Math.sin(x * 0.008 + t * 0.6) * H * 0.17 * (1 + 0.3 * Math.sin(x * 0.003 + t * 0.3));
    x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = 'rgba(251,113,133,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function bgAudio(ctx, W, H, t, cp) {
  ctx.clearRect(0, 0, W, H);
  // Full-height bars from bottom, sparse count, tall and thin
  const count = 80;
  const bw = (W / count) * 0.55;
  const gap = W / count;
  for (let i = 0; i < count; i++) {
    const freq = i / count;
    const h =
      Math.abs(Math.sin(freq * 9.1 + t * 1.8)) * 0.5 +
      Math.abs(Math.sin(freq * 17.3 - t * 1.1)) * 0.28 +
      Math.abs(Math.sin(freq * 4.2 + t * 2.9)) * 0.22;
    const barH = Math.max(H * 0.015, h * H * 0.72);
    const x = i * gap + gap / 2 - bw / 2;
    const y = H - barH;
    const grd = ctx.createLinearGradient(x, y, x, H);
    grd.addColorStop(0, 'rgba(253,164,175,0.55)');
    grd.addColorStop(0.4, 'rgba(163,28,41,0.4)');
    grd.addColorStop(1, 'rgba(163,28,41,0.0)');
    ctx.fillStyle = grd;
    ctx.fillRect(x, y, bw, barH);
  }
}

function bgBrain(ctx, W, H, t, cp) {
  ctx.clearRect(0, 0, W, H);
  // Phyllotaxis dot field — pure and minimal
  const N = 180;
  const golden = 137.508 * (Math.PI / 180);
  const scale = Math.min(W, H) * 0.44;
  const cx = W * 0.5, cy = H * 0.48;

  // Slow global rotation
  const rot = t * 0.04;

  for (let i = 0; i < N; i++) {
    const a = i * golden + rot;
    const r = Math.sqrt(i / N) * scale;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.72;
    // pulse based on distance from active query point
    const dist = Math.hypot(x - cx, y - (cy - H * 0.06));
    const wavePulse = Math.sin(dist * 0.018 - t * 2.2);
    const alpha = 0.06 + Math.max(0, wavePulse) * 0.22;
    const radius = 1.4 + Math.max(0, wavePulse) * 1.8;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(253,164,175,${alpha})`;
    ctx.fill();
  }

  // Sparse bright retrieved nodes
  const retrieved = [12, 28, 47, 61, 83, 109, 134];
  retrieved.forEach((i, li) => {
    const a = i * golden + rot;
    const r = Math.sqrt(i / N) * scale;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.72;
    const p = 0.5 + 0.5 * Math.sin(t * 1.9 + li * 0.7);
    ctx.beginPath();
    ctx.arc(x, y, 3.5 + p * 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(163,28,41,${0.7 + p * 0.3})`;
    ctx.fill();
    // line to center
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = `rgba(163,28,41,${0.06 + p * 0.08})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

const BG_FNS = [bgAntinuke, bgVoice, bgAudio, bgBrain];

/* ─── Component ──────────────────────────────────────────────────────── */
export default function TotemSection() {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const tRef = useRef(0);
  const lastRef = useRef(null);

  // DOM refs per chapter element
  const wordRef = useRef(null);
  const metricRef = useRef(null);
  const metricLabelRef = useRef(null);
  const numRef = useRef(null);
  const subRef = useRef(null);
  const titleRef = useRef(null);
  const headlineRef = useRef(null);
  const cmdRef = useRef(null);
  const descRef = useRef(null);
  const dotsRef = useRef([]);

  // For clip-wipe chapter transitions
  const prevIdxRef = useRef(0);
  const xfRef = useRef({ active: false, fromIdx: 0, toIdx: 0, prog: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (now) => {
      const dt = lastRef.current ? (now - lastRef.current) / 1000 : 0;
      lastRef.current = now;
      tRef.current += dt;

      const track = trackRef.current;
      if (!track) { rafRef.current = requestAnimationFrame(loop); return; }

      // ── Scroll math ──────────────────────────────────────────────
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.clamp
        ? Math.clamp(-rect.top, 0, total)
        : Math.min(total, Math.max(0, -rect.top));
      const p = scrolled / total;

      const rawIdx = Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length * 0.9999));
      const intraP = (p * CHAPTERS.length * 0.9999) - rawIdx; // 0..1 within chapter

      // ── Chapter transition detection ──────────────────────────────
      const xf = xfRef.current;
      if (rawIdx !== prevIdxRef.current) {
        xf.active = true;
        xf.fromIdx = prevIdxRef.current;
        xf.toIdx = rawIdx;
        xf.prog = 0;
        prevIdxRef.current = rawIdx;
      }
      if (xf.active) {
        xf.prog = Math.min(1, xf.prog + dt * 3.5);
        if (xf.prog >= 1) xf.active = false;
      }

      // ── Canvas draw (crossfade between bg scenes) ─────────────────
      const ctx = canvas.getContext('2d');
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      if (xf.active && xf.fromIdx !== xf.toIdx) {
        ctx.globalAlpha = 1;
        BG_FNS[xf.fromIdx](ctx, W, H, tRef.current, intraP);
        try {
          const off = new OffscreenCanvas(canvas.width, canvas.height);
          const oc = off.getContext('2d');
          oc.scale(dpr, dpr);
          BG_FNS[xf.toIdx](oc, W, H, tRef.current, intraP);
          // ease: smooth step
          const e = xf.prog * xf.prog * (3 - 2 * xf.prog);
          ctx.globalAlpha = e;
          ctx.drawImage(off, 0, 0);
          ctx.globalAlpha = 1;
        } catch {
          BG_FNS[xf.toIdx](ctx, W, H, tRef.current, intraP);
        }
      } else {
        BG_FNS[rawIdx](ctx, W, H, tRef.current, intraP);
      }

      // ── DOM updates ───────────────────────────────────────────────
      const ch = CHAPTERS[rawIdx];

      // Giant background word — drifts horizontally with intraP
      if (wordRef.current) {
        const drift = (intraP - 0.5) * 60;
        wordRef.current.textContent = ch.word;
        wordRef.current.style.transform = `translateX(${drift}px)`;
      }

      // Big metric — count-up flicker on chapter entry
      if (metricRef.current) {
        const eased = xf.active ? xf.prog * xf.prog * (3 - 2 * xf.prog) : 1;
        metricRef.current.textContent = ch.metric;
        metricRef.current.style.opacity = eased;
        metricRef.current.style.transform = `translateY(${(1 - eased) * 24}px)`;
      }
      if (metricLabelRef.current) metricLabelRef.current.textContent = ch.metricLabel;
      if (numRef.current) numRef.current.textContent = `0${rawIdx + 1}`;
      if (subRef.current) subRef.current.textContent = ch.sub;
      if (titleRef.current) {
        const eased = xf.active ? xf.prog * xf.prog * (3 - 2 * xf.prog) : 1;
        titleRef.current.textContent = ch.title;
        titleRef.current.style.opacity = eased;
        titleRef.current.style.transform = `translateY(${(1 - eased) * 14}px)`;
      }
      if (headlineRef.current) {
        const eased = xf.active ? xf.prog * xf.prog * (3 - 2 * xf.prog) : 1;
        headlineRef.current.innerHTML = ch.headline.replace('\n', '<br/>');
        headlineRef.current.style.opacity = eased;
        headlineRef.current.style.transform = `translateY(${(1 - eased) * 20}px)`;
      }
      if (cmdRef.current) cmdRef.current.textContent = ch.cmd;
      if (descRef.current) {
        const eased = xf.active ? xf.prog * xf.prog * (3 - 2 * xf.prog) : 1;
        descRef.current.textContent = ch.desc;
        descRef.current.style.opacity = eased * 0.75;
        descRef.current.style.transform = `translateY(${(1 - eased) * 12}px)`;
      }

      // Nav dots
      dotsRef.current.forEach((el, i) => {
        if (!el) return;
        const active = i === rawIdx;
        el.style.width = active ? '32px' : '8px';
        el.style.opacity = active ? '1' : '0.25';
        el.style.background = active ? '#a31c29' : '#fff';
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      ref={trackRef}
      data-nav-tone="dark"
      className="relative bg-[#07070a] text-white"
      style={{ height: '300vh' }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">

        {/* Full-bleed abstract canvas background */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: 0 }}
        />

        {/* Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex: 1,
            background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 25%, rgba(7,7,10,0.65) 100%)',
          }}
        />
        {/* Bottom fog */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[50%]"
          style={{
            zIndex: 1,
            background: 'linear-gradient(to top, #07070a 0%, rgba(7,7,10,0.85) 40%, transparent 100%)',
          }}
        />

        {/* ── Giant backdrop word ──────────────────────────────── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center -translate-y-[14%] sm:translate-y-0 select-none overflow-hidden px-3"
          style={{ zIndex: 2 }}
        >
          <span
            ref={wordRef}
            className="will-change-transform block text-center"
            style={{
              fontFamily: '"Plus Jakarta Sans", "Switzer", sans-serif',
              fontWeight: 900,
              fontSize: 'clamp(3.1rem, 15.5vw, 16.5rem)',
              letterSpacing: '-0.055em',
              lineHeight: 1,
              color: 'rgba(255,255,255,0.06)',
              WebkitTextStroke: '1.5px rgba(255,255,255,0.22)',
              textShadow: '0 0 48px rgba(225,29,72,0.16)',
              whiteSpace: 'nowrap',
              transition: 'transform 0.08s linear',
            }}
          >
            FIREWALL
          </span>
        </div>

        {/* ── Top-left chapter tag ─────────────────────────────── */}
        <div className="absolute top-6 sm:top-8 left-6 sm:left-10 z-20 flex items-center gap-3">
          <span className="font-mono-tech text-[11px] text-zinc-400 uppercase tracking-widest">
            02 / Core Architecture
          </span>
        </div>

        {/* ── Top-right live counter + module name ─────────────── */}
        <div className="absolute top-6 sm:top-8 right-6 sm:right-10 z-20 flex items-center gap-3">
          <span ref={numRef} className="font-mono-tech text-[11px] text-zinc-400">01</span>
          <span className="w-px h-3 bg-zinc-700" />
          <span ref={subRef} className="font-mono-tech text-[11px] text-zinc-300">Antinuke Guard</span>
        </div>

        {/* ── LEFT FOREGROUND: Title + Headline + Desc ─────────── */}
        <div
          className="absolute left-6 sm:left-10 z-20"
          style={{ bottom: 'clamp(5rem, 10vh, 7rem)', maxWidth: 'min(48ch, 52vw)' }}
        >
          {/* Module label pill */}
          <div className="flex items-center gap-3 mb-4">
            <span
              ref={titleRef}
              className="font-mono-tech text-[11px] text-[#fda4af] uppercase tracking-[0.14em] will-change-transform"
              style={{ transition: 'opacity 0.3s ease, transform 0.3s ease' }}
            >
              Antinuke Firewall
            </span>
            <span className="w-4 h-px bg-white/15" />
            <span
              ref={cmdRef}
              className="font-mono-tech text-[10px] px-2 py-0.5 border border-white/20 rounded text-zinc-300"
            >
              f!antinuke
            </span>
          </div>

          {/* Punchy headline — the main readable statement */}
          <h3
            ref={headlineRef}
            className="will-change-transform"
            style={{
              fontFamily: '"Plus Jakarta Sans", "Switzer", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.7rem, 3.4vw, 2.9rem)',
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
              color: '#fff',
              marginBottom: '0.75rem',
              transition: 'opacity 0.3s ease, transform 0.3s ease',
            }}
          >
            Blocks raids before<br />they execute.
          </h3>

          {/* Supporting desc */}
          <p
            ref={descRef}
            className="text-zinc-400 leading-[1.65] will-change-transform"
            style={{
              fontSize: 'clamp(0.84rem, 1.25vw, 0.97rem)',
              maxWidth: '44ch',
              transition: 'opacity 0.3s ease, transform 0.3s ease',
            }}
          >
            Detects unauthorized channel deletes, mass bans, role escalations, and webhook injections — then strips permissions and rolls back changes in under 11ms.
          </p>
        </div>

        {/* ── RIGHT: Dominant metric ───────────────────────────── */}
        <div
          className="absolute right-6 sm:right-10 z-20 text-right"
          style={{ bottom: 'clamp(5rem, 10vh, 7rem)' }}
        >
          <div
            ref={metricRef}
            className="will-change-transform"
            style={{
              fontFamily: '"Plus Jakarta Sans", "Switzer", sans-serif',
              fontWeight: 900,
              fontSize: 'clamp(2.85rem, 10vw, 9rem)',
              letterSpacing: '-0.06em',
              lineHeight: 1,
              color: '#fff',
              transition: 'opacity 0.25s ease, transform 0.25s ease',
            }}
          >
            11ms
          </div>
          <div
            ref={metricLabelRef}
            className="font-mono-tech text-[10px] text-zinc-400 tracking-[0.18em] uppercase mt-2"
          >
            INTERCEPT LATENCY
          </div>
        </div>

        {/* ── Bottom center — chapter nav dots ────────────────── */}
        <div
          className="absolute bottom-7 sm:bottom-8 left-1/2 z-20 flex items-center gap-2"
          style={{ transform: 'translateX(-50%)' }}
        >
          {CHAPTERS.map((ch, i) => (
            <span
              key={ch.num}
              ref={(el) => { dotsRef.current[i] = el; }}
              className="block h-[2px] rounded-full"
              style={{
                width: i === 0 ? '32px' : '8px',
                opacity: i === 0 ? 1 : 0.25,
                background: i === 0 ? '#a31c29' : '#fff',
                transition: 'width 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease, background 0.3s ease',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
