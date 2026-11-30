import React, { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHJKMNPQRSTUVWXYZ0123456789/#§';

/**
 * Typographic cipher-decode sweep that triggers whenever text switches between Formal Legal
 * wording and Plain English, settling deterministically left-to-right in ~260ms.
 */
export default function CipherText({ text, className = '' }) {
  const [rendered, setRendered] = useState(text);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      setRendered(text);
      return undefined;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRendered(text);
      return undefined;
    }

    let raf = 0;
    const duration = 280;
    const start = performance.now();
    const len = text.length;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      if (p >= 1) {
        setRendered(text);
        return;
      }

      const settled = Math.floor(p * len);
      const waveEnd = Math.min(len, settled + 14);
      let out = text.slice(0, settled);

      for (let i = settled; i < waveEnd; i += 1) {
        const ch = text[i];
        if (ch === ' ' || ch === '.' || ch === ',') {
          out += ch;
        } else {
          out += GLYPHS[Math.floor((now * 0.25 + i * 7) % GLYPHS.length)];
        }
      }
      if (waveEnd < len) {
        out += text.slice(waveEnd);
      }
      setRendered(out);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return <span className={className}>{rendered}</span>;
}

