import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Copy, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { HARDENING_CHECKLIST } from './data';

const EASE = [0.22, 1, 0.36, 1];

export default function RoleSimulatorSection({ onCopyCmd }) {
  const [fadeElevated, setFadeElevated] = useState(true);
  const [fakePermsEnabled, setFakePermsEnabled] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState(() => ({
    'step-role': true,
    'step-nuke': false,
    'step-automod': false,
    'step-logs': false,
  }));

  const roleStack = useMemo(() => {
    const owner = {
      id: 'owner',
      name: '@Owner',
      meta: 'Discord server owner · immutable',
      isBot: false,
    };
    const fadeRole = {
      id: 'fade',
      name: 'fade [Bot]',
      meta: fadeElevated
        ? 'Protected ceiling · oversees Admin & Mod'
        : 'Trapped below staff roles · restricted',
      isBot: true,
    };
    const admin = {
      id: 'admin',
      name: '@Admin',
      meta: fadeElevated ? 'Supervised by 11ms Antinuke' : 'Sits ABOVE fade — bypasses quarantine',
      isBot: false,
    };
    const mod = {
      id: 'mod',
      name: '@Moderator',
      meta: fakePermsEnabled
        ? 'Fake Permissions active (/fakeperms grant)'
        : 'Uses native Discord Ban / Manage Roles',
      isBot: false,
    };
    const members = {
      id: 'everyone',
      name: '@everyone',
      meta: 'AutoMod + Trapwire protected',
      isBot: false,
    };

    return fadeElevated
      ? [owner, fadeRole, admin, mod, members]
      : [owner, admin, mod, fadeRole, members];
  }, [fadeElevated, fakePermsEnabled]);

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;
  const pct = Math.round((completedCount / HARDENING_CHECKLIST.length) * 100);

  const toggleStep = (id) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="simulator"
      data-nav-tone="dark"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#07070a] py-20 text-white sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-[82rem] px-5 sm:px-10">
        {/* Masked Header Reveal on Scroll */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-10 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-zinc-500">
              03 / Interactive Permission Lab
            </p>
            <h2 className="font-display mt-3 text-[clamp(2.2rem,4.5vw,3.7rem)] leading-[0.95] tracking-[-0.045em] text-white">
              Role hierarchy, <span className="text-zinc-500">tested live.</span>
            </h2>
          </div>
          <p className="max-w-[30rem] text-[14.5px] leading-[1.6] text-zinc-400">
            See why placing <code className="font-mono-tech text-[#fda4af]">@fade</code> near the top
            with scoped <code className="font-mono-tech text-[#fda4af]">/fakeperms</code> stops rogue
            staff nukes in ~11ms without handing out native Discord Ban permissions.
          </p>
        </motion.div>

        {/* Dual Architectural Panel Counter-Slide */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:items-stretch">
          {/* Left: Live Discord Role Stack Sandbox */}
          <motion.div
            initial={{ opacity: 0, x: -32, y: 18 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.22 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col justify-between rounded-[22px] border border-white/[0.1] bg-[#0b0b10] p-5 sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                  Server Settings · Roles
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFadeElevated((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                      fadeElevated
                        ? 'border-white/20 bg-white/[0.06] text-white hover:border-white/35'
                        : 'border-[#fb7185]/45 bg-[#a31c29]/20 text-[#fecdd3]'
                    }`}
                  >
                    {fadeElevated ? (
                      <>
                        <ArrowDown className="h-3 w-3" />
                        <span>Test low placement</span>
                      </>
                    ) : (
                      <>
                        <ArrowUp className="h-3 w-3" />
                        <span>Lift @fade to top</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFakePermsEnabled((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                      fakePermsEnabled
                        ? 'border-white/25 bg-white text-zinc-950 font-medium'
                        : 'border-white/15 bg-transparent text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Lock className="h-3 w-3" />
                    <span>Fake Perms: {fakePermsEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              {/* Animated Role Stack */}
              <div className="mt-5 space-y-2">
                {roleStack.map((role, index) => {
                  const danger = role.isBot && !fadeElevated;
                  const highlighted = role.isBot && fadeElevated;
                  return (
                    <motion.div
                      key={role.id}
                      layout
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      className={`relative flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        highlighted
                          ? 'border-[#fb7185]/40 bg-[#150a0e]'
                          : danger
                            ? 'border-amber-400/35 bg-amber-500/[0.07]'
                            : 'border-white/[0.07] bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="font-mono-tech text-[10.5px] text-zinc-600 w-4">
                          0{index + 1}
                        </span>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            role.isBot
                              ? fadeElevated
                                ? 'bg-[#e11d48]'
                                : 'bg-amber-400'
                              : 'bg-zinc-600'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tech text-[13px] font-medium text-white">
                              {role.name}
                            </span>
                            {role.isBot && (
                              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-200">
                                APP
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[12px] text-zinc-500">{role.meta}</div>
                        </div>
                      </div>

                      {role.isBot && (
                        <button
                          type="button"
                          onClick={() => setFadeElevated((v) => !v)}
                          title={fadeElevated ? 'Move down to test' : 'Move above Admin'}
                          className="shrink-0 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono-tech text-[10px] text-zinc-200 hover:bg-white/[0.12] cursor-pointer"
                        >
                          {fadeElevated ? 'Move ↓' : 'Lift ↑'}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Restrained Hairline Diagnostic Status */}
            <div
              className={`mt-5 flex items-start gap-3 rounded-xl border p-4 ${
                fadeElevated
                  ? 'border-white/[0.1] bg-white/[0.03]'
                  : 'border-[#fb7185]/35 bg-[#a31c29]/12'
              }`}
            >
              {fadeElevated ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#fda4af]" />
              )}
              <div className="text-[13px] leading-relaxed">
                <div className="font-medium text-white">
                  {fadeElevated
                    ? 'Antinuke authority verified (~11ms intercept active)'
                    : 'Blocked by Discord hierarchy — staff sits above @fade'}
                </div>
                <p className="mt-0.5 text-zinc-400">
                  {fadeElevated
                    ? fakePermsEnabled
                      ? 'Fade can strip compromised @Admin & @Moderator roles instantly, and moderators never hold native Discord Ban perms.'
                      : 'Fade protects roles beneath it. Toggle Fake Perms ON to keep native Discord Ban off moderators.'
                    : 'Discord prevents bots from stripping roles above their own ceiling. Lift @fade above @Admin.'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right: 10-Second Hardening Checklist Counter-Slide */}
          <motion.div
            initial={{ opacity: 0, x: 32, y: 18 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.22 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            className="flex flex-col justify-between rounded-[22px] border border-white/[0.1] bg-[#0b0b10] p-5 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                  10-Second Hardening Sequence
                </div>
                <div className="font-mono-tech text-[11.5px] font-medium text-zinc-300">
                  {completedCount} / {HARDENING_CHECKLIST.length} complete
                </div>
              </div>

              <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  className="h-full bg-[#e11d48]"
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.3, ease: EASE }}
                />
              </div>

              <div className="mt-6 space-y-2.5">
                {HARDENING_CHECKLIST.map((step, idx) => {
                  const done = !!checkedSteps[step.id];
                  const isCommand = step.cmd.startsWith('/');
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.45, delay: 0.1 + idx * 0.06, ease: EASE }}
                      className={`rounded-xl border p-4 transition-colors ${
                        done
                          ? 'border-white/[0.14] bg-white/[0.035]'
                          : 'border-white/[0.07] bg-transparent hover:border-white/[0.12]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleStep(step.id)}
                          className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border transition-colors ${
                              done
                                ? 'border-white bg-white text-zinc-950'
                                : 'border-white/25 bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <div>
                            <div className="text-[14px] font-medium text-white">
                              <span className="mr-2 font-mono-tech text-[11px] text-zinc-500">
                                0{idx + 1}
                              </span>
                              {step.label}
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-500">
                              {step.hint}
                            </p>
                          </div>
                        </button>

                        {isCommand ? (
                          <button
                            type="button"
                            onClick={() => onCopyCmd(step.cmd)}
                            title={`Copy ${step.cmd}`}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-2.5 py-1.5 font-mono-tech text-[11px] text-zinc-200 hover:border-white/35 hover:text-white transition-colors cursor-pointer"
                          >
                            <span>{step.cmd}</span>
                            <Copy className="h-3 w-3 opacity-60" />
                          </button>
                        ) : (
                          <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.02] px-2.5 py-1.5 font-mono-tech text-[11px] text-zinc-500">
                            {step.cmd}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4 text-[12px] text-zinc-500">
              <span>All steps stay 100% free — no license key needed.</span>
              <button
                type="button"
                onClick={() =>
                  setCheckedSteps({
                    'step-role': true,
                    'step-nuke': true,
                    'step-automod': true,
                    'step-logs': true,
                  })
                }
                className="font-mono-tech text-[11px] text-zinc-300 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Mark all complete
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
