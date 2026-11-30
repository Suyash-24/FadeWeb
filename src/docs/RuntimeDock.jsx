import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, Terminal } from 'lucide-react';
import ScriptPlayground from './ScriptPlayground';
import SecurityMatrixWidget from './SecurityMatrixWidget';
import { getStationDemo } from './data';

export default function RuntimeDock({
  activeStation,
  previewCmd,
  doneSteps,
  onToggleStep,
  onCopy,
}) {
  const mode =
    activeStation.id === 'getting-started'
      ? 'setup'
      : activeStation.id === 'customization' || activeStation.id === 'welcome-goodbye'
        ? 'script'
        : activeStation.id === 'antinuke'
          ? 'antinuke'
          : 'terminal';

  const demo = getStationDemo(activeStation.id, previewCmd);

  // Extract commands for quick-run inside terminal preview
  const quickCmds = [];
  for (const b of activeStation.blocks) {
    if (b.type === 'cmds') {
      for (const it of b.items) {
        quickCmds.push(it.cmd.split(/\s+\/\s+|\s+[<\[]/)[0].trim());
        if (quickCmds.length >= 4) break;
      }
    }
    if (quickCmds.length >= 4) break;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Terminal className="h-3 w-3 text-[#fda4af]" />
          <span>Context Runtime · {activeStation.title}</span>
        </span>
        <span className="text-zinc-600">{mode}</span>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'script' ? (
          <motion.div
            key="runtime-script"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ScriptPlayground
              onCopy={onCopy}
              defaultPresetId={
                activeStation.id === 'welcome-goodbye' ? 'welcome-card' : 'welcome-embed'
              }
            />
          </motion.div>
        ) : mode === 'antinuke' ? (
          <motion.div
            key="runtime-antinuke"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <SecurityMatrixWidget onCopy={onCopy} />
          </motion.div>
        ) : mode === 'setup' ? (
          <motion.div
            key="runtime-setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b0b10] p-5 text-white"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-zinc-400">
              <span>Hardening Progress</span>
              <span className="text-[#fda4af]">
                {[0, 1, 2, 3].filter((i) => !!doneSteps[`s${i}`]).length} / 4 Complete
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                { key: 's0', label: 'Raise @fade above @Admin & @Moderator', cmd: null },
                { key: 's1', label: 'Arm 11ms Antinuke & AutoMod filters', cmd: '/antinuke toggle enabled:true' },
                { key: 's2', label: 'Bind private staff audit logs channel', cmd: '/logs setall' },
                { key: 's3', label: 'Launch Welcome / Leveling / Server Brain AI', cmd: '/ai run' },
              ].map((row, idx) => {
                const done = !!doneSteps[row.key];
                return (
                  <div
                    key={row.key}
                    className={`rounded-xl border p-3 transition-colors ${
                      done
                        ? 'border-white/[0.14] bg-white/[0.04]'
                        : 'border-white/[0.07] bg-white/[0.015]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleStep?.(row.key)}
                      className="flex w-full items-start gap-3 text-left cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border text-[10px] font-mono-tech ${
                          done
                            ? 'border-white bg-white text-zinc-950'
                            : 'border-white/25 text-zinc-400'
                        }`}
                      >
                        {done ? <Check className="h-3 w-3" /> : idx + 1}
                      </span>
                      <span
                        className={`text-[13px] leading-snug ${
                          done ? 'text-zinc-500 line-through' : 'text-zinc-200'
                        }`}
                      >
                        {row.label}
                      </span>
                    </button>
                    {row.cmd && (
                      <button
                        type="button"
                        onClick={() => onCopy?.(row.cmd)}
                        className="mt-2 ml-8 inline-flex items-center gap-1.5 rounded border border-white/10 bg-[#060609] px-2.5 py-1 font-mono-tech text-[10.5px] text-[#fecdd3] hover:border-[#fb7185]/45 cursor-pointer"
                      >
                        <span>{row.cmd}</span>
                        <Copy className="h-2.5 w-2.5 opacity-60" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`runtime-${activeStation.id}-${demo.cmd}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b0b10] text-white"
          >
            {/* Simulated Discord Execution Prompt */}
            <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e0e15] px-4 py-3">
              <div className="min-w-0 font-mono-tech text-[12px] text-[#fda4af] truncate">
                {demo.cmd}
              </div>
              <button
                type="button"
                onClick={() => onCopy?.(demo.cmd)}
                className="inline-flex shrink-0 items-center gap-1 rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[10.5px] text-zinc-300 hover:text-white cursor-pointer"
              >
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </button>
            </div>

            {/* Simulated Bot Output Embed */}
            <div className="p-4">
              <div className="rounded-xl border border-white/[0.06] bg-[#14151b] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-[#1a0a0f] border border-white/15">
                    <img src="logo-dark.png" alt="" className="h-3 w-3 object-contain" />
                  </div>
                  <span className="text-[13px] font-semibold text-white">Fade</span>
                  <span className="rounded bg-[#5865f2] px-1 py-0.2 font-mono-tech text-[9px] font-bold uppercase text-white">
                    APP
                  </span>
                </div>

                <div
                  className="rounded-lg border border-white/[0.08] bg-[#1b1c23] p-3.5"
                  style={{ borderLeft: `4px solid ${demo.accent || '#e11d48'}` }}
                >
                  <div className="font-display text-[14.5px] text-white">{demo.title}</div>
                  <div className="mt-2 space-y-1.5 font-mono-tech text-[11.5px] leading-[1.55] text-zinc-300">
                    {demo.lines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                </div>
              </div>

              {quickCmds.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-500 mr-1">
                    Commands:
                  </span>
                  {quickCmds.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => onCopy?.(c)}
                      className="rounded border border-white/[0.09] bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10.5px] text-zinc-400 hover:border-white/25 hover:text-white cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

