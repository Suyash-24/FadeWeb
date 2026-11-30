import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  RotateCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const STATUS_META = {
  online: { dot: 'bg-emerald-400', label: 'ONLINE' },
  idle: { dot: 'bg-amber-400', label: 'IDLE' },
  dnd: { dot: 'bg-rose-500', label: 'DND' },
  offline: { dot: 'bg-zinc-500', label: 'OFFLINE' },
};

function spotifyPct(spotify, nowMs) {
  if (!spotify?.timestamps?.start || !spotify?.timestamps?.end) return 0;
  const total = Math.max(1000, spotify.timestamps.end - spotify.timestamps.start);
  const elapsed = Math.min(total, Math.max(0, nowMs - spotify.timestamps.start));
  return Math.round((elapsed / total) * 100);
}

/**
 * 180-degree flippable 3D collector ID slab with verified Discord CDN avatars,
 * orbital HUD lock-on brackets on hover, pointer foil glare, and live Lanyard presence.
 */
export default function CollectorCard3D({
  member,
  profile,
  presence,
  hovered,
  onCopy,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [flipped, setFlipped] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [avatarFailed, setAvatarFailed] = useState(false);

  const dark = member.theme === 'dark';
  const spotify = presence?.listening_to_spotify ? presence.spotify : null;

  useEffect(() => {
    if (!spotify) return undefined;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [spotify]);

  const fb = member.fallback;
  const displayName = profile?.global_name || profile?.display_name || fb.globalName;
  const username = profile?.username || fb.username;

  // Support both avatar-cyan schema (`avatarUrl`, `bannerUrl`, `avatar_decoration`) and fallback CDN
  const liveAvatar = profile?.avatarUrl || profile?.avatarURL || null;
  const avatarUrl = avatarFailed
    ? `https://cdn.discordapp.com/embed/avatars/${dark ? '4' : '1'}.png`
    : liveAvatar || fb.avatar;

  useEffect(() => {
    setAvatarFailed(false);
  }, [liveAvatar]);

  const bannerUrl = profile?.bannerUrl || profile?.bannerURL || fb.banner;
  const decoAsset = profile?.avatar_decoration?.asset || profile?.avatar_decoration_data?.asset;
  const decorationUrl = decoAsset
    ? `https://cdn.discordapp.com/avatar-decoration-presets/${decoAsset}.png`
    : fb.decoration;

  const badges =
    profile?.badges?.length > 0
      ? profile.badges
      : profile?.public_flags_array?.length > 0
        ? profile.public_flags_array.map((f) => ({
            name: f
              .replace(/_/g, ' ')
              .toLowerCase()
              .replace(/^\w/, (c) => c.toUpperCase()),
          }))
        : fb.badges;

  const statusKey = presence?.discord_status || 'offline';
  const statusMeta = STATUS_META[statusKey] || STATUS_META.offline;
  const customActivity = presence?.activities?.find((a) => a.type === 4 || a.name);
  const trackPct = spotifyPct(spotify, nowMs);

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(r.width, 1);
    const py = (e.clientY - r.top) / Math.max(r.height, 1);
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  const handleCardSurfaceClick = (e) => {
    if (e.target.closest('a, button')) return;
    setFlipped((v) => !v);
  };

  const handleCopyId = () => {
    onCopy?.(member.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1500);
  };

  const shellSurface = dark
    ? 'border-white/[0.15] bg-[#0b0b12]/94 text-white shadow-[0_32px_90px_rgba(0,0,0,0.8)]'
    : 'border-zinc-900/[0.12] bg-white/96 text-zinc-950 shadow-[0_32px_90px_rgba(9,9,11,0.14)]';

  const glareBg = dark
    ? `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(225, 29, 72, 0.25), transparent 65%)`
    : `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(79, 70, 229, 0.16), transparent 65%)`;

  const bracketColor = dark ? 'border-[#e11d48]/70' : 'border-[#4f46e5]/65';

  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.94, rotateY: dark ? 14 : -14 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
      transition={{ duration: 0.85, delay: dark ? 0.18 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: '1300px' }}
      className="relative z-20 w-full max-w-[356px]"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      {/* Animated HUD Lock-On Corner Brackets when hovering this wing */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 z-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <span className={`absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 rounded-tl-xl ${bracketColor}`} />
        <span className={`absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 rounded-tr-xl ${bracketColor}`} />
        <span className={`absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 rounded-bl-xl ${bracketColor}`} />
        <span className={`absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 rounded-br-xl ${bracketColor}`} />
      </div>

      {/* 3D Tilt Outer Stage */}
      <div
        onClick={handleCardSurfaceClick}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(tilt.ry + (flipped ? 180 : 0)).toFixed(2)}deg)`,
          transformStyle: 'preserve-3d',
          transition: tilt.active
            ? 'transform 0.14s ease-out'
            : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative h-[430px] w-full cursor-pointer sm:h-[440px]"
      >
        {/* ── FRONT FACE ─────────────────────────────────────────────────── */}
        <article
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border backdrop-blur-xl ${shellSurface}`}
        >
          {/* Specular Foil Glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            style={{ opacity: tilt.active ? 1 : 0, background: glareBg }}
          />

          {/* Banner */}
          <div className="relative h-[106px] shrink-0 overflow-hidden bg-[#0e0e15]">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={`${displayName} Discord banner`}
                className="h-full w-full object-cover transition-transform duration-700"
                style={{ transform: hovered ? 'scale(1.04)' : 'scale(1)' }}
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: dark
                    ? 'radial-gradient(circle at 20% 25%, rgba(225,29,72,0.56), transparent 60%), linear-gradient(135deg, #09090d 0%, #1d0914 100%)'
                    : 'radial-gradient(circle at 80% 30%, rgba(79,70,229,0.30), transparent 60%), linear-gradient(135deg, #e4e4ec 0%, #f8f8fb 100%)',
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
            <div className="absolute top-3 left-4 right-4 flex items-center justify-between">
              <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.14em] text-zinc-200 backdrop-blur-md">
                {member.num} // {member.cardBadge.toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.1em] text-white backdrop-blur-md">
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                {statusMeta.label}
              </span>
            </div>
          </div>

          {/* Front Body */}
          <div className="relative z-10 flex flex-1 flex-col px-5 pb-5">
            {/* Avatar + Kinetic Aura + Decoration + Flip Trigger */}
            <div className="-mt-10 flex items-end justify-between">
              <div className="relative h-[80px] w-[80px]">
                {/* Soft rotating conic aura behind avatar on hover */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-1.5 rounded-full opacity-0 blur-md transition-opacity duration-500 ${
                    hovered ? 'opacity-75 animate-[spin_6s_linear_infinite]' : ''
                  }`}
                  style={{
                    background: `conic-gradient(from 0deg, ${member.accent}, transparent 60%, ${member.accent})`,
                  }}
                />
                <div
                  className={`relative h-full w-full rounded-full border-[3.5px] ${
                    dark ? 'border-[#0b0b12] bg-[#161622]' : 'border-white bg-zinc-200'
                  } shadow-xl`}
                >
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full rounded-full object-cover"
                  />
                  {decorationUrl && (
                    <img
                      src={decorationUrl}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-[10px] -left-[10px] h-[100px] w-[100px] max-w-none"
                    />
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFlipped(true)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tech text-[10.5px] transition-colors cursor-pointer ${
                  dark
                    ? 'border-white/15 bg-white/[0.06] text-zinc-300 hover:border-white/35 hover:text-white'
                    : 'border-zinc-900/12 bg-zinc-100 text-zinc-700 hover:border-zinc-950 hover:text-zinc-950'
                }`}
              >
                <RotateCw className="h-3 w-3" />
                <span>Specs</span>
              </button>
            </div>

            {/* Name + Role */}
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-[28px] leading-none tracking-[-0.04em]">
                  {displayName}
                </h2>
                <p
                  className={`mt-1 font-mono-tech text-[12px] ${
                    dark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  @{username}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 font-mono-tech text-[10.5px] font-medium ${
                  dark ? 'bg-white/[0.08] text-zinc-200' : 'bg-zinc-900/[0.06] text-zinc-800'
                }`}
              >
                {member.roleBadge}
              </span>
            </div>

            {/* Concise Bio */}
            <p
              className={`mt-2.5 text-[13px] leading-[1.55] ${
                dark ? 'text-zinc-400' : 'text-zinc-600'
              }`}
            >
              {member.bio}
            </p>

            {/* Live Spotify Spinning Vinyl or Presence Strip */}
            <div
              className={`mt-3.5 rounded-2xl border p-3 ${
                dark
                  ? 'border-white/[0.08] bg-white/[0.04]'
                  : 'border-zinc-900/[0.08] bg-[#f4f4f7]'
              }`}
            >
              {spotify ? (
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0">
                    {spotify.album_art_url ? (
                      <img
                        src={spotify.album_art_url}
                        alt={spotify.album}
                        className="h-full w-full animate-[spin_8s_linear_infinite] rounded-full object-cover ring-2 ring-emerald-400/50"
                      />
                    ) : (
                      <span className="block h-full w-full animate-[spin_8s_linear_infinite] rounded-full bg-emerald-500/20" />
                    )}
                    <span className="absolute inset-[14px] rounded-full bg-[#09090d] ring-1 ring-white/40" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-emerald-500">
                        Spotify Live
                      </span>
                      <span className="font-mono-tech text-[9.5px] opacity-55">{trackPct}%</span>
                    </div>
                    <p className="truncate text-[12.5px] font-semibold leading-tight">
                      {spotify.song}
                    </p>
                    <p className="truncate text-[11px] opacity-60">{spotify.artist}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                      dark ? 'bg-white/[0.08]' : 'bg-zinc-950 text-white'
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" style={{ color: member.accent }} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] opacity-55">
                      Discord Presence
                    </p>
                    <p className="truncate text-[12.5px] font-medium">
                      {customActivity
                        ? `${customActivity.emoji?.name ? `${customActivity.emoji.name} ` : ''}${
                            customActivity.state || customActivity.name
                          }`
                        : member.tagline}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Clean Action Bar */}
            <div className="mt-auto flex items-center gap-2 pt-3.5">
              <button
                type="button"
                onClick={handleCopyId}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                  dark
                    ? 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-white/35'
                    : 'border-zinc-900/15 bg-white text-zinc-800 hover:border-zinc-950'
                }`}
              >
                {copiedId ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedId ? 'Copied!' : 'Copy ID'}</span>
              </button>

              <a
                href={`https://discord.com/users/${member.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold transition-transform hover:scale-[1.02] ${
                  dark ? 'bg-white text-zinc-950' : 'bg-zinc-950 text-white'
                }`}
              >
                <span>Discord</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </article>

        {/* ── BACK FACE (180deg Flipped Specs) ──────────────────────────── */}
        <article
          style={{
            transform: 'rotateY(180deg)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border p-6 backdrop-blur-xl ${shellSurface}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            style={{ opacity: tilt.active ? 1 : 0, background: glareBg }}
          />

          <div className="relative z-10 flex items-center justify-between border-b border-current/10 pb-3.5">
            <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] opacity-75">
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: member.accent }} />
              <span>{displayName} // SPECS</span>
            </div>
            <button
              type="button"
              onClick={() => setFlipped(false)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tech text-[10.5px] transition-colors cursor-pointer ${
                dark
                  ? 'border-white/15 bg-white/[0.06] text-zinc-300 hover:text-white'
                  : 'border-zinc-900/12 bg-zinc-100 text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <RotateCw className="h-3 w-3" />
              <span>Front</span>
            </button>
          </div>

          <div className="relative z-10 my-auto space-y-5">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.15em] opacity-50">
                Snowflake Identifier
              </p>
              <button
                type="button"
                onClick={handleCopyId}
                className={`mt-1.5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 font-mono-tech text-[12px] cursor-pointer ${
                  dark ? 'border-white/10 bg-white/[0.04]' : 'border-zinc-900/10 bg-[#f4f4f7]'
                }`}
              >
                <span>{member.id}</span>
                {copiedId ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 opacity-60" />
                )}
              </button>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.15em] opacity-50">
                Primary Modules
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {member.chips.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 font-mono-tech text-[11px] transition-colors ${
                      dark
                        ? 'border-white/15 bg-white/[0.05] text-zinc-200 hover:bg-white hover:text-zinc-950'
                        : 'border-zinc-900/12 bg-[#f4f4f7] text-zinc-800 hover:bg-zinc-950 hover:text-white'
                    }`}
                  >
                    <span>{ch.label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>

            {badges?.length > 0 && (
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.15em] opacity-50">
                  Discord Badges
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {badges.map((badge) => (
                    <span
                      key={badge.name}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono-tech text-[10.5px] ${
                        dark ? 'bg-white/[0.07] text-zinc-300' : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {badge.iconUrl ? (
                        <img src={badge.iconUrl} alt="" className="h-3.5 w-3.5 object-contain" />
                      ) : (
                        <Sparkles className="h-2.5 w-2.5 opacity-60" />
                      )}
                      {badge.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a
            href={`https://discord.com/users/${member.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative z-10 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[12.5px] font-semibold transition-transform hover:scale-[1.02] ${
              dark ? 'bg-white text-zinc-950' : 'bg-zinc-950 text-white'
            }`}
          >
            <span>Open Full Discord Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </article>
      </div>
    </motion.div>
  );
}
