import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TRACKS } from './data';

// Spatial 6-track coordinates inside a 760x440 architecture canvas
const NODE_POSITIONS = [
  { x: 145, y: 82 },  // 01 Overview
  { x: 615, y: 78 },  // 02 Security
  { x: 105, y: 222 }, // 03 Moderation & Audit
  { x: 655, y: 222 }, // 04 Configuration
  { x: 155, y: 362 }, // 05 Engagement & Stats
  { x: 605, y: 362 }, // 06 AI, Utility & Music
];

const CENTER = { x: 380, y: 220 };

function makeSpline(a, b) {
  const mx = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
}

export default function DocsTopologyCanvas({ activeTrackId, onSelectStation, onSelectTrack }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const focusedIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : Math.max(0, TRACKS.findIndex((t) => t.id === activeTrackId));

  const focusedTrack = TRACKS[focusedIdx] || TRACKS[0];

  return (
    <div className="relative w-full min-w-0 overflow-hidden rounded-[24px] border border-zinc-900/[0.1] bg-white shadow-[0_24px_70px_rgba(9,9,11,0.06)]">
      {/* Fixed-Height Coordinate Header (strict single-line prevents vertical jump on hover) */}
      <div className="flex h-11 items-center justify-between gap-3 border-b border-zinc-900/[0.07] bg-[#fafafc] px-5 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
        <span className="truncate">System Architecture Atlas</span>
        <span className="shrink-0 whitespace-nowrap text-zinc-800">
          {focusedTrack.ord} / {focusedTrack.name}
        </span>
      </div>

      {/* Desktop Interactive Node & Signal Spline Schematic */}
      <div className="relative hidden md:block h-[420px] w-full bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:24px_24px]">
        {/* Crisp SVG Spline Wires & CSS-Animated Packet Pulse */}
        <svg
          viewBox="0 0 760 440"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {TRACKS.map((tr, idx) => {
            const pos = NODE_POSITIONS[idx];
            const d = makeSpline(CENTER, pos);
            const active = hoveredIdx === idx || (hoveredIdx === null && tr.id === activeTrackId);

            return (
              <g key={tr.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={active ? tr.accent : 'rgba(24, 24, 27, 0.14)'}
                  strokeWidth={active ? 2 : 1.25}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={tr.accent}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={active ? 0.75 : 0}
                  className="atlas-spline-pulse"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>

        {/* Central Fade Core Hub */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-zinc-900/15 bg-[#09090d] px-4 py-3 text-white shadow-[0_18px_40px_rgba(9,9,11,0.22)]"
          style={{ left: '50%', top: '50%' }}
        >
          <div className="flex items-center gap-2.5">
            <img src="logo-dark.png" alt="Fade" className="h-5 w-5 object-contain" />
            <div>
              <div className="font-display text-[15px] leading-none">fade core</div>
              <div className="mt-1 font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#fda4af]">
                23 Modules
              </div>
            </div>
          </div>
        </div>

        {/* 6 Interactive Track Nodes (static centered hitbox prevents hover-teleport flicker) */}
        {TRACKS.map((tr, idx) => {
          const pos = NODE_POSITIONS[idx];
          const leftPct = `${(pos.x / 760) * 100}%`;
          const topPct = `${(pos.y / 440) * 100}%`;
          const active = hoveredIdx === idx || (hoveredIdx === null && tr.id === activeTrackId);

          return (
            <button
              key={tr.id}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
              onClick={() => {
                onSelectTrack?.(tr.id);
                onSelectStation?.(tr.stations[0].id);
              }}
              style={{ left: leftPct, top: topPct, transform: 'translate(-50%, -50%)' }}
              className="group absolute w-[192px] p-1 text-left cursor-pointer focus:outline-none"
            >
              <div
                className={`w-full rounded-xl border p-3 transition-colors duration-200 ${
                  active
                    ? 'border-zinc-950 bg-[#09090d] text-white shadow-[0_16px_40px_rgba(9,9,11,0.2)]'
                    : 'border-zinc-900/[0.12] bg-white text-zinc-950 group-hover:border-zinc-900/35 shadow-[0_8px_24px_rgba(9,9,11,0.06)]'
                }`}
              >
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tr.accent }}
                    />
                    <span className={active ? 'text-zinc-400' : 'text-zinc-500'}>
                      TRACK {tr.ord}
                    </span>
                  </span>
                  <span className={active ? 'text-[#fda4af]' : 'text-zinc-400'}>
                    {tr.stations.length} stops
                  </span>
                </div>
                <div className="font-display mt-1 flex items-center justify-between text-[14.5px] tracking-[-0.02em]">
                  <span className="truncate">{tr.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile Compact Node Cards */}
      <div className="grid grid-cols-2 gap-2 p-4 md:hidden">
        {TRACKS.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => {
              onSelectTrack?.(tr.id);
              onSelectStation?.(tr.stations[0].id);
            }}
            className="flex flex-col justify-between rounded-xl border border-zinc-900/[0.1] bg-[#f6f6f9] p-3 text-left"
          >
            <div className="flex items-center justify-between font-mono-tech text-[10px] text-zinc-500">
              <span>{tr.ord}</span>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tr.accent }} />
            </div>
            <div className="font-display mt-1.5 text-[14px] text-zinc-950">{tr.name}</div>
          </button>
        ))}
      </div>

      {/* Live Station Chip Strip (fixed height h-12 + w-full min-w-0 prevents horizontal grid expansion) */}
      <div className="no-scrollbar flex h-12 w-full min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap border-t border-zinc-900/[0.08] bg-[#fafafc] px-5">
        <span className="shrink-0 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-400">
          {focusedTrack.name}:
        </span>
        {focusedTrack.stations.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => onSelectStation?.(st.id)}
            className="shrink-0 rounded-full border border-zinc-900/12 bg-white px-2.5 py-1 font-mono-tech text-[11px] text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 transition-colors cursor-pointer"
          >
            {st.title} →
          </button>
        ))}
      </div>
    </div>
  );
}

