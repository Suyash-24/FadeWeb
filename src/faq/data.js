export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';
export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

export const FAQ_ITEMS = [
  {
    id: 'invite',
    ord: '01',
    c: 'Getting started',
    tag: 'Setup',
    q: 'How do I invite Fade to my server?',
    summary: 'Authorize Fade via Discord OAuth with Manage Server permission, then run initial setup.',
    commands: ['/setup automod', '/logs setall'],
    keywords: ['invite', 'add', 'oauth', 'install', 'join', 'authorize', 'server'],
    a: [
      `Press [Add to Discord](${INVITE_URL}) anywhere on this site. Pick your server on Discord's authorization screen — you will need the Manage Server permission there.`,
    ],
  },
  {
    id: 'free',
    ord: '02',
    c: 'Getting started',
    tag: 'Open Access',
    q: 'Is Fade free?',
    summary: 'All 23 modules — including Antinuke, VoiceMaster, 320k audio, and Server Brain AI — are unlocked free.',
    commands: ['/antinuke toggle', '/askai', '/play'],
    keywords: ['free', 'price', 'pricing', 'cost', 'pay', 'premium', 'paywall', 'paid', 'plan'],
    a: [
      'Yes. Right now all 23 modules — including 11ms Antinuke Firewall, VoiceMaster hubs, 320kbps lossless music, Server Brain pgvector AI, moderation, leveling, welcome cards, and economy — are unlocked completely free for every server.',
      'Core moderation, cases, audit logs, AutoMod, anti-raid, welcome canvases, tickets, starboard, and leveling remain 100% free forever with zero paywalls.',
    ],
  },
  {
    id: 'role-position',
    ord: '03',
    c: 'Getting started',
    tag: 'Hierarchy',
    q: "Where should Fade's role sit?",
    summary: 'Place Fade near the top of your server role hierarchy so Discord permits role stripping and quarantine.',
    commands: ['/antinuke toggle', '/setup automod', '/logs setall'],
    keywords: ['role', 'position', 'hierarchy', 'top', 'highest', 'permission', 'above'],
    a: [
      "Drag Fade's role near the top of your server role list so Discord allows it to moderate, strip compromised staff permissions, and protect roles beneath it.",
      'After that, enable `/antinuke toggle`, run `/setup automod`, and point `/logs setall` to a private staff channel.',
    ],
  },
  {
    id: 'slash-vs-prefix',
    ord: '04',
    c: 'Getting started',
    tag: 'Syntax',
    q: 'Slash commands or a prefix?',
    summary: 'Both work natively out of the box: standard Discord slash (/) commands and the f! prefix.',
    commands: ['f!antinuke', 'f!purge', '/help'],
    keywords: ['slash', 'prefix', 'f!', 'syntax', 'command', 'commands', 'text'],
    a: [
      'Both work out of the box. Fade runs full native slash commands (`/`) alongside the `f!` text prefix for quick staff actions like `f!antinuke` or `f!purge`.',
      'Inspect every command and subcommand interactively on the [Commands page](commands).',
    ],
  },
  {
    id: 'automod-antiraid',
    ord: '05',
    c: 'Security',
    tag: 'Defense',
    q: 'How do I set up AutoMod and Anti-Raid?',
    summary: 'Configure link filters, spam velocity rules, and join-surge lock gates inside Discord.',
    commands: ['/setup automod', '/antiraid'],
    keywords: ['automod', 'anti-raid', 'antiraid', 'raid', 'spam', 'links', 'filter', 'flood', 'threshold'],
    a: [
      'Run `/setup automod` inside Discord to toggle link filtering, spam rate detection, blacklists, and automatic escalation thresholds.',
      'For raid floods, configure `/antiraid`: set your joins-per-second trigger (`threshold`), enforcement action (`action`), and optional `accountage` or `avatarrequired` gates.',
    ],
  },
  {
    id: 'antinuke',
    ord: '06',
    c: 'Security',
    tag: '11ms Intercept',
    q: 'What does Antinuke protect against?',
    summary: 'Strips compromised executors and quarantines accounts within ~11ms across mass bans, role wipes, and webhooks.',
    commands: ['/antinuke toggle', '/antinuke trust', '/trapwire set'],
    keywords: ['antinuke', 'nuke', 'ban', 'webhook', 'vanity', 'channel', 'delete', 'quarantine', '11ms', 'trapwire'],
    a: [
      'Antinuke watches audit-log events in real time. Within ~11ms of an unauthorized mass ban, channel deletion, role sweep, webhook injection, or vanity change, Fade strips the executor roles and quarantines them automatically.',
      'Turn it on with `/antinuke toggle`, add trusted co-owners via `/antinuke trust`, and pair it with `/trapwire set` for instant honeypot channel detection.',
    ],
  },
  {
    id: 'fakeperms',
    ord: '07',
    c: 'Security',
    tag: 'Zero-Trust',
    q: 'What are fake permissions?',
    summary: 'Grant staff scoped Fade moderation powers without giving raw native Discord Ban or Admin perms.',
    commands: ['/fakeperms grant', '/fakeperms revoke'],
    keywords: ['fake', 'fakeperms', 'permissions', 'perms', 'mod', 'staff', 'compromise', 'zero-trust'],
    a: [
      "Fake permissions let moderators run Fade's moderation commands without holding native Discord Ban or Manage Roles permissions — limiting blast radius if a staff account is ever compromised.",
      'Assign scoped fake permissions per role cleanly with `/fakeperms grant`.',
    ],
  },
  {
    id: 'ai-and-audio',
    ord: '08',
    c: 'Systems & AI',
    tag: 'Audio & Vector',
    q: 'How do 320kbps Audio and Server Brain AI work?',
    summary: 'Isolated Rust FLAC audio engine paired with 1536-dim pgvector server memory & cited /askai.',
    commands: ['/play', '/spotify', '/memory scrape', '/askai'],
    keywords: ['music', 'audio', 'spotify', 'flac', '320k', '320kbps', 'ai', 'askai', 'memory', 'pgvector', 'vector', 'lyrics'],
    a: [
      'Music playback (`/play`, `/spotify`, `/filter`, `/lyrics`) runs on an isolated Rust audio stream supporting 320kbps FLAC output, synchronized lyrics, and 8D spatial filters.',
      'Server Brain AI indexes channel facts and docs via `/memory scrape` or `/memory add` into 1536-dim pgvector memory so `/askai` answers member questions with live citations — no API keys required.',
    ],
  },
  {
    id: 'logging',
    ord: '09',
    c: 'Community',
    tag: 'Audit',
    q: 'How do I send logs to a channel?',
    summary: 'Bind all server audit streams to a single staff log channel or route events separately.',
    commands: ['/logs setall', '/logs set', '/logs ignore'],
    keywords: ['log', 'logs', 'audit', 'channel', 'track', 'messages', 'voice', 'ignore'],
    a: [
      'Route everything into one staff channel with `/logs setall`, or split events individually using `/logs set` across messages, members, moderation, voice, and server updates.',
      'Silence noisy bots or channels anytime with `/logs ignore`.',
    ],
  },
  {
    id: 'economy',
    ord: '10',
    c: 'Community',
    tag: 'Shared State',
    q: 'How does the global economy work?',
    summary: 'Cross-server balances powered by /daily, /work, /deposit, plus local per-server /shop items.',
    commands: ['/daily', '/work', '/deposit', '/shop'],
    keywords: ['economy', 'coins', 'money', 'balance', 'shop', 'bank', 'daily', 'work', 'global'],
    a: [
      'Member balances follow users globally across every server running Fade via `/daily`, `/work`, `/balance`, and minigames — while `/deposit` protects coins in the bank.',
      'Server admins can create local `/shop` items that members unlock using their balance.',
    ],
  },
  {
    id: 'welcome-cards',
    ord: '11',
    c: 'Community',
    tag: 'Customization',
    q: 'Can I customize welcome cards?',
    summary: 'Build custom visual welcome and goodbye canvases directly inside Discord.',
    commands: ['/welcome build', '/goodbye build'],
    keywords: ['welcome', 'goodbye', 'card', 'cards', 'banner', 'greeting', 'embed', 'custom'],
    a: [
      'Yes. Open the interactive Discord card builder via `/welcome build` (and `/goodbye build`) to customize backgrounds, color palettes, embeds, scripts, and member variables.',
    ],
  },
  {
    id: 'help',
    ord: '12',
    c: 'Community',
    tag: 'Support',
    q: 'Where can I get direct help?',
    summary: 'Ask Fade developers & moderators live in Discord or read module documentation.',
    commands: ['/help'],
    keywords: ['help', 'support', 'discord', 'bug', 'contact', 'staff', 'issue', 'broken'],
    a: [
      `Hop into the [support server](${SUPPORT_URL}) to ask our team directly, or check the full module breakdown in the [Docs](docs) and [Commands](commands).`,
    ],
  },
];

