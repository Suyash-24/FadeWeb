import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function Preloader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState('loading'); // 'loading' | 'reveal' | 'done'
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      onDoneRef.current?.();
      return;
    }

    const start = performance.now();
    const duration = 1050;
    let raf = 0;
    let tPause = 0;
    let tRemove = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth quintic ease-in-out
      const eased = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
      setPct(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPct(100);
        tPause = window.setTimeout(() => {
          // Notify hero BEFORE fade completes so loader dissolve & hero entry overlap seamlessly
          onDoneRef.current?.();
          setPhase('reveal');
          tRemove = window.setTimeout(() => {
            setPhase('done');
          }, 680);
        }, 120);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tPause);
      window.clearTimeout(tRemove);
    };
  }, []);

  if (phase === 'done') return null;

  const revealing = phase === 'reveal';
  const fillFromTopPct = 100 - pct;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: revealing ? 0 : 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#060608] ${
        revealing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      aria-hidden="true"
    >
      {/* Subtle Ambient Crimson Pulse */}
      <motion.div
        animate={{
          opacity: revealing ? 0 : 0.16 + (pct / 100) * 0.36,
          scale: revealing ? 1.45 : 1,
        }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(163,28,41,0.8) 0%, transparent 70%)' }}
      />

      {/* Centered Emblem + Liquid Fill Wordmark zooming forward smoothly on reveal */}
      <motion.div
        animate={{
          opacity: revealing ? 0 : 1,
          scale: revealing ? 1.09 : 1,
          filter: revealing ? 'blur(12px)' : 'blur(0px)',
        }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center select-none"
      >
        <div className="relative flex items-center gap-3.5 sm:gap-5">
          {/* Ghost silhouette layer */}
          <div className="flex items-center gap-3.5 sm:gap-5 opacity-[0.14] grayscale">
            <img src="logo-dark.png" alt="" className="h-11 w-11 sm:h-14 sm:w-14 object-contain" />
            <span className="font-display text-[clamp(3rem,8vw,6rem)] leading-none tracking-[-0.06em] text-white">
              fade
            </span>
          </div>

          {/* Rising liquid clip-mask fill layer */}
          <div
            className="absolute inset-0 flex items-center gap-3.5 sm:gap-5"
            style={{ clipPath: `inset(${fillFromTopPct}% 0% 0% 0%)` }}
          >
            <img
              src="logo-dark.png"
              alt="Fade"
              className="h-11 w-11 sm:h-14 sm:w-14 object-contain drop-shadow-[0_0_24px_rgba(225,29,72,0.5)]"
            />
            <span className="font-display bg-gradient-to-t from-white via-zinc-100 to-[#fda4af] bg-clip-text text-[clamp(3rem,8vw,6rem)] leading-none tracking-[-0.06em] text-transparent">
              fade
            </span>
          </div>
        </div>

        {/* Hairline track + quiet inline numeric percentage */}
        <div className="mt-7 flex items-center gap-3.5">
          <div className="h-[1.5px] w-[120px] sm:w-[150px] overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#a31c29] via-[#fb7185] to-white"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="w-8 font-mono-tech text-[11px] tabular-nums text-zinc-400">
            {String(pct).padStart(2, '0')}%
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
