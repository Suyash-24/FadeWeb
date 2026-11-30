import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Headphones,
  Lock,
  Mic,
  ShieldAlert,
  Sparkles,
  Terminal,
  Ticket,
  Users,
  Zap,
} from 'lucide-react';

const FALLBACK_NODES = [
  {
    name: 'Vanity Hubs',
    stat: '48K+ members',
    sub: 'Trigger rooms · crown control',
    cmd: '/tempvoice',
    theme: 'obsidian',
    icon: Users,
  },
  {
    name: 'Security Ops',
    stat: '11ms quarantine',
    sub: 'Zero-trust raid intercept',
    cmd: 'f!antinuke',
    theme: 'crimson',
    icon: ShieldAlert,
  },
  {
    name: 'Voice Clubs',
    stat: '384kbps Opus',
    sub: 'Private spatial audio lounges',
    cmd: '/room lock',
    theme: 'porcelain',
    icon: Mic,
  },
  {
    name: 'Dev Servers',
    stat: 'Vector Q&A',
    sub: 'Live channel citations',
    cmd: '/askai',
    theme: 'obsidian',
    icon: Terminal,
  },
  {
    name: 'Music Lounges',
    stat: '320kbps FLAC',
    sub: 'Spotify sync · 8D filters',
    cmd: '/play 8d',
    theme: 'porcelain',
    icon: Headphones,
  },
  {
    name: 'Support Desks',
    stat: 'Ticket triage',
    sub: 'Transcript & staff routing',
    cmd: 'f!ticket',
    theme: 'crimson',
    icon: Ticket,
  },
  {
    name: 'Creator Tiers',
    stat: 'Role perks',
    sub: 'Custom hex & icon claims',
    cmd: '/claim',
    theme: 'obsidian',
    icon: Sparkles,
  },
  {
    name: 'AI Research',
    stat: 'pgvector 1536d',
    sub: 'Semantic guild memory',
    cmd: '/index',
    theme: 'porcelain',
    icon: Cpu,
  },
  {
    name: 'Esports Orgs',
    stat: 'Anti-raid shield',
    sub: 'Snapshot auto-recovery',
    cmd: 'f!antiraid',
    theme: 'crimson',
    icon: Zap,
  },
  {
    name: 'Private Guilds',
    stat: 'Honeypot trap',
    sub: 'Trapwire rogue quarantine',
    cmd: '/trapwire',
    theme: 'obsidian',
    icon: Lock,
  },
];

const THEMES = ['obsidian', 'porcelain', 'crimson'];

function formatCompact(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString();
}

function resolveGuildIconUrl(guild) {
  const raw = guild.icon || guild.icon_url || guild.iconUrl || guild.avatar;
  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('https://cdn.discordapp.com/')) {
      return trimmed;
    }
    // Support raw Discord icon hash when strict snowflake guild.id is provided
    if (
      typeof guild.id === 'string' &&
      /^\d{15,22}$/.test(guild.id) &&
      /^(a_)?[a-f0-9]{16,64}$/i.test(trimmed)
    ) {
      const ext = trimmed.startsWith('a_') ? 'gif' : 'webp';
      return `https://cdn.discordapp.com/icons/${guild.id}/${trimmed}.${ext}?size=128`;
    }
  }
  return null;
}

function sanitizeDiscordInvite(rawInvite, rawVanity) {
  if (typeof rawInvite === 'string' && rawInvite.trim()) {
    try {
      const parsed = new URL(rawInvite.trim());
      if (
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'discord.gg' || parsed.hostname === 'discord.com')
      ) {
        return parsed.toString();
      }
    } catch {
      return '';
    }
  }
  if (typeof rawVanity === 'string') {
    const slug = rawVanity.trim().replace(/^https?:\/\/(discord\.gg|discord\.com\/invite)\//i, '').replace(/^discord\.gg\//i, '');
    if (/^[a-zA-Z0-9-]{2,64}$/.test(slug)) {
      return `https://discord.gg/${slug}`;
    }
  }
  return '';
}