export const TELEMETRY_STRIP = [
  {
    ord: '01',
    label: 'ZERO PAYWALL',
    value: '23 / 23 Modules',
    cat: 'Getting started',
    faqId: 'free',
  },
  {
    ord: '02',
    label: 'AUDIT INTERCEPT',
    value: '~11ms Shield',
    cat: 'Security',
    faqId: 'antinuke',
  },
  {
    ord: '03',
    label: 'AUDIO + VECTOR',
    value: '320k · 1536d AI',
    cat: 'Systems & AI',
    faqId: 'ai-and-audio',
  },
  {
    ord: '04',
    label: 'STAFF AUDIT',
    value: 'Dual / & f! Syntax',
    cat: 'Getting started',
    faqId: 'slash-vs-prefix',
  },
];

export const HERO_PRESETS = [
  { faqId: 'free', label: 'All 23 modules free?' },
  { faqId: 'antinuke', label: '11ms Antinuke shield' },
  { faqId: 'role-position', label: 'Role placement' },
  { faqId: 'fakeperms', label: 'Fake permissions' },
  { faqId: 'ai-and-audio', label: '320k FLAC & pgvector' },
];

export const HARDENING_CHECKLIST = [
  {
    id: 'step-role',
    label: 'Lift @fade near the top of Server Roles',
    hint: 'Required so Discord lets Fade strip compromised mods',
    cmd: 'Server Settings -> Roles',
  },
  {
    id: 'step-nuke',
    label: 'Arm real-time Antinuke intercept & trust co-owners',
    hint: 'Quarantines mass ban, role wipe, or webhook attacks in ~11ms',
    cmd: '/antinuke toggle',
  },
  {
    id: 'step-automod',
    label: 'Enable AutoMod & scoped staff Fake Permissions',
    hint: 'Keep native Ban/Admin off moderators while keeping workflows smooth',
    cmd: '/fakeperms grant',
  },
  {
    id: 'step-logs',
    label: 'Route staff audit events to a locked channel',
    hint: 'Every action, edit, and voice change stays traceable',
    cmd: '/logs setall',
  },
];

export function matchFaqByQuery(input) {
  const clean = input.trim().toLowerCase();
  if (!clean) return null;

  let best = null;
  let bestScore = 0;

  const tokens = clean.split(/\s+/).filter((w) => w.length > 1);
  for (const item of FAQ_ITEMS) {
    let score = 0;
    const hayQ = item.q.toLowerCase();
    const hayA = item.a.join(' ').toLowerCase();
    if (hayQ.includes(clean)) score += 12;
    for (const kw of item.keywords) {
      if (clean.includes(kw)) score += 6;
      else if (kw.includes(clean) && clean.length >= 3) score += 4;
    }
    for (const tok of tokens) {
      if (item.keywords.some((k) => k.includes(tok))) score += 4;
      if (hayQ.includes(tok)) score += 3;
      if (hayA.includes(tok)) score += 1.5;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return bestScore >= 3 ? best : null;
}
