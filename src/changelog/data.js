export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';

export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

export const KIND_FILTERS = [
  { id: 'all', label: 'All Changes', dot: '' },
  { id: 'new', label: 'New', dot: '#34d399' },
  { id: 'improved', label: 'Improved', dot: '#a78bfa' },
  { id: 'security', label: 'Security', dot: '#fbbf24' },
  { id: 'fixed', label: 'Fixed', dot: '#fb7185' },
];

export const RELEASES = [
  {
    version: '2.6.0',
    tag: 'LATEST',
    commit: 'd3fd3f3',
    date: '2026-11-27',
    dateLabel: 'Nov 27, 2026',
    title: 'Unified Command Architecture',
    summary:
      'Completed Phases 1–12 uniting scattered modules into intuitive slash command trees across voice, AI, moderation, utilities, economy, and social.',
    changes: [
      {
        kind: 'new',
        title: 'Phase 12: Unified /vc, /scrapbook & Ticket Parity',
        desc: 'Merged standalone TempVoice flows under /vc, activated /scrapbook channel memories, and finalized giveaway & intake ticket parity.',
        link: { label: 'TempVoice Docs', href: 'docs#tempvoice' },
      },
      {
        kind: 'new',
        title: 'Unified /ai, /fun, /social & /utility Suites',
        desc: 'Consolidated 20 utility modules under /utility, 11 games under /fun, and Server Brain + aicard + Spotify sessions under /ai.',
        link: { label: 'Browse Commands', href: 'commands#ai' },
      },
      {
        kind: 'improved',
        title: 'Moderation, Economy, Leveling & Stats Consolidation',
        desc: 'Grouped 36 moderation tools into /moderation alongside clean /economy, /leveling, and /stats trees with slash & prefix parity.',
        link: { label: 'Moderation Docs', href: 'docs#moderation' },
      },
      {
        kind: 'fixed',
        title: 'Hardened /roles color Guard & Vanity Naming',
        desc: 'Rejected elevated or dangerous existing roles during /roles color palette setup and standardized /vanityrole across slash & prefix.',
      },
    ],
  },
  {
    version: '2.5.1',
    tag: 'HOTFIX',
    commit: '573ebfe',
    date: '2026-11-26',
    dateLabel: 'Nov 26, 2026',
    title: 'MessageContent & Config Split',
    summary:
      'Activated approved MessageContent gateway intent, separated deep configuration categories out of /server, and aligned Components v2 card payloads.',
    changes: [
      {
        kind: 'new',
        title: 'MessageContent Gateway & /roles color Swatch Canvas',
        desc: 'Enabled full MessageContent prefix intent alongside persistent self-serve /roles color panels rendered with @napi-rs/canvas swatches.',
        link: { label: 'Roles & Colors', href: 'docs#roles-colors' },
      },
      {
        kind: 'improved',
        title: 'Standalone Category Split & Trim (/server)',
        desc: 'Kept 8 large config modules standalone while focusing /server to 11 crisp subcommands across core guild preferences.',
      },
      {
        kind: 'security',
        title: 'Zero-Trust Antinuke Quarantine Enforcement',
        desc: 'Replaced custom quarantine roles with Fade-managed zero-trust lockdown and blocked dangerous role grants on birthdays & reaction roles.',
        link: { label: 'Antinuke v2', href: 'docs#antinuke' },
      },
      {
        kind: 'fixed',
        title: 'IsComponentsV2 Card Flags & @Fade Mention Guards',
        desc: 'Standardized Components v2 flags across interactive modules and hardened @Fade mention parsing plus fakeperms command aliases.',
      },
    ],
  },
  {
    version: '2.5.0',
    tag: 'OPEN ACCESS',
    commit: 'f490011',
    date: '2026-11-25',
    dateLabel: 'Nov 25, 2026',
    title: 'Open Access & Phase 1–2',
    summary:
      'Unlocked all Plus & Pro features for every Discord server free of charge and kicked off the 36-command moderation & server unification passes.',
    changes: [
      {
        kind: 'new',
        title: 'Everything Unlocked Free for Every Guild',
        desc: 'Removed paywall restrictions across Antinuke v2 modules, Server Brain pgvector AI, TempVoice controls, and lossless music filters.',
        link: { label: 'Open Access Policy', href: 'docs#open-access' },
      },
      {
        kind: 'improved',
        title: 'Moderation & Server Config Phase 1–2 Merge',
        desc: 'United 36 moderation tools under /moderation and consolidated 19 core guild configuration hooks cleanly.',
      },
      {
        kind: 'fixed',
        title: 'Bot Mention Strip & Replied Target Resolution',
        desc: 'Ignored leading @Bot mention triggers inside roleplay, avatar, and /runcode prefix invocations with accurate reply fallback.',
      },
    ],
  },
  {
    version: '2.4.0',
    tag: 'INTERFACE',
    commit: 'a5f8e1b',
    date: '2026-11-15',
    dateLabel: 'Nov 15, 2026',
    title: '4-Level Help & Action Suite',
    summary:
      'Redesigned /help with full 4-level category drill-downs, rotating dark cosmos banners, and expanded standalone roleplay commands.',
    changes: [
      {
        kind: 'new',
        title: '4-Level Interactive /help & Prefix f!help Parity',
        desc: 'Built interactive category buttons, command & subcommand select menus, compact syntax tags, and 45 rotating starry-night help banners.',
      },
      {
        kind: 'new',
        title: 'Standalone Roleplay Actions & Fallback Media Mapping',
        desc: 'Added /punch, /shoot, /kick, /tickle, /feed, and /baka commands with resilient API mapping and verified fallback GIFs.',
      },
      {
        kind: 'improved',
        title: 'Custom Application Category Header Emojis',
        desc: 'Refined category visual hierarchy inside Discord embeds and Components v2 containers with clean spacing.',
      },
      {
        kind: 'fixed',
        title: 'Discord 100-Command Registration Budget Fix',
        desc: 'Trimmed top-level slash count to 94 commands so /color setup and core utilities register cleanly without hitting Discord API limits.',
      },
    ],
  },
  {
    version: '2.3.0',
    tag: 'AI ENGINE',
    commit: '9bede69',
    date: '2026-11-04',
    dateLabel: 'Nov 04, 2026',
    title: 'Server Brain & Modal /aicard',
    summary:
      'Introduced modal-based AI card studio generation, stricter channel safety boundaries inside /aisetup, and expanded leveling options.',
    changes: [
      {
        kind: 'new',
        title: 'Modal-Powered /aicard Custom Generator',
        desc: 'Upgraded /aicard to use native Discord modals accepting prompts up to 4,000 characters with instant multi-regeneration buttons.',
      },
      {
        kind: 'security',
        title: '/aisetup Admin & Mention Sanitization Guards',
        desc: 'Enforced runtime admin permissions, blocked external invite links and mass mentions, and restricted setup actions strictly to the target guild.',
        link: { label: 'Server Brain Docs', href: 'docs#ai-memory' },
      },
      {
        kind: 'improved',
        title: 'Smart Channel Resolver & Richer Leveling Controls',
        desc: 'Added support for channel mentions, raw IDs, and fuzzy #names alongside configurable XP rates, cooldowns, and custom rank announcements.',
      },
      {
        kind: 'fixed',
        title: 'Stateless Ephemeral Regeneration Session Routing',
        desc: 'Migrated AI card button interactions onto a persistent global session handler so multi-regen workflows never expire silently.',
      },
    ],
  },
  {
    version: '2.2.0',
    tag: 'AUDIO & CORE',
    commit: '728f770',
    date: '2026-10-16',
    dateLabel: 'Oct 16, 2026',
    title: 'Synced Lyrics & Audio Recovery',
    summary:
      'Integrated multi-provider live lyrics with clean pagination, Lavalink session self-healing, and resilient 24/7 voice recovery.',
    changes: [
      {
        kind: 'new',
        title: 'Multi-Source Lyrics + 10-Line Paginated Reader',
        desc: 'Paired Lavalink lyrics plugins with LRCLIB, Lyrics.ovh, and Genius fallbacks rendered cleanly in 10-line interactive pages.',
        link: { label: 'Music Docs', href: 'docs#music' },
      },
      {
        kind: 'improved',
        title: 'Resilient Voice Self-Healing & Keepalive Heartbeats',
        desc: 'Bypassed stale getPlayers search bottlenecks, enabled automatic WebSocket keepalives, and extended voice handshake tolerance to 60s.',
      },
      {
        kind: 'fixed',
        title: '24/7 Voice Rejoin Race & Clean Stale Cleanup',
        desc: 'Eliminated duplicate 24/7 reconnect loops on missing Lavalink sessions and automatically pruned stale voice records.',
      },
    ],
  },
  {
    version: '2.1.0',
    tag: 'FOUNDATION',
    commit: '8e41aa1',
    date: '2026-10-11',
    dateLabel: 'Oct 11, 2026',
    title: 'Console Telemetry & Failovers',
    summary:
      'Shipped structured color-coded runtime logging, automatic SoundCloud playback failovers, and global role hierarchy hardening.',
    changes: [
      {
        kind: 'new',
        title: 'Structured Module Logger & Visihost Blaze Lavalink Node',
        desc: 'Added timestamped, module-colored terminal logging with stack trace clarity and upgraded dedicated audio node routing.',
      },
      {
        kind: 'improved',
        title: 'SoundCloud Search & Playback Exception Failover',
        desc: 'Added automatic scsearch fallback whenever YouTube streams error or return empty results during autoplay.',
      },
      {
        kind: 'security',
        title: 'Global Dangerous Permission Verification Across Role Systems',
        desc: 'Closed automated privilege bypass vectors globally across vanity roles, server tags, and booster role assignments.',
      },
    ],
  },
];
