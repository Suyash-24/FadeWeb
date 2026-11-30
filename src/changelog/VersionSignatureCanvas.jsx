import React, { useEffect, useRef } from 'react';

const POINT_COUNT = 84;

/**
 * Generates deterministic target coordinates [0..1, 0..1] per Fade release version
 * so scrolling across versions physically morphs the geometric visual signature.
 */
function buildTargets(version) {
  const pts = [];
  for (let i = 0; i < POINT_COUNT; i += 1) {
    const t = i / POINT_COUNT;
    const angle = t * Math.PI * 2;
    let x = 0.5;
    let y = 0.5;

    if (version === '2.6.0') {
      // Unified Architecture: multi-strand spiral converging cleanly to core focus
      const arm = i % 3;
      const r = 0.06 + (1 - t) * 0.36;
      const theta = t * Math.PI * 6 + (arm * Math.PI * 2) / 3;
      x = 0.5 + Math.cos(theta) * r;
      y = 0.5 + Math.sin(theta) * r;
    } else if (version === '2.5.1') {
      // Gateway + Split Config: dual vertical mirror lattice
      const col = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2) / (POINT_COUNT / 2);
      x = 0.5 + col * (0.14 + Math.sin(row * Math.PI * 3) * 0.16);
      y = 0.16 + row * 0.68;
    } else if (version === '2.5.0') {
      // Open Access Unlock: radial expanding starburst rings
      const ring = i % 3;
      const r = ring === 0 ? 0.14 : ring === 1 ? 0.27 : 0.4;
      const stepAngle = ((Math.floor(i / 3) / (POINT_COUNT / 3)) * Math.PI * 2) + ring * 0.3;
      x = 0.5 + Math.cos(stepAngle) * r;
      y = 0.5 + Math.sin(stepAngle) * r;
    } else if (version === '2.4.0') {
      // 4-Level Help: 4 stepped precision horizontal tiers
      const lvl = i % 4;
      const colCount = Math.ceil(POINT_COUNT / 4);
      const pos = Math.floor(i / 4) / Math.max(1, colCount - 1);
      const span = 0.22 + lvl * 0.18;
      x = 0.5 - span * 0.5 + pos * span;
      y = 0.24 + lvl * 0.175;
    } else if (version === '2.3.0') {
      // Server Brain pgvector: isometric diamond semantic clusters
      const cluster = i % 4;
      const cx = cluster < 2 ? 0.34 : 0.66;
      const cy = cluster % 2 === 0 ? 0.34 : 0.66;
      const subA = (i * 2.39996) % (Math.PI * 2);
      const subR = ((i * 7) % 19) * 0.0068 + 0.025;
      x = cx + Math.cos(subA) * subR;
      y = cy + Math.sin(subA) * subR;
    } else if (version === '2.2.0') {
      // Synced Lyrics & Lossless Audio: layered dual harmonic sine waveforms
      const wave = i % 2;
      const norm = Math.floor(i / 2) / (POINT_COUNT / 2 - 1);
      x = 0.1 + norm * 0.8;
      y = 0.5 + Math.sin(norm * Math.PI * 4 + wave * 1.4) * (wave === 0 ? 0.22 : 0.12);
    } else {
      // 2.1.0 Foundation Telemetry: concentric radar cross-grid
      const col = i % 12;
      const row = Math.floor(i / 12);
      x = 0.15 + (col / 11) * 0.7;
      y = 0.2 + (row / 6) * 0.6;
    }

    pts.push({ x, y, a: angle });
  }
  return pts;
}

/**
 * 60fps parametric generative formation that morphs smoothly between Fade versions
 * without generic UI cards or static illustrations.
 */
export default function VersionSignatureCanvas({ activeVersion = '2.6.0' }) {
  const canvasRef = useRef(null);
  const targetsRef = useRef(buildTargets(activeVersion));
  const versionRef = useRef(activeVersion);

  useEffect(() => {
    if (versionRef.current !== activeVersion) {
      versionRef.current = activeVersion;
      targetsRef.current = buildTargets(activeVersion);
    }
  }, [activeVersion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const state = buildTargets(versionRef.current).map((p) => ({ x: p.x, y: p.y }));
    const mouse = { x: 0.5, y: 0.5, active: false };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / Math.max(r.width, 1);
      mouse.y = (e.clientY - r.top) / Math.max(r.height, 1);
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave, { passive: true });

    let raf = 0;
    const start = performance.now();

    const frame = (now) => {
      const elapsed = reduced ? 0 : (now - start) * 0.001;
      const targets = targetsRef.current;

      ctx.clearRect(0, 0, width, height);

      // Subtle architectural cross-axis
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      // Soft studio radial atmosphere + concentric optical scope rings
      const minDim = Math.min(width, height);
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        8,
        width * 0.5,
        height * 0.5,
        minDim * 0.52
      );
      glow.addColorStop(0, 'rgba(225, 29, 72, 0.11)');
      glow.addColorStop(0.55, 'rgba(225, 29, 72, 0.025)');
      glow.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width * 0.5, 14);
      ctx.lineTo(width * 0.5, height - 14);
      ctx.moveTo(14, height * 0.5);
      ctx.lineTo(width - 14, height * 0.5);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.5, minDim * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.5, minDim * 0.41, 0, Math.PI * 2);
      ctx.stroke();

      // Interpolate points toward current version geometry
      for (let i = 0; i < POINT_COUNT; i += 1) {
        const tg = targets[i];
        const driftX = reduced ? 0 : Math.sin(elapsed * 0.9 + i * 0.35) * 0.006;
        const driftY = reduced ? 0 : Math.cos(elapsed * 0.8 + i * 0.25) * 0.006;

        let tx = tg.x + driftX;
        let ty = tg.y + driftY;

        if (mouse.active && !reduced) {
          const dx = tx - mouse.x;
          const dy = ty - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 0.22 && d > 0.001) {
            const push = (1 - d / 0.22) * 0.045;
            tx += (dx / d) * push;
            ty += (dy / d) * push;
          }
        }

        const speed = reduced ? 1 : 0.085;
        state[i].x += (tx - state[i].x) * speed;
        state[i].y += (ty - state[i].y) * speed;
      }

      // Connect sequential constellation fibers
      ctx.lineWidth = 0.85;
      for (let i = 0; i < POINT_COUNT - 1; i += 1) {
        const ax = state[i].x * width;
        const ay = state[i].y * height;
        const bx = state[i + 1].x * width;
        const by = state[i + 1].y * height;
        if (Math.hypot(bx - ax, by - ay) < minDim * 0.36) {
          ctx.strokeStyle =
            i % 7 === 0 ? 'rgba(251, 113, 133, 0.38)' : 'rgba(255, 255, 255, 0.13)';
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      // Render crisp specimen points with soft crimson bloom on anchor nodes
      for (let i = 0; i < POINT_COUNT; i += 1) {
        const px = state[i].x * width;
        const py = state[i].y * height;
        const accent = i % 9 === 0;
        if (accent) {
          ctx.fillStyle = 'rgba(225, 29, 72, 0.22)';
          ctx.beginPath();
          ctx.arc(px, py, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = accent ? '#fb7185' : 'rgba(255, 255, 255, 0.84)';
        ctx.beginPath();
        ctx.arc(px, py, accent ? 2.1 : 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block cursor-crosshair"
    />
  );
}

