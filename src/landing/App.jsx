import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import HeroPortal from './components/HeroPortal';
import VoiceDeckSection from './components/VoiceDeckSection';
import TotemSection from './components/TotemSection';
import StatsGooSection from './components/StatsGooSection';
import CommunityWheelSection from './components/CommunityWheelSection';
import ClosingRaysFooter from './components/ClosingRaysFooter';
import { useLiveStats } from '../lib/useLiveStats';

export default function App() {
  const stats = useLiveStats({ pollMs: 20000 });
  const [navTone, setNavTone] = useState('dark');
  const [heroReady, setHeroReady] = useState(false);

  // Smooth inertial scrolling via Lenis
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Grail Chameleon Pill Tone Detection based on section under viewport top/bottom
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('[data-nav-tone]'));
    if (!sections.length) return;

    const checkTone = () => {
      const probeY = window.innerWidth < 640 ? window.innerHeight - 60 : 56;
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          setNavTone(sec.getAttribute('data-nav-tone') || 'dark');
          return;
        }
      }
    };

    checkTone();
    window.addEventListener('scroll', checkTone, { passive: true });
    window.addEventListener('resize', checkTone);
    return () => {
      window.removeEventListener('scroll', checkTone);
      window.removeEventListener('resize', checkTone);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#060608]">
      <Preloader onDone={() => setHeroReady(true)} />
      <Navbar tone={navTone} />
      <HeroPortal
        servers={stats.servers}
        commands={stats.commands}
        modules={stats.modules}
        latencyMs={stats.latencyMs}
        onToneChange={setNavTone}
        ready={heroReady}
      />
      <main id="main">
        <VoiceDeckSection commands={stats.commands} modules={stats.modules} />
        <TotemSection />
        <StatsGooSection
          servers={stats.servers}
          commands={stats.commands}
          modules={stats.modules}
          latencyMs={stats.latencyMs}
        />
        <CommunityWheelSection
          servers={stats.servers}
          featuredServers={stats.featuredServers}
          members={stats.members}
        />
      </main>
      <ClosingRaysFooter
        servers={stats.servers}
        commands={stats.commands}
        latencyMs={stats.latencyMs}
      />
    </div>
  );
}
