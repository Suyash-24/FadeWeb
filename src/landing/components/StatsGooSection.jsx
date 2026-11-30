import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { INVITE_URL } from './Navbar';

/* Pricing temporarily commented out while Fade is free for all communities
const PLANS = [
  {
    name: 'Free',
    price: '$0',
    tag: 'CORE SUITE',
    desc: 'Everything a modern Discord server needs out of the box.',
    perks: ['Moderation & AutoMod', 'Anti-Raid & Logging', 'Welcome cards & Tickets'],
    href: INVITE_URL,
  },
  {
    name: 'No Prefix',
    price: '$0.50',
    tag: 'GLOBAL PERK',
    desc: 'Trigger commands instantly anywhere without typing prefixes.',
    perks: ['Global prefixless mode', 'Exclusive donor profile badge', 'Cross-server recognition'],
    href: 'pricing#noprefix',
  },
  {
    name: 'Plus',
    price: '$2.99',
    tag: 'MOST POPULAR',
    popular: true,
    desc: 'High-trust server protection and 320kbps studio playback.',
    perks: ['Antinuke & Trapwire honeypot', 'Lossless music + Spotify sync', 'Custom bot avatar & bio'],
    href: 'pricing#plus',
  },
  {
    name: 'Pro',
    price: '$5.99',
    tag: 'FULL STACK',
    desc: 'Autonomous semantic AI memory and canvas analytics.',
    perks: ['Server Brain pgvector AI', 'Flux /imagine generation', 'Live ServerStats canvas'],
    href: 'pricing#pro',
  },
];
*/

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real-time 3D Raymarched Molten Crimson Sculpture (WebGL1 compatible, zero white glare spots)
const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uEntry;
  uniform float uExit;
  uniform float uMode;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float mapScene(vec3 p) {
    float t = uTime;

    // Smooth camera/sculpture orbital rotation driven by cursor & hovered telemetry mode
    p.xz *= rot2(t * 0.28 + (uMouse.x - 0.5) * 1.45 + uMode * 0.85);
    p.xy *= rot2(t * 0.14 + (uMouse.y - 0.5) * 0.90);

    float entryScatter = (1.0 - uEntry) * 1.55;
    float exitScatter = uExit * 2.15;
    float scatter = entryScatter + exitScatter;

    // Morph smoothly between dynamic undulating core and twisted sculptural ring
    float morph = 0.45 + 0.40 * sin(t * 0.42 + uMode * 1.35);
    vec3 tp = p;
    tp.yz *= rot2(t * 0.36 + uMode * 0.5);
    vec2 q = vec2(length(tp.xz) - 0.66, tp.y);
    float dTorus = length(q) - 0.24;
    float dSphere = length(p) - 0.58;
    float dCore = mix(dSphere, dTorus, morph);

    // Fluid continuous 3D surface waves
    float wave = sin(p.x * 3.6 + t * 1.5) * sin(p.y * 3.4 - t * 1.2) * sin(p.z * 3.6 + t * 1.0);
    dCore += wave * (0.055 + 0.025 * uHover);

    // Core compresses during entry coalesce and exit dispersal
    dCore += (1.0 - uEntry) * 0.55 + uExit * 0.65;

    float d = dCore;

    // 6 orbiting 3D crimson mercury droplets with smooth surface-tension bridges
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float ang = t * (0.52 + fi * 0.085) + fi * 1.0472 + uMode * 0.72;
      float orbitR = 0.82 + 0.22 * sin(t * 0.68 + fi) + scatter * (0.78 + fi * 0.11);
      vec3 orbPos = vec3(
        cos(ang) * orbitR,
        sin(ang * 0.85 + fi * 1.6) * (0.50 + scatter * 0.42),
        sin(ang) * orbitR
      );
      // Subtle gravitational lean toward pointer
      orbPos.xy += (uMouse - 0.5) * 0.38 * uHover * (1.0 - fi * 0.08);

      float orbRad = (0.24 - fi * 0.015) * mix(0.65, 1.0, uEntry) * (1.0 - uExit * 0.42);
      d = smin(d, length(p - orbPos) - orbRad, 0.35);
    }

    return d;
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0025, -0.0025);
    return normalize(
      e.xyy * mapScene(p + e.xyy) +
      e.yyx * mapScene(p + e.yyx) +
      e.yxy * mapScene(p + e.yxy) +
      e.xxx * mapScene(p + e.xxx)
    );
  }

  void main() {
    float aspect = uRes.x / max(1.0, uRes.y);
    vec2 uv = (vUv - 0.5) * vec2(aspect, 1.0);

    // Frame sculpture asymmetrically toward right-center so left editorial title stays razor clear
    vec2 framedUv = uv - vec2(aspect > 1.1 ? 0.24 : 0.0, 0.05);

    // Slight zoom-in on entry and pull-back on exit
    float camZ = 2.88 + (1.0 - uEntry) * 0.85 + uExit * 1.05;
    vec3 ro = vec3(0.0, 0.0, camZ);
    vec3 rd = normalize(vec3(framedUv, -1.65));

    float t = 0.0;
    float bestT = 0.0;
    float minDist = 99.0;
    int steps = 0;

    for (int i = 0; i < 42; i++) {
      steps = i;
      vec3 pos = ro + rd * t;
      float d = mapScene(pos);
      if (d < minDist) {
        minDist = d;
        bestT = t;
      }
      if (d < 0.002) {
        bestT = t;
        break;
      }
      if (t > 5.4) break;
      t += d * 0.86;
    }

    float reveal = clamp(uEntry * (1.0 - uExit * 0.92), 0.0, 1.0);

    // Sub-pixel antialiased silhouette edge + pure crimson aura (zero white specks)
    float edgeMask = smoothstep(0.022, 0.002, minDist);
    float aura = exp(-max(0.0, minDist) * 3.4) * 0.36;
    vec3 auraCol = vec3(0.58, 0.07, 0.12) * aura;

    vec3 surf = auraCol;
    if (edgeMask > 0.001) {
      vec3 pos = ro + rd * bestT;
      vec3 n = calcNormal(pos);
      vec3 v = -rd;

      vec3 l1 = normalize(vec3(-0.45 + (uMouse.x - 0.5) * 0.6, 0.78, 0.65));
      vec3 l2 = normalize(vec3(0.75, -0.45, 0.55));

      float diff1 = max(dot(n, l1), 0.0);
      float diff2 = max(dot(n, l2), 0.0);
      float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.4);
      float ao = clamp(1.0 - float(steps) / 44.0, 0.25, 1.0);

      vec3 h1 = normalize(l1 + v);
      vec3 h2 = normalize(l2 + v);
      float spec1 = pow(max(dot(n, h1), 0.0), 14.0);
      float spec2 = pow(max(dot(n, h2), 0.0), 10.0);

      vec3 obsidianWine = vec3(0.055, 0.008, 0.014);
      vec3 fadeCrimson = vec3(0.74, 0.10, 0.17);
      vec3 rubyGlow = vec3(0.96, 0.24, 0.34);
      vec3 coralSheen = vec3(0.98, 0.50, 0.56);

      surf = mix(obsidianWine, fadeCrimson, diff1 * 0.86 + 0.12);
      surf += fadeCrimson * diff2 * 0.36;
      surf *= ao;
      surf += rubyGlow * fresnel * 0.72;
      surf += coralSheen * (spec1 * 0.36 + spec2 * 0.22);
      surf += rubyGlow * pow(diff1, 3.0) * 0.22;
    }

    float finalAlpha = clamp(mix(aura, 1.0, edgeMask) * reveal, 0.0, 1.0);
    vec3 finalCol = mix(auraCol, surf, edgeMask) * reveal;

    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function AnimatedCount({ target, suffix = '', active }) {
  const [val, setVal] = useState(target);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!active) {
      setVal(target);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || animatedRef.current) {
      setVal(target);
      return;
    }

    animatedRef.current = true;
    const start = performance.now();
    const duration = 900;
    const from = Math.max(0, Math.floor(target * 0.25));
    let raf = 0;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(from + (target - from) * eased));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target]);

  return (
    <>
      {val}
      {suffix}
    </>
  );
}

