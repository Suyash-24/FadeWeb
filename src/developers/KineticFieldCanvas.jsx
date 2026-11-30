import React, { useEffect, useRef } from 'react';

/**
 * Full-viewport 60fps cursor-reactive constellation & kinetic fluid wake rendered with
 * mix-blend-difference so particles naturally invert across Noir and Porcelain wings.
 */
export default function KineticFieldCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 768 ? 44 : 86;
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.1 + Math.random() * 1.4,
    }));

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    const onMove = (e) => {
      if (pointer.active) {
        pointer.vx = Math.max(-26, Math.min(26, e.clientX - pointer.x));
        pointer.vy = Math.max(-26, Math.min(26, e.clientY - pointer.y));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });

    let raf = 0;

    const frame = () => {
      ctx.clearRect(0, 0, width, height);

      // Update & draw magnetic nodes
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];

        if (pointer.active && !reduced) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 175;
          if (dist > 0.1 && dist < radius) {
            const push = (1 - dist / radius) * 1.15;
            n.vx += (dx / dist) * push + pointer.vx * 0.025;
            n.vy += (dy / dist) * push + pointer.vy * 0.025;
          }
        }

        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          n.vx *= 0.965;
          n.vy *= 0.965;
          if (Math.abs(n.vx) < 0.12) n.vx += (Math.random() - 0.5) * 0.04;
          if (Math.abs(n.vy) < 0.12) n.vy += (Math.random() - 0.5) * 0.04;

          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle spring hairlines between nearby particles & cursor
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (pointer.active) {
          const dp = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (dp < 165) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - dp / 165) * 0.32).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 115) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${((1 - d / 115) * 0.14).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      pointer.vx *= 0.85;
      pointer.vy *= 0.85;

      if (!reduced) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full mix-blend-difference"
    />
  );
}

