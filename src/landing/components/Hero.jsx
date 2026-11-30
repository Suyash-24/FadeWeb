import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, Mic, Sparkles } from 'lucide-react';
import LiquidObsidian3D from '../three/LiquidObsidian3D';
import { INVITE_URL } from './Navbar';

const TICKER_ITEMS = [
  'f!antinuke',
  'honeypot trapwire',
  'voicemaster',
  'fake permissions',
  'server brain ai',
  'spotify remote',
  'bot branding',
  'canvas stats',
  'last.fm crowns',
  'global economy',
];

export default function Hero({ servers = 104, commands = 370, modules = 20 }) {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#060608]"
    >
      {/* Subtle monochrome glacial ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(65% 50% at 68% 36%, rgba(158, 196, 209, 0.1) 0%, transparent 65%), radial-gradient(45% 40% at 15% 80%, rgba(184, 56, 74, 0.055) 0%, transparent 70%)',
        }}
      />

      {/* Main Split Hero */}
      <div className="mx-auto flex w-full max-w-[75rem] flex-1 items-center px-5 pt-28 pb-8 sm:px-8 lg:pt-24">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-10">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-start"
          >
            <div className="font-mono-tech flex items-center gap-2.5 text-[12px] tracking-[0.04em] text-[#eaedf1]/45">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9ec4d1]" />
              <span>fade.bot</span>
              <span className="text-white/20">/</span>
              <span>all-in-one discord utility</span>
            </div>

            <h1 className="mt-5 text-[clamp(2.9rem,6.2vw,4.75rem)] font-bold leading-[1.03] tracking-[-0.045em] text-white">
              <span className="bg-gradient-to-b from-white via-white to-[#9ec4d1] bg-clip-text text-transparent">
                fade
              </span>{' '}
              is Discord&apos;s
              <span className="font-serif-italic mt-0.5 block font-normal text-[#c5dce4]">
                quiet powerhouse.
              </span>
            </h1>

            <p className="mt-6 max-w-[31rem] text-[16.5px] leading-[1.68] text-[#eaedf1]/58 sm:text-[17.5px]">
              Built for communities that refuse clutter. Enterprise antinuke, honeypot traps, lossless audio, custom bot branding, and semantic server memory in a single fast interface.
            </p>

            {/* Bleed-inspired frosted slate pills */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-cta inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-[14.5px] font-medium tracking-[-0.01em] text-white"
              >
                <Sparkles className="h-4 w-4 text-[#9ec4d1]" />
                <span>Invite to Discord</span>
              </a>

              <a
                href="commands"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.025] px-6 text-[14.5px] font-medium text-[#eaedf1]/75 transition-all hover:border-white/20 hover:bg-white/[0.055] hover:text-white"
              >
                <span>Commands</span>
                <ArrowRight className="h-4 w-4 text-white/45" />
              </a>
            </div>

            {/* Quiet numerical ledger */}
            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.07] pt-6 text-[13px] text-[#eaedf1]/45">
              <div>
                <span className="tabular-nums font-medium text-[#eaedf1]/85">{servers}</span>{' '}
                servers
              </div>
              <div>
                <span className="tabular-nums font-medium text-[#eaedf1]/85">{commands}</span>{' '}
                commands
              </div>
              <div>
                <span className="tabular-nums font-medium text-[#eaedf1]/85">{modules}</span>{' '}
                modules
              </div>
              <div>
                <span className="tabular-nums font-medium text-[#9ec4d1]">99.9%</span>{' '}
                uptime
              </div>
            </div>
          </motion.div>

          {/* Right 3D Liquid Mercury Sculpture Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-[380px] sm:h-[480px] lg:h-[560px] w-full"
          >
            <LiquidObsidian3D />

            {/* Subtle Bleed-inspired frosted floating glass indicators */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-10 left-2 sm:left-6 hidden sm:inline-flex items-center gap-3 rounded-2xl border border-[#9ec4d1]/20 bg-[#0b0d0f]/70 px-3.5 py-2.5 backdrop-blur-md shadow-2xl"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#9ec4d1]/25 bg-[#9ec4d1]/10 text-[#9ec4d1]">
                <Shield className="h-4 w-4" />
              </span>
              <span className="font-mono-tech text-[12.5px] text-[#eaedf1]/80">antinuke</span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 right-2 sm:right-6 hidden sm:inline-flex items-center gap-3 rounded-2xl border border-[#9ec4d1]/20 bg-[#0b0d0f]/70 px-3.5 py-2.5 backdrop-blur-md shadow-2xl"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#9ec4d1]/25 bg-[#9ec4d1]/10 text-[#9ec4d1]">
                <Mic className="h-4 w-4" />
              </span>
              <span className="font-mono-tech text-[12.5px] text-[#eaedf1]/80">voicemaster</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Edge-masked editorial ticker */}
      <div
        className="ticker-wrap relative w-full overflow-hidden border-y border-white/[0.06] bg-[#08090b]/80 py-3.5"
        style={{
          maskImage:
            'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span
              key={i}
              className="font-mono-tech mx-6 inline-flex items-center gap-6 text-[12.5px] tracking-wide text-[#eaedf1]/45"
            >
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-[#9ec4d1]/40" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