export default function StatsGooSection({
  servers = 104,
  commands = 370,
  modules = 20,
  latencyMs = null,
}) {
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const topBarRef = useRef(null);
  const heroColRef = useRef(null);
  const kpiRailRef = useRef(null);

  const [inView, setInView] = useState(false);
  const [activeMetric, setActiveMetric] = useState(0);

  const modeRef = useRef(0);
  const scrollStateRef = useRef({ entryP: 0, exitP: 0 });

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!track || !sticky) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let gl = null;
    let glProg = null;
    let glBuf = null;
    let glVs = null;
    let glFs = null;
    let glLoc = {};
    let ctx2d = null;

    if (canvas) {
      try {
        gl = canvas.getContext('webgl', {
          alpha: true,
          antialias: true,
          premultipliedAlpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        gl = null;
      }

      if (gl) {
        glVs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
        glFs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
        if (glVs && glFs) {
          glProg = gl.createProgram();
          gl.attachShader(glProg, glVs);
          gl.attachShader(glProg, glFs);
          gl.linkProgram(glProg);
          if (gl.getProgramParameter(glProg, gl.LINK_STATUS)) {
            glBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, glBuf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );
            const aPos = gl.getAttribLocation(glProg, 'aPos');
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
            glLoc = {
              res: gl.getUniformLocation(glProg, 'uRes'),
              time: gl.getUniformLocation(glProg, 'uTime'),
              mouse: gl.getUniformLocation(glProg, 'uMouse'),
              hover: gl.getUniformLocation(glProg, 'uHover'),
              entry: gl.getUniformLocation(glProg, 'uEntry'),
              exit: gl.getUniformLocation(glProg, 'uExit'),
              mode: gl.getUniformLocation(glProg, 'uMode'),
            };
          } else {
            gl = null;
          }
        } else {
          gl = null;
        }
      }

      if (!gl) {
        ctx2d = canvas.getContext('2d');
      }
    }

    let w = sticky.clientWidth || 1200;
    let h = sticky.clientHeight || 800;
    let isVisible = false;
    let raf = 0;
    let lastTime = 0;
    let elapsed = 0;

    const ptr = {
      tx: 0.56,
      ty: 0.5,
      x: 0.56,
      y: 0.5,
      hoverTarget: 0,
      hover: 0,
    };
    let smoothMode = 0;

    const resize = () => {
      const r = sticky.getBoundingClientRect();
      w = Math.max(320, r.width || window.innerWidth);
      h = Math.max(460, r.height || window.innerHeight);
      if (!canvas) return;
      const dpr = gl ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const updateScroll = () => {
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = Math.max(1, track.offsetHeight - vh);
      const pinnedScrolled = Math.min(total, Math.max(0, -rect.top));
      const p = pinnedScrolled / total;

      // Entry curve (0->1 as section rises into viewport)
      const rawIn = reduced ? 1 : Math.min(1, Math.max(0, (vh * 0.92 - rect.top) / (vh * 0.78)));
      const eIn = rawIn * rawIn * (3 - 2 * rawIn);

      // Exit curve (0->1 during end of sticky dwell)
      const rawOut = reduced ? 0 : Math.min(1, Math.max(0, (p - 0.56) / 0.44));
      const eOut = rawOut * rawOut * (3 - 2 * rawOut);

      scrollStateRef.current = { entryP: eIn, exitP: eOut };

      if (eIn > 0.22) {
        setInView(true);
      }

      if (!reduced) {
        if (topBarRef.current) {
          const op = eIn * (1 - eOut * 0.92);
          topBarRef.current.style.opacity = op.toFixed(3);
          topBarRef.current.style.transform = `translate3d(0, ${((1 - eIn) * 18 - eOut * 22).toFixed(1)}px, 0)`;
        }

        if (heroColRef.current) {
          const op = eIn * (1 - eOut * 0.88);
          const ty = (1 - eIn) * 44 - eOut * 52;
          const sc = (0.95 + eIn * 0.05) * (1 - eOut * 0.055);
          const bl = (1 - eIn) * 5 + eOut * 5;
          heroColRef.current.style.opacity = op.toFixed(3);
          heroColRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
          heroColRef.current.style.filter = bl > 0.15 ? `blur(${bl.toFixed(2)}px)` : 'none';
          heroColRef.current.style.pointerEvents = op > 0.4 ? 'auto' : 'none';
        }

        if (kpiRailRef.current) {
          const railIn = Math.min(1, Math.max(0, (rawIn - 0.14) / 0.86));
          const railEase = railIn * railIn * (3 - 2 * railIn);
          const op = railEase * (1 - eOut * 0.9);
          const ty = (1 - railEase) * 48 + eOut * 28;
          const bl = (1 - railEase) * 4 + eOut * 4.5;
          kpiRailRef.current.style.opacity = op.toFixed(3);
          kpiRailRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
          kpiRailRef.current.style.filter = bl > 0.15 ? `blur(${bl.toFixed(2)}px)` : 'none';
          kpiRailRef.current.style.pointerEvents = op > 0.4 ? 'auto' : 'none';
        }
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    const onMove = (e) => {
      const r = sticky.getBoundingClientRect();
      ptr.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
      ptr.ty = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / Math.max(1, r.height)));
      ptr.hoverTarget = 1;
    };

    const onLeave = () => {
      ptr.hoverTarget = 0;
    };

    sticky.addEventListener('pointermove', onMove, { passive: true });
    sticky.addEventListener('pointerleave', onLeave);

    const renderFrame = (now) => {
      if (!isVisible) return;
      raf = requestAnimationFrame(renderFrame);

      const dt = lastTime ? Math.min(0.04, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      if (!reduced) elapsed += dt;

      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      ptr.hover += (ptr.hoverTarget - ptr.hover) * 0.06;
      smoothMode += (modeRef.current - smoothMode) * 0.07;

      const { entryP, exitP } = scrollStateRef.current;

      if (gl && glProg) {
        gl.useProgram(glProg);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(glLoc.res, canvas.width, canvas.height);
        gl.uniform1f(glLoc.time, elapsed);
        gl.uniform2f(glLoc.mouse, ptr.x, ptr.y);
        gl.uniform1f(glLoc.hover, ptr.hover);
        gl.uniform1f(glLoc.entry, reduced ? 1 : entryP);
        gl.uniform1f(glLoc.exit, reduced ? 0 : exitP);
        gl.uniform1f(glLoc.mode, smoothMode);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (ctx2d && canvas) {
        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width * (window.innerWidth >= 768 ? 0.68 : 0.5);
        const cy = canvas.height * 0.48;
        const g = ctx2d.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.34);
        const op = entryP * (1 - exitP * 0.85);
        g.addColorStop(0, `rgba(185, 28, 44, ${(0.55 * op).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(127, 29, 29, ${(0.22 * op).toFixed(3)})`);
        g.addColorStop(1, 'rgba(7, 7, 10, 0)');
        ctx2d.fillStyle = g;
        ctx2d.fillRect(0, 0, canvas.width, canvas.height);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries[0]?.isIntersecting ?? false;
        isVisible = hit;
        if (hit && !raf) {
          lastTime = performance.now();
          raf = requestAnimationFrame(renderFrame);
        } else if (!hit && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(track);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateScroll);
      sticky.removeEventListener('pointermove', onMove);
      sticky.removeEventListener('pointerleave', onLeave);
      if (gl) {
        if (glBuf) gl.deleteBuffer(glBuf);
        if (glVs) gl.deleteShader(glVs);
        if (glFs) gl.deleteShader(glFs);
        if (glProg) gl.deleteProgram(glProg);
      }
    };
  }, []);

  const metrics = [
    { val: servers, suffix: '', label: 'Active Servers', spec: 'Clustered live guilds' },
    { val: commands, suffix: '', label: 'Commands & Subs', spec: 'Unified slash & prefix' },
    { val: modules, suffix: '', label: 'Core Modules', spec: 'All unlocked free right now' },
    latencyMs !== null
      ? { val: latencyMs, suffix: 'ms', label: 'Gateway Ping', spec: 'Live WebSocket latency' }
      : { val: 11, suffix: 'ms', label: 'Antinuke Intercept', spec: 'Zero-trust raid shield' },
  ];

  const selectMetric = (idx) => {
    setActiveMetric(idx);
    modeRef.current = idx;
  };

  return (
    <section
      id="plans"
      ref={trackRef}
      data-nav-tone="dark"
      className={`relative h-[180vh] bg-[#07070a] text-white ${inView ? 'in-view' : ''}`}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden py-6 sm:py-8"
      >
        {/* Full-Stage 3D Raymarched Molten Crimson Sculpture (Pure #07070a background) */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full z-[2]"
        />

        {/* Subtle Dark Left Readability Feather Behind Text Only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background:
              'radial-gradient(ellipse 55% 65% at 24% 48%, rgba(7,7,10,0.68) 0%, transparent 72%)',
          }}
        />

        {/* Top Colontitle */}
        <div
          ref={topBarRef}
          className="relative z-30 flex items-center justify-between px-5 sm:px-10 text-[11.5px] font-medium text-zinc-500 will-change-transform"
        >
          <span className="font-mono-tech uppercase tracking-[0.14em]">
            03 / Runtime Telemetry
          </span>
          <span className="font-mono-tech text-zinc-400">PostgreSQL · pgvector · Redis</span>
        </div>

        {/* Center-Left Editorial Headline & Free Access Copy */}
        <div className="relative z-30 mx-auto my-auto w-full max-w-[82rem] px-5 sm:px-10 pointer-events-none">
          <div ref={heroColRef} className="max-w-[38rem] will-change-transform">
            <h2 className="font-display text-[clamp(2.65rem,5.8vw,5.25rem)] leading-[0.92] tracking-[-0.048em] text-white">
              <span className="line-mask">
                <span className="line-rise">Engineered for</span>
              </span>
              <span className="line-mask">
                <span
                  className="line-rise bg-gradient-to-r from-white via-zinc-200 to-[#fda4af] bg-clip-text text-transparent"
                  style={{ transitionDelay: '95ms' }}
                >
                  instant execution.
                </span>
              </span>
            </h2>

            <p className="mt-5 max-w-[31rem] text-[14.5px] sm:text-[15.5px] leading-[1.65] text-zinc-300/85">
              Persistent Postgres state, 1536d pgvector recall, and isolated 320kbps DSP — all{' '}
              {modules} modules currently unlocked completely free for every Discord server.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5 pointer-events-auto">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-semibold tracking-[-0.015em] text-zinc-950 transition-transform duration-300 hover:scale-[1.03]"
              >
                <span>Add to Discord</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="commands"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-[#fda4af]"
              >
                <span>Explore {commands} Commands</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Sculptural Interactive Telemetry Horizon (Hover morphs the 3D Crimson Core) */}
        <div
          ref={kpiRailRef}
          className="relative z-30 mx-auto w-full max-w-[82rem] px-5 pb-12 sm:px-10 sm:pb-2 will-change-transform"
        >
          <div className="grid grid-cols-2 gap-6 border-t border-white/[0.09] pt-6 sm:grid-cols-4 sm:gap-8">
            {metrics.map((m, idx) => {
              const active = idx === activeMetric;
              return (
                <div
                  key={m.label}
                  onMouseEnter={() => selectMetric(idx)}
                  onFocus={() => selectMetric(idx)}
                  tabIndex={0}
                  className="group cursor-default text-left outline-none"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                        active ? 'bg-[#e11d48]' : 'bg-white/20 group-hover:bg-[#fda4af]'
                      }`}
                    />
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      {m.spec}
                    </span>
                  </div>

                  <div
                    className={`mt-2.5 font-display text-[clamp(2.25rem,4.1vw,3.55rem)] leading-none tracking-[-0.05em] tabular-nums transition-colors duration-300 ${
                      active ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                    }`}
                  >
                    <AnimatedCount target={m.val} suffix={m.suffix} active={inView} />
                  </div>

                  <div className="mt-1.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-400">
                    {m.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pricing Tiers Commented Out Temporarily
      <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono-tech text-[11.5px] uppercase tracking-wider text-purple-300">
            Transparent Tiers
          </div>
          <h3 className="font-display mt-1 text-[26px] tracking-[-0.03em] text-white">
            Start free, scale anytime.
          </h3>
        </div>
        <a
          href="pricing"
          className="inline-flex items-center gap-1 text-[13.5px] font-medium text-purple-200 hover:text-white transition-colors"
        >
          <span>Compare all 24 features</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <a
            key={plan.name}
            href={plan.href}
            target={plan.href.startsWith('http') ? '_blank' : undefined}
            rel={plan.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className={`warp-tile group flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-colors ${
              plan.popular
                ? 'border-purple-400/45 bg-purple-500/[0.07] hover:border-purple-300/70'
                : 'border-white/10 bg-white/[0.025] hover:border-white/25'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-tech rounded-full px-2 py-0.5 text-[10px] tracking-widest">
                  {plan.tag}
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-500" />
              </div>
              <div className="font-display mt-5 text-[24px] leading-none text-white">
                {plan.name}
              </div>
              <div className="mt-2.5 flex items-baseline gap-1">
                <span className="font-display text-[32px] tabular-nums text-white tracking-[-0.04em]">
                  {plan.price}
                </span>
                <span className="text-[12px] text-zinc-400">/month</span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-zinc-400">{plan.desc}</p>
            </div>
          </a>
        ))}
      </div>
      */}
    </section>
  );
}
