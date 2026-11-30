import React, { useState } from 'react';
import { Copy, Shield } from 'lucide-react';
import { ANTINUKE_MODULES } from './data';

const PUNISHMENTS = [
  { id: 'quarantine', label: 'Ghost Quarantine' },
  { id: 'strip', label: 'Strip' },
  { id: 'kick', label: 'Kick' },
  { id: 'ban', label: 'Ban' },
];

export default function SecurityMatrixWidget({ onCopy }) {
  const [selectedModule, setSelectedModule] = useState(ANTINUKE_MODULES[0].id);
  const [punishment, setPunishment] = useState('quarantine');
  const [threshold, setThreshold] = useState(3);
  const [windowSec, setWindowSec] = useState(10);

  const activeMod = ANTINUKE_MODULES.find((m) => m.id === selectedModule) || ANTINUKE_MODULES[0];
  const cmdModule = `/antinuke module type:${activeMod.id} enabled:true`;
  const cmdPunish = `/antinuke punishment action:${punishment} module:${activeMod.id}`;
  const cmdThresh = `/antinuke threshold count:${threshold} module:${activeMod.id}`;
  const cmdWin = `/antinuke window seconds:${windowSec}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b0b10] text-white">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e0e15] px-4 py-3">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-200">
          <Shield className="h-3.5 w-3.5 text-[#fda4af]" />
          <span>Antinuke Policy Matrix</span>
        </div>
        <span className="font-mono-tech text-[10px] text-zinc-500">10 modules</span>
      </div>

      <div className="p-4 space-y-4">
        {/* 1. Target Modules */}
        <div>
          <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-zinc-500">
            1. Audit Target
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ANTINUKE_MODULES.map((mod) => {
              const active = mod.id === selectedModule;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setSelectedModule(mod.id);
                    setThreshold(mod.defLimit);
                  }}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#fb7185]/60 bg-[#a31c29]/25 text-white font-medium'
                      : 'border-white/[0.07] bg-white/[0.02] text-zinc-400 hover:border-white/15 hover:text-zinc-200'
                  }`}
                >
                  <span className="truncate">{mod.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Punishment + Thresholds */}
        <div>
          <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-zinc-500">
            2. Enforcement &amp; Threshold
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PUNISHMENTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPunishment(p.id)}
                className={`rounded-full border px-2.5 py-1 font-mono-tech text-[10.5px] transition-colors cursor-pointer ${
                  punishment === p.id
                    ? 'border-white bg-white text-zinc-950 font-semibold'
                    : 'border-white/12 bg-white/[0.03] text-zinc-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5">
              <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-500">
                Max Actions
              </div>
              <div className="mt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setThreshold((v) => Math.max(1, v - 1))}
                  className="h-6 w-6 rounded border border-white/15 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  -
                </button>
                <span className="font-mono-tech text-[14px] font-semibold text-white">
                  {threshold}
                </span>
                <button
                  type="button"
                  onClick={() => setThreshold((v) => Math.min(15, v + 1))}
                  className="h-6 w-6 rounded border border-white/15 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5">
              <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-500">
                Window (s)
              </div>
              <div className="mt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setWindowSec((v) => Math.max(5, v - 5))}
                  className="h-6 w-6 rounded border border-white/15 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  -
                </button>
                <span className="font-mono-tech text-[14px] font-semibold text-white">
                  {windowSec}s
                </span>
                <button
                  type="button"
                  onClick={() => setWindowSec((v) => Math.min(120, v + 5))}
                  className="h-6 w-6 rounded border border-white/15 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Copy Snippets */}
        <div className="space-y-1.5 border-t border-white/[0.08] pt-3">
          {[cmdModule, cmdPunish, cmdThresh, cmdWin].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onCopy?.(cmd)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#060609] px-3 py-1.5 font-mono-tech text-[11px] text-[#fecdd3] hover:border-[#fb7185]/45 hover:text-white transition-colors cursor-pointer"
            >
              <span className="truncate">{cmd}</span>
              <Copy className="h-3 w-3 shrink-0 opacity-65" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