function buildWheelNodes(featuredServers) {
  const valid = Array.isArray(featuredServers)
    ? featuredServers.filter((g) => g && typeof g.name === 'string' && g.name.trim())
    : [];

  if (valid.length === 0) return FALLBACK_NODES;

  // Populate 10 (or up to 12) symmetrical slots from real bot-updated guilds
  const slotCount = valid.length >= 11 ? Math.min(12, valid.length) : 10;
  const items = [];
  for (let i = 0; i < slotCount; i++) {
    const g = valid[i % valid.length];
    const membersNum = g.members ?? g.member_count ?? g.memberCount;
    const onlineNum = g.online ?? g.online_count ?? g.presence_count;

    let stat = g.stat || '';
    if (!stat) {
      if (typeof membersNum === 'number') {
        stat =
          typeof onlineNum === 'number'
            ? `${formatCompact(onlineNum)} online · ${formatCompact(membersNum)}`
            : `${formatCompact(membersNum)} members`;
      } else {
        stat = 'Verified Guild';
      }
    }

    const rawVanity = typeof g.vanity === 'string' ? g.vanity.replace(/^https?:\/\//i, '') : '';
    const safeVanity = /^[a-zA-Z0-9-]{2,64}$/.test(rawVanity.replace(/^discord\.gg\//i, ''))
      ? (rawVanity.startsWith('discord.gg/') ? rawVanity : `discord.gg/${rawVanity}`)
      : '';
    const sub = g.subtitle || g.description || g.category || safeVanity || 'Active Fade Guild';
    const cmd = g.badge || g.module || g.tag || g.cmd || (g.boost_tier ? `Boost Lvl ${g.boost_tier}` : 'Live Server');
    const invite = sanitizeDiscordInvite(g.invite || g.invite_url || g.url, g.vanity);

    items.push({
      key: `${g.id || g.name}-${i}`,
      name: g.name.trim(),
      stat,
      sub,
      cmd,
      iconUrl: resolveGuildIconUrl(g),
      icon: Users,
      invite,
      theme: g.theme && THEMES.includes(g.theme) ? g.theme : THEMES[i % THEMES.length],
    });
  }
  return items;
}

function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function CommunityCard({ node }) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [node.iconUrl]);
  const Icon = node.icon || Users;
  const isPorcelain = node.theme === 'porcelain';
  const isCrimson = node.theme === 'crimson';

  const cardSurface = isPorcelain
    ? 'bg-white text-zinc-950 border-zinc-900/[0.09] shadow-[0_24px_58px_rgba(9,9,11,0.10),inset_0_1px_0_#ffffff]'
    : isCrimson
      ? 'bg-gradient-to-br from-[#23090f] via-[#13070b] to-[#090608] text-white border-[#fb7185]/25 shadow-[0_24px_60px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(253,164,175,0.18)]'
      : 'bg-[#09090d] text-white border-white/[0.12] shadow-[0_24px_60px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(255,255,255,0.14)]';

  const iconFrame = isPorcelain
    ? 'border-zinc-200 bg-zinc-100 text-[#a31c29]'
    : isCrimson
      ? 'border-[#fb7185]/25 bg-[#a31c29]/25 text-[#fda4af]'
      : 'border-white/[0.12] bg-white/[0.06] text-[#fda4af]';

  const chipStyle = isPorcelain
    ? 'border-zinc-200/90 bg-zinc-100/90 text-zinc-700'
    : isCrimson
      ? 'border-[#fb7185]/25 bg-[#a31c29]/20 text-[#fecdd3]'
      : 'border-white/[0.1] bg-white/[0.06] text-zinc-300';

  const hairline = isPorcelain ? 'border-zinc-900/[0.07]' : 'border-white/[0.08]';
  const subText = isPorcelain ? 'text-zinc-500' : 'text-zinc-400';

  const inner = (
    <div
      className={`group relative flex h-[186px] w-[204px] sm:h-[212px] sm:w-[232px] flex-col justify-between overflow-hidden rounded-[24px] border p-4 sm:p-5 text-left transition-transform duration-300 hover:-translate-y-1 ${cardSurface}`}
    >
      {/* Top Row: Real Server Avatar / Emblem + Module/Badge Pill */}
      <div className="flex items-center justify-between gap-2">
        {node.iconUrl && !imgErr ? (
          <img
            src={node.iconUrl}
            alt={node.name}
            loading="lazy"
            onError={() => setImgErr(true)}
            className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl border object-cover ${
              isPorcelain ? 'border-zinc-200' : 'border-white/15'
            }`}
          />
        ) : (
          <span
            className={`grid h-9 w-9 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-xl border ${iconFrame}`}
          >
            {node.iconUrl ? (
              <span className="font-display text-[12px] tracking-tight">{getInitials(node.name)}</span>
            ) : (
              <Icon className="h-4 w-4" />
            )}
          </span>
        )}

        <span
          className={`max-w-[116px] truncate rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.04em] ${chipStyle}`}
        >
          {node.cmd}
        </span>
      </div>

      {/* Middle Subtle Architectural Detail */}
      <div className={`border-y py-2 font-mono-tech text-[10.5px] truncate ${hairline} ${subText}`}>
        {node.sub}
      </div>

      {/* Bottom Row: Server Name + Live Member Status */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-display truncate text-[16.5px] sm:text-[18px] leading-tight tracking-[-0.025em]">
            {node.name}
          </p>
          {node.invite && (
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          )}
        </div>
        <div className={`mt-1.5 flex items-center gap-1.5 text-[11.5px] ${subText}`}>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(74,222,128,0.65)]" />
          <span className="truncate">{node.stat}</span>
        </div>
      </div>
    </div>
  );

  if (node.invite) {
    return (
      <a href={node.invite} target="_blank" rel="noopener noreferrer" className="block">
        {inner}
      </a>
    );
  }

  return inner;
}

export default function CommunityWheelSection({
  servers = 104,
  featuredServers = [],
  members = 0,
}) {
  const secRef = useRef(null);
  const wheelRef = useRef(null);
  const headRef = useRef(null);
  const hoveringRef = useRef(false);

  const [radiusPx, setRadiusPx] = useState(560);

  const nodes = useMemo(() => buildWheelNodes(featuredServers), [featuredServers]);
  const hasRealServers = Array.isArray(featuredServers) && featuredServers.some((g) => g && g.name);

  useEffect(() => {
    const updateRadius = () => {
      setRadiusPx(window.innerWidth < 768 ? 420 : 560);
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    const head = headRef.current;
    if (!sec || !head) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) head.classList.add('in-view');
        });
      },
      { threshold: 0.16 }
    );
    io.observe(head);

    let angle = 0;
    let lastY = window.scrollY;
    let scrollMomentum = 0;
    let speedFactor = 1;
    let raf = 0;

    const tick = () => {
      const currY = window.scrollY;
      const dy = currY - lastY;
      lastY = currY;
      scrollMomentum = scrollMomentum * 0.9 + Math.min(18, Math.max(-18, dy * 0.14));

      // Gently slow spin while user hovers a server card so it's effortless to inspect/click
      const targetSpeed = hoveringRef.current ? 0.16 : 1;
      speedFactor += (targetSpeed - speedFactor) * 0.08;

      angle = (angle + 0.048 * speedFactor + scrollMomentum * 0.32) % 360;
      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="communities"
      ref={secRef}
      data-nav-tone="light"
      className="relative overflow-hidden bg-[#f6f6f9] pt-24 text-zinc-950 sm:pt-32"
    >
      {/* Subtle Porcelain Ambient Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 62%, rgba(163, 28, 41, 0.055) 0%, transparent 72%)',
        }}
      />

      {/* Clean Editorial Header */}
      <div
        ref={headRef}
        className="relative z-10 mx-auto max-w-[64rem] px-5 text-center sm:px-8"
      >
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#a31c29]">
          {hasRealServers
            ? `Live Guilds · ${servers} Communities${
                members > 0 ? ` · ${formatCompact(members)} Members` : ''
              }`
            : `Built For Every Server Format · ${servers}+ Active`}
        </p>

        <h2 className="font-display mt-4 text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.96] tracking-[-0.045em] text-zinc-950">
          <span className="line-mask">
            <span className="line-rise">Trusted by communities</span>
          </span>
          <span className="line-mask">
            <span className="line-rise text-zinc-500" style={{ transitionDelay: '90ms' }}>
              that refuse downtime.
            </span>
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-[42ch] text-[15px] leading-[1.6] text-zinc-600">
          From flagship creator servers to technical communities — Fade adapts cleanly
          around how your channels, roles, and voice hubs operate.
        </p>
      </div>

      {/* Unclipped Orbital Hardware-Plate Card Wheel */}
      <div
        onMouseEnter={() => {
          hoveringRef.current = true;
        }}
        onMouseLeave={() => {
          hoveringRef.current = false;
        }}
        className="relative mx-auto mt-10 h-[430px] w-full overflow-hidden sm:mt-12 sm:h-[510px]"
      >
        {/* Top offset (>= cardHalfHeight + 28px) prevents top cards from ever being cut */}
        <div
          className="absolute left-1/2 top-[132px] sm:top-[144px] -translate-x-1/2"
          style={{ width: `${radiusPx * 2}px`, height: `${radiusPx * 2}px` }}
        >
          <div ref={wheelRef} className="relative h-full w-full will-change-transform">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[68px] rounded-full border border-zinc-900/[0.08]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[145px] rounded-full border border-dashed border-[#a31c29]/20"
            />

            {nodes.map((node, idx) => {
              const deg = (360 / nodes.length) * idx;
              const rad = ((deg - 90) * Math.PI) / 180;
              const x = radiusPx + Math.cos(rad) * radiusPx;
              const y = radiusPx + Math.sin(rad) * radiusPx;

              return (
                <div
                  key={node.key || node.name}
                  className="absolute"
                  style={{
                    left: `${x.toFixed(1)}px`,
                    top: `${y.toFixed(1)}px`,
                    transform: `translate(-50%, -50%) rotate(${deg}deg)`,
                  }}
                >
                  <CommunityCard node={node} />
                </div>
              );
            })}
          </div>
        </div>

        {/* 2-Layer Progressive Horizon Blur dissolving smoothly into dark footer */}
        <div
          aria-hidden="true"
          className="wheel-blur-1 pointer-events-none absolute inset-x-0 bottom-0 h-[155px]"
        />
        <div
          aria-hidden="true"
          className="wheel-blur-2 pointer-events-none absolute inset-x-0 bottom-0 h-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(246,246,249,0) 0%, rgba(10,10,14,0.68) 64%, #050507 100%)',
          }}
        />
      </div>
    </section>
  );
}
