import React, { useEffect, useRef } from 'react';

// Layered SVG silk ribbons with blurred ambient glow + scroll-reactive amplitude & phase flow
export default function HeroFaqShader({ scrollRef, pulseRef }) {
  const glowSvgRef = useRef(null);
  const glowPath1Ref = useRef(null);
  const glowPath2Ref = useRef(null);
  const linePath1Ref = useRef(null);
  const linePath2Ref = useRef(null);
  const pulsePath1Ref = useRef(null);
  const pulsePath2Ref = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let smoothScroll = 0;
    let raf = 0;
    const t0 = performance.now();

    const onMove = (e) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (reduced) return;

      const targetScroll = scrollRef?.current ?? 0;
      smoothScroll += (targetScroll - smoothScroll) * 0.1;
      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      const t = (now - t0) * 0.001;
      const scrollSpread = smoothScroll * 46;
      const scrollPhase = smoothScroll * 2.4;

      // Living breath + scroll-driven wave opening & counter-drift
      const w1 = Math.sin(t * 0.44 + scrollPhase) * (15 + smoothScroll * 18) + smoothY * 11 - scrollSpread * 0.45;
      const w2 = Math.cos(t * 0.37 - scrollPhase * 0.85) * (17 + smoothScroll * 20) - smoothY * 9 + scrollSpread * 0.35;
      const dx = smoothX * 14 + smoothScroll * 22;

      const d1 = `M-20 ${(205 + w1 * 0.52).toFixed(1)} C ${(110 + dx).toFixed(1)} ${(70 + w1).toFixed(1)} ${(250 - dx * 0.5).toFixed(1)} ${(255 - w2 * 0.72).toFixed(1)} 400 ${(140 + w1 * 0.6).toFixed(1)} S ${(560 + dx * 0.4).toFixed(1)} ${(60 + w2 * 0.52).toFixed(1)} 620 ${(150 - w1 * 0.42).toFixed(1)}`;
      const d2 = `M-20 ${(115 - w2 * 0.52).toFixed(1)} C ${(150 - dx).toFixed(1)} ${(235 + w2).toFixed(1)} ${(290 + dx * 0.5).toFixed(1)} ${(45 - w1 * 0.72).toFixed(1)} 450 ${(170 - w2 * 0.6).toFixed(1)} S ${(580 - dx * 0.4).toFixed(1)} ${(225 + w1 * 0.42).toFixed(1)} 620 ${(105 + w2 * 0.38).toFixed(1)}`;

      glowPath1Ref.current?.setAttribute('d', d1);
      linePath1Ref.current?.setAttribute('d', d1);
      pulsePath1Ref.current?.setAttribute('d', d1);

      glowPath2Ref.current?.setAttribute('d', d2);
      linePath2Ref.current?.setAttribute('d', d2);
      pulsePath2Ref.current?.setAttribute('d', d2);

      // Gentle depth parallax + luminous intensity swell while scrolling down
      if (glowSvgRef.current) {
        glowSvgRef.current.style.opacity = Math.min(1, 0.86 + smoothScroll * 0.28).toFixed(3);
      }

      const pulseAge = Math.max(0, (now - (pulseRef?.current ?? -99999)) * 0.001);
      if (pulseAge < 1.6) {
        const prog = pulseAge / 1.6;
        const opacity = Math.sin(prog * Math.PI) * 0.72;
        const offset = 110 - prog * 960;
        if (pulsePath1Ref.current) {
          pulsePath1Ref.current.style.opacity = opacity.toFixed(3);
          pulsePath1Ref.current.style.strokeDashoffset = `${offset.toFixed(1)}`;
        }
        if (pulsePath2Ref.current) {
          pulsePath2Ref.current.style.opacity = (opacity * 0.78).toFixed(3);
          pulsePath2Ref.current.style.strokeDashoffset = `${(-offset * 0.85).toFixed(1)}`;
        }
      } else {
        if (pulsePath1Ref.current) pulsePath1Ref.current.style.opacity = '0';
        if (pulsePath2Ref.current) pulsePath2Ref.current.style.opacity = '0';
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [scrollRef, pulseRef]);

  const initialD1 = 'M-20 205 C 110 70 250 255 400 140 S 560 60 620 150';
  const initialD2 = 'M-20 115 C 150 235 290 45 450 170 S 580 225 620 105';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(72% 48% at 50% 0%, rgba(163, 28, 41, 0.16) 0%, transparent 58%)',
            'radial-gradient(42% 36% at 4% 82%, rgba(225, 29, 72, 0.08) 0%, transparent 70%)',
            'radial-gradient(36% 32% at 96% 62%, rgba(253, 164, 175, 0.05) 0%, transparent 68%)',
          ].join(', '),
        }}
      />

      {/* Blurred Silk Glow Layer */}
      <svg
        ref={glowSvgRef}
        viewBox="0 0 600 300"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ filter: 'blur(22px)' }}
      >
        <path
          ref={glowPath1Ref}
          d={initialD1}
          stroke="#e11d48"
          strokeWidth={30}
          strokeLinecap="round"
          opacity={0.22}
          vectorEffect="non-scaling-stroke"
        />
        <path
          ref={glowPath2Ref}
          d={initialD2}
          stroke="#a31c29"
          strokeWidth={30}
          strokeLinecap="round"
          opacity={0.3}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Non-Scaling Razor-Crisp Ribbon Lines + Dispatch Pulse */}
      <svg
        viewBox="0 0 600 300"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          ref={linePath1Ref}
          d={initialD1}
          stroke="#fda4af"
          strokeWidth={1.25}
          strokeLinecap="round"
          opacity={0.34}
          vectorEffect="non-scaling-stroke"
        />
        <path
          ref={linePath2Ref}
          d={initialD2}
          stroke="#e11d48"
          strokeWidth={1.25}
          strokeLinecap="round"
          opacity={0.56}
          vectorEffect="non-scaling-stroke"
        />
        <path
          ref={pulsePath1Ref}
          d={initialD1}
          stroke="#ffffff"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="110 1000"
          opacity={0}
          vectorEffect="non-scaling-stroke"
        />
        <path
          ref={pulsePath2Ref}
          d={initialD2}
          stroke="#fda4af"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="110 1000"
          opacity={0}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to bottom, transparent, rgba(7, 7, 10, 0.72))',
        }}
      />
    </div>
  );
}
