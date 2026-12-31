// Curated 60-template catalog (Classic Embeds + Multi-block Components v2 cards)

export const TEMPLATE_CATEGORIES = [
  'All',
  'Welcome & Goodbye',
  'Rules & Governance',
  'Tickets & Support',
  'Roles & Perks',
  'Announcements & Patch',
  'Events & Giveaways',
  'Community & Info',
  'Minimal & Utility',
];

function v2Template(id, label, category, color, blocks) {
  return {
    id,
    label,
    category,
    tag: 'Card v2',
    state: {
      mode: 'card',
      content: '',
      color,
      url: '',
      authorName: '',
      authorIcon: '',
      authorUrl: '',
      title: '',
      description: '',
      thumbnail: '',
      image: '',
      footerText: '',
      footerIcon: '',
      timestamp: false,
      fields: [],
      buttons: [],
      blocks,
    },
  };
}

function embedTemplate(id, label, category, cfg) {
  return {
    id,
    label,
    category,
    tag: 'Embed',
    state: {
      mode: 'embed',
      content: cfg.content || '',
      color: cfg.color || '#e11d48',
      url: cfg.url || '',
      authorName: cfg.authorName || '',
      authorIcon: cfg.authorIcon || '',
      authorUrl: cfg.authorUrl || '',
      title: cfg.title || '',
      description: cfg.description || '',
      thumbnail: cfg.thumbnail || '',
      image: cfg.image || '',
      footerText: cfg.footerText || '',
      footerIcon: cfg.footerIcon || '',
      timestamp: Boolean(cfg.timestamp),
      fields: cfg.fields || [],
      buttons: cfg.buttons || [],
      blocks: [],
    },
  };
}

const bHead = (text) => ({ id: `${Math.random().toString(36).slice(2, 8)}`, type: 'heading', text });
const bTxt = (text) => ({ id: `${Math.random().toString(36).slice(2, 8)}`, type: 'text', text });
const bSep = (divider = true, spacing = 'sm') => ({ id: `${Math.random().toString(36).slice(2, 8)}`, type: 'separator', divider, spacing });
const bSecThumb = (text, thumbUrl = '{servericon}') => ({
  id: `${Math.random().toString(36).slice(2, 8)}`,
  type: 'section',
  text,
  accessoryType: 'thumb',
  thumbUrl,
  btnLabel: '',
  btnUrl: '',
});
const bSecBtn = (text, btnLabel, btnUrl) => ({
  id: `${Math.random().toString(36).slice(2, 8)}`,
  type: 'section',
  text,
  accessoryType: 'button',
  thumbUrl: '',
  btnLabel,
  btnUrl,
});
const bRow = (buttons) => ({
  id: `${Math.random().toString(36).slice(2, 8)}`,
  type: 'row',
  buttons: buttons.map(([label, url], idx) => ({ id: `rb-${idx}-${label.slice(0, 4)}`, label, url })),
});

export const ALL_TEMPLATES = [
  // ── 1. WELCOME & GOODBYE (8) ──────────────────────────────────────────────
  embedTemplate('welcome-pro', 'Welcome', 'Welcome & Goodbye', {
    content: 'Welcome {user} to **{server}**!',
    color: '#e11d48',
    authorName: '{server} · Member Arrival',
    authorIcon: '{servericon}',
    title: 'Welcome aboard, {user.name}',
    description:
      'Glad you found us in **{server}** — you are our **{ordinal}** member.\n\n> Read #rules and claim roles to unlock channels.\n-# Run /help anytime to explore Fade.',
    thumbnail: '{user.avatar}',
    footerText: 'User ID: {id} · {count} total members',
    footerIcon: '{servericon}',
    timestamp: true,
    fields: [
      { id: 'f1', name: 'Identity', value: '`{user.username}`', inline: true },
      { id: 'f2', name: 'Member No.', value: '**{ordinal}**', inline: true },
    ],
    buttons: [{ id: 'b1', label: 'Support Server', url: 'https://discord.gg/SmdUGNXjYv' }],
  }),

  v2Template('welcome-v2-card', 'Welcome V2 Pass', 'Welcome & Goodbye', '#e11d48', [
    bHead('Welcome to {server}'),
    bSep(true, 'sm'),
    bSecThumb(
      'Hey **{user}**, thanks for dropping in. You are our **{ordinal}** member.\n\n• Start in #general to say hi\n• Read #rules before chatting',
      '{user.avatar}'
    ),
    bSep(true, 'sm'),
    bTxt('-# Account created <t:{created}:R> · ID `{id}`'),
    bRow([['Read Rules', 'https://fadebot.me/docs'], ['Support', 'https://discord.gg/SmdUGNXjYv']]),
  ]),

  v2Template('welcome-minimal-dot', 'Minimal Arrival', 'Welcome & Goodbye', '#27272a', [
    bSecThumb('**{user.name}** just landed in **{server}** — member `#{count}`.', '{user.avatar}'),
    bTxt('-# Enjoy your stay.'),
  ]),

  v2Template('welcome-vip-gate', 'Onboarding Checklist', 'Welcome & Goodbye', '#5865f2', [
    bHead('Get Started in {server}'),
    bSep(true, 'sm'),
    bSecBtn('**Step 01 · Server Conduct**\nReview the core expectations first.', 'Rules', 'https://fadebot.me'),
    bSecBtn('**Step 02 · Grab Roles**\nOpt into pings, regions, and colors.', 'Roles', 'https://fadebot.me'),
    bSecBtn('**Step 03 · Need Assistance?**\nReach moderators privately anytime.', 'Support', 'https://discord.gg/SmdUGNXjYv'),
    bTxt('-# Welcoming {user} as member {ordinal}'),
  ]),

  embedTemplate('goodbye-clean', 'Clean Departure', 'Welcome & Goodbye', {
    color: '#71717a',
    authorName: '{server} · Member Left',
    authorIcon: '{servericon}',
    title: '{user.name} left the server',
    description: '`{user.username}` departed. We now stand at **{count}** members.',
    thumbnail: '{user.avatar}',
    footerText: 'ID: {id}',
    timestamp: true,
  }),

  v2Template('goodbye-v2', 'Departure Card V2', 'Welcome & Goodbye', '#71717a', [
    bSecThumb('**{user.name}** (`{user.username}`) has left **{server}**.\n-# Remaining members: **{count}**', '{user.avatar}'),
  ]),

  embedTemplate('welcome-dm-card', 'DM Welcome Packet', 'Welcome & Goodbye', {
    color: '#e11d48',
    title: 'Welcome to {server}, {user.name}!',
    description: 'Here is a quick pocket guide so you never feel lost:\n\n1. Introduce yourself in `#introductions`\n2. Tune notification roles in `Channels & Roles`\n3. Use `/help` for music, stats, and leveling.',
    thumbnail: '{servericon}',
    footerText: 'Sent automatically by Fade',
    buttons: [{ id: 'b1', label: 'Fade Docs', url: 'https://fadebot.me/docs' }],
  }),

  v2Template('welcome-milestone', 'Milestone Banner V2', 'Welcome & Goodbye', '#f59e0b', [
    bHead('🎉 {count} Members Strong!'),
    bSep(true, 'sm'),
    bSecThumb('**{user}** unlocked our **{ordinal}** community milestone slot in **{server}**!', '{user.avatar}'),
    bTxt('-# Thank you everyone for building an active community.'),
  ]),

  // ── 2. RULES & GOVERNANCE (7) ─────────────────────────────────────────────
  embedTemplate('rules-panel', 'Rules', 'Rules & Governance', {
    color: '#a31c29',
    authorName: '{server} · Governance',
    authorIcon: '{servericon}',
    title: 'Community Guidelines & Conduct',
    description:
      'All members follow Discord Terms of Service alongside the rules below.\n\n**01 · Respect Members**\nZero harassment, slurs, or targeted drama.\n\n**02 · Keep Channels On-Topic**\nAvoid spam, walls of text, or unsolicited self-promo.\n\n**03 · Staff Discretion**\nModerators log cases via `/moderation`.',
    thumbnail: '{servericon}',
    footerText: '{server} · Protected by Fade Antinuke',
    timestamp: true,
    fields: [
      { id: 'f1', name: 'Appeals', value: 'Open a ticket in `#support`', inline: true },
      { id: 'f2', name: 'Prefix / Slash', value: '`f!help` or `/help`', inline: true },
    ],
    buttons: [
      { id: 'b1', label: 'Fade Docs', url: 'https://fadebot.me/docs' },
      { id: 'b2', label: 'Support', url: 'https://discord.gg/SmdUGNXjYv' },
    ],
  }),

  v2Template('rules-v2-accordion', 'Rules Directory V2', 'Rules & Governance', '#a31c29', [
    bHead('{server} · Community Charter'),
    bSep(true, 'sm'),
    bTxt('**01 · Dignity & Zero Harassment**\nTreat everyone with baseline respect. Slurs, doxxing, and witch-hunting result in instant removal.'),
    bSep(false, 'sm'),
    bTxt('**02 · Clean Channels & Media**\nKeep NSFW content strictly off-limits. Use bots in bot channels and avoid flooding chat.'),
    bSep(false, 'sm'),
    bTxt('**03 · Security & Antinuke**\nSuspicious phishing links, raid behavior, or alt evasion are automatically mitigated.'),
    bSep(true, 'sm'),
    bTxt('-# By participating in {server} you agree to Discord ToS & Community Guidelines.'),
    bRow([['Discord ToS', 'https://discord.com/terms'], ['Guidelines', 'https://discord.com/guidelines']]),
  ]),

  embedTemplate('voice-rules', 'Voice Etiquette', 'Rules & Governance', {
    color: '#5865f2',
    title: '🎙️ Voice Lounge Rules',
    description:
      '• No voice changers or ear-rape soundboards without room consent\n• Respect TempVoice hosts — hosts own `/tempvoice` kick/lock controls\n• Do not stream NSFW media or DMCA piracy.',
    footerText: 'Create your own room in Join-to-Create',
  }),

  v2Template('verification-gate-v2', 'Verification Notice V2', 'Rules & Governance', '#22c55e', [
    bHead('Member Verification'),
    bSep(true, 'sm'),
    bSecThumb('To keep raids and automated spam bots out of **{server}**, verify below before accessing channels.', '{servericon}'),
    bTxt('-# Having trouble verifying? Ping an online moderator.'),
    bRow([['Support Server', 'https://discord.gg/SmdUGNXjYv']]),
  ]),

  embedTemplate('appeal-policy', 'Ban Appeal Policy', 'Rules & Governance', {
    color: '#f59e0b',
    title: 'Moderation & Appeal Guidelines',
    description: 'Every warning, mute, kick, or ban generates a trackable **Case ID**. Honest, respectful appeals are reviewed by Senior Staff within 48 hours.',
    fields: [
      { id: 'f1', name: 'Temporary Mutes', value: 'Wait out duration or open `#support`.', inline: true },
      { id: 'f2', name: 'Alt Evasion', value: 'Triggers automatic Hardban.', inline: true },
    ],
  }),

  v2Template('partnership-reqs', 'Partnership Criteria', 'Rules & Governance', '#e11d48', [
    bHead('Partnership Requirements'),
    bSep(true, 'sm'),
    bTxt('• Minimum **250+ human members** with active chat\n• Must be SFW and follow Discord Community Guidelines\n• Dedicated partner channel without `@everyone` pings'),
    bSep(true, 'sm'),
    bSecBtn('Ready to partner with **{server}**?', 'Apply via Support', 'https://discord.gg/SmdUGNXjYv'),
  ]),

  embedTemplate('tournament-rules', 'Tournament Rules', 'Rules & Governance', {
    color: '#22c55e',
    title: '🏆 Scrims & Tournament Conduct',
    description: 'Check in 15 minutes before bracket lock. Bugs/exploits and stream-sniping result in immediate disqualification.',
    fields: [
      { id: 'f1', name: 'Check-In Window', value: '15 mins before start', inline: true },
      { id: 'f2', name: 'Disputes', value: 'Attach clip to Ticket', inline: true },
    ],
  }),

  // ── 3. TICKETS & SUPPORT (7) ──────────────────────────────────────────────
  v2Template('ticket-panel', 'Tickets V2', 'Tickets & Support', '#e11d48', [
    bHead('{server} · Support & Moderation Desk'),
    bSep(true, 'sm'),
    bSecThumb(
      'Need help with a server issue, appeal a warning, or report suspicious activity?\n\nClick below to browse FAQ first or open a private intake ticket.',
      '{servericon}'
    ),
    bSep(true, 'sm'),
    bTxt('-# Average staff response under 15 minutes · Keep screenshots ready'),
    bRow([['View FAQ First', 'https://fadebot.me/faq'], ['Docs Reference', 'https://fadebot.me/docs']]),
  ]),

  v2Template('staff-apps-v2', 'Staff Applications V2', 'Tickets & Support', '#5865f2', [
    bHead('Moderation Team Applications'),
    bSep(true, 'sm'),
    bTxt('We are recruiting calm, active moderators who enjoy helping members and keeping voice/chat healthy.'),
    bSep(false, 'sm'),
    bTxt('**Requirements:**\n• Active in **{server}** for at least 14 days\n• Clean moderation record & strong communication\n• Familiar with `/moderation` and ticket handling'),
    bRow([['Fade Commands', 'https://fadebot.me/commands']]),
  ]),

  embedTemplate('bug-report-desk', 'Bug Intake Embed', 'Tickets & Support', {
    color: '#ef4444',
    title: '🐛 Bug & Issue Reporting',
    description: 'Found a visual glitch or broken permission? Copy the template below into a support thread:',
    fields: [
      { id: 'f1', name: 'Steps to Reproduce', value: '1. Join channel\n2. Run command\n3. Observe error', inline: false },
      { id: 'f2', name: 'Evidence', value: 'Attach screenshot or message link', inline: false },
    ],
  }),

  v2Template('report-player-v2', 'User Report Desk V2', 'Tickets & Support', '#dc2626', [
    bHead('Confidential Member Report'),
    bSep(true, 'sm'),
    bTxt('Never call out rulebreakers in public chat — file a confidential report with uncropped screenshots and the user ID.'),
    bTxt('-# False or fabricated reports incur moderation action.'),
  ]),

  embedTemplate('billing-order-help', 'Store & Perk Support', 'Tickets & Support', {
    color: '#10b981',
    title: '💳 Order & Perk Claiming',
    description: 'Purchased a server supporter role or tournament pass? Include your **Order ID** in your ticket to receive automated role assignment.',
    footerText: 'Never share sensitive payment card details in Discord',
  }),

  v2Template('partner-inquiry-v2', 'Business & Sponsorships', 'Tickets & Support', '#f59e0b', [
    bHead('Creator & Brand Inquiries'),
    bSep(true, 'sm'),
    bSecBtn('Interested in sponsoring events or collaborations with **{server}**?', 'Server Hub', 'https://fadebot.me'),
  ]),

  embedTemplate('ticket-transcript-note', 'Ticket Closing Summary', 'Tickets & Support', {
    color: '#71717a',
    title: 'Support Thread Archived',
    description: 'This issue has been marked resolved. A read-only transcript was archived for quality assurance.',
    timestamp: true,
  }),

  // ── 4. ROLES & PERKS (7) ──────────────────────────────────────────────────
  v2Template('self-roles-hub', 'Self-Roles Hub V2', 'Roles & Perks', '#5865f2', [
    bHead('Customize Your Profile Roles'),
    bSep(true, 'sm'),
    bTxt('🔔 **Announcements** — Major server updates & maintenance'),
    bTxt('🎁 **Giveaways** — Drops, Nitro events & contests'),
    bTxt('🎙️ **Voice Events** — Game nights, karaoke & stages'),
    bSep(true, 'sm'),
    bTxt('-# Toggle anytime with Fade button roles or `/role` menu'),
  ]),

  embedTemplate('boost-perks', 'Boost Rewards', 'Roles & Perks', {
    color: '#f47fff',
    authorName: 'Nitro Booster Rewards',
    authorIcon: '{servericon}',
    title: 'Support {server} with Server Boosts',
    description: 'Boosters unlock perks automatically via **Fade Booster Roles**.',
    footerText: 'Use /boosterrole build to claim your gradient role',
    fields: [
      { id: 'f1', name: 'Gradient Role', value: 'Custom color, icon & name via `/boosterrole`.', inline: true },
      { id: 'f2', name: 'TempVoice', value: 'Higher bitrate & custom lounges.', inline: true },
      { id: 'f3', name: 'XP Bonus', value: '+25% Chat & Voice XP.', inline: true },
    ],
  }),

  v2Template('booster-showcase-v2', 'Booster Lounge V2', 'Roles & Perks', '#f472b6', [
    bHead('✦ Server Booster Privileges'),
    bSep(true, 'sm'),
    bSecThumb('Claim your custom color badge, image perms, and priority queue slots in music sessions.', '{servericon}'),
    bSep(false, 'sm'),
    bTxt('**How to claim:** Run `/boosterrole build` anywhere in bot-commands.'),
  ]),

  embedTemplate('level-milestones', 'Level Rank Ladder', 'Roles & Perks', {
    color: '#f59e0b',
    title: '🏅 Activity & Level Milestones',
    description: 'Earn XP naturally through thoughtful messages and hanging out in voice channels.',
    fields: [
      { id: 'f1', name: 'Level 5 · Regular', value: 'External stickers & reactions', inline: true },
      { id: 'f2', name: 'Level 15 · Veteran', value: 'Thread creation & embed links', inline: true },
      { id: 'f3', name: 'Level 30 · Elite', value: 'Custom color selector access', inline: true },
    ],
  }),

  v2Template('ping-preferences-v2', 'Notification Controls V2', 'Roles & Perks', '#10b981', [
    bHead('Zero-Noise Ping Opt-Ins'),
    bSep(true, 'sm'),
    bTxt('We never abuse `@everyone`. Pick strictly the alerts you actually want below.'),
    bTxt('• `Dev Updates` · `Stream Live` · `Tournament Queue`'),
  ]),

  embedTemplate('color-palette-menu', 'Color Role Guide', 'Roles & Perks', {
    color: '#a855f7',
    title: '🎨 Personalize Your Name Color',
    description: 'Pick an exclusive matte, pastel, or crimson shade using `/color` — completely free for active members.',
  }),

  v2Template('vip-tier-cards', 'Supporter Perks V2', 'Roles & Perks', '#eab308', [
    bHead('Community Supporter Tiers'),
    bSep(true, 'sm'),
    bSecBtn('Explore how contributions keep tournaments and events running.', 'Visit Site', 'https://fadebot.me'),
  ]),

  // ── 5. ANNOUNCEMENTS & PATCH (8) ──────────────────────────────────────────
  embedTemplate('announcement', 'Release Dispatch', 'Announcements & Patch', {
    color: '#5865f2',
    url: 'https://fadebot.me/changelog',
    authorName: 'Release Dispatch',
    authorIcon: '{author.avatar}',
    title: 'Fade Update — Real-Time Telemetry & Open Access',
    description: 'All modules across **Antinuke v2**, **Music**, and **TempVoice** are online with faster response times.',
    footerText: 'Posted by {author.name}',
    footerIcon: '{author.avatar}',
    timestamp: true,
    buttons: [
      { id: 'b1', label: 'Changelog', url: 'https://fadebot.me/changelog' },
      { id: 'b2', label: 'Commands', url: 'https://fadebot.me/commands' },
    ],
  }),

  v2Template('changelog-v2-showcase', 'Changelog Card V2', 'Announcements & Patch', '#e11d48', [
    bHead('What’s New in {server}'),
    bSep(true, 'sm'),
    bTxt('**• Multi-Block Cards:** Click-to-build Components V2 layouts are live on the visual builder.'),
    bTxt('**• Fade Hub Activity:** Join any VC and run `/music player` for synced lyrics, uploads & playlists.'),
    bSep(true, 'sm'),
    bRow([['Open Builder', 'https://fadebot.me/builder'], ['Read Docs', 'https://fadebot.me/docs']]),
  ]),

  embedTemplate('maintenance-notice', 'Scheduled Maintenance', 'Announcements & Patch', {
    color: '#f59e0b',
    title: '🛠️ Scheduled Infrastructure Maintenance',
    description: 'Audio & database clusters will undergo a brief rolling upgrade. Active voice connections may reconnect cleanly within 30 seconds.',
    fields: [
      { id: 'f1', name: 'Window', value: '02:00 UTC – 02:15 UTC', inline: true },
      { id: 'f2', name: 'Impact', value: 'Minimal reconnect', inline: true },
    ],
  }),

  v2Template('security-advisory-v2', 'Security Notice V2', 'Announcements & Patch', '#ef4444', [
    bHead('⚠️ Anti-Phishing Advisory'),
    bSep(true, 'sm'),
    bTxt('Moderators will **never** ask for your Discord token, password, or QR login via DM. Report suspicious gift links immediately.'),
    bRow([['Safety Docs', 'https://fadebot.me/docs']]),
  ]),

  embedTemplate('policy-update', 'Rule Update Alert', 'Announcements & Patch', {
    color: '#3b82f6',
    title: '📜 Revised Community Policy',
    description: 'We refreshed sections 02 and 04 of `#rules` to clarify AI media disclosure and self-promotion limits.',
    timestamp: true,
  }),

  v2Template('roadmap-v2', 'Quarterly Roadmap V2', 'Announcements & Patch', '#8b5cf6', [
    bHead('Q1 Community Roadmap'),
    bSep(true, 'sm'),
    bTxt('✅ Custom Components V2 Builder & Templates\n✅ Collaborative VC Music Activity\n🟡 Upcoming Season Leaderboard Reset'),
  ]),

  embedTemplate('poll-announcement', 'Community Vote', 'Announcements & Patch', {
    color: '#10b981',
    title: '🗳️ Weekend Event Poll Open!',
    description: 'Cast your vote below for Saturday night’s community lobby. Polls close Friday at 8 PM.',
  }),

  v2Template('hotfix-note-v2', 'Quick Hotfix Card', 'Announcements & Patch', '#22c55e', [
    bSecThumb('**Patch v2.6.1 Applied**\nResolved voice state caching and improved reaction-role sync speed.', '{servericon}'),
  ]),

  // ── 6. EVENTS & GIVEAWAYS (8) ─────────────────────────────────────────────
  v2Template('nitro-giveaway-v2', 'Giveaway Drop V2', 'Events & Giveaways', '#f472b6', [
    bHead('🎁 Community Giveaway Drop'),
    bSep(true, 'sm'),
    bSecThumb('**Prize:** Discord Nitro (1 Month)\n**Requirement:** Active Level 3+ member\n**Winners:** 2 lucky participants', '{servericon}'),
    bSep(true, 'sm'),
    bTxt('-# Winners drawn automatically via /giveaway'),
  ]),

  embedTemplate('movie-night', 'Movie Night Stage', 'Events & Giveaways', {
    color: '#8b5cf6',
    title: '🍿 Friday Night Cinema',
    description: 'Grab snacks and hop into the main Theater Stage! Stream bitrate is boosted for supporters.',
    fields: [
      { id: 'f1', name: 'Showtime', value: 'Tonight · 9:00 PM', inline: true },
      { id: 'f2', name: 'Stage', value: '#cinema-lounge', inline: true },
    ],
  }),

  v2Template('game-night-v2', 'Game Night Lobby V2', 'Events & Giveaways', '#22c55e', [
    bHead('🎮 Community Game Night'),
    bSep(true, 'sm'),
    bTxt('Rotating lobbies across Valorant customs, Gartic Phone, and Party Games. All skill levels welcome!'),
    bRow([['Join Discord', 'https://discord.gg/SmdUGNXjYv']]),
  ]),

  embedTemplate('art-contest', 'Creative Contest', 'Events & Giveaways', {
    color: '#ec4899',
    title: '🖌️ Banner & Art Showcase Contest',
    description: 'Submit original seasonal artwork or graphic edits for a chance to become **{server}**’s official monthly banner!',
    fields: [
      { id: 'f1', name: '1st Place', value: 'Exclusive Artist Role + Prize', inline: true },
      { id: 'f2', name: 'Deadline', value: 'End of Month', inline: true },
    ],
  }),

  v2Template('ama-stage-v2', 'Q&A Stage Schedule', 'Events & Giveaways', '#38bdf8', [
    bHead('🎙️ Live Townhall & AMA'),
    bSep(true, 'sm'),
    bTxt('Drop questions ahead of time in `#stage-questions` and upvote favorites before we go live.'),
  ]),

  embedTemplate('trivia-night', 'Voice Trivia Showdown', 'Events & Giveaways', {
    color: '#eab308',
    title: '🧠 Live Trivia Championship',
    description: '20 rapid-fire rounds across Gaming, Music, Tech & Movies. Top 3 earn leaderboard trophies.',
  }),

  v2Template('invitational-bracket', 'Scrim Bracket V2', 'Events & Giveaways', '#e11d48', [
    bHead('⚔️ Invitational Qualifier Bracket'),
    bSep(true, 'sm'),
    bTxt('Captain check-in opens 30m prior. Roster locks cannot be altered mid-bracket without staff approval.'),
  ]),

  embedTemplate('karaoke-session', 'Music & Singing Night', 'Events & Giveaways', {
    color: '#f43f5e',
    title: '🎤 Late Night Open Mic & Queue',
    description: 'Open Fade Hub Activity (`/music player`) in VC to queue backing tracks and follow synced lyrics together!',
  }),

  // ── 7. COMMUNITY & INFO (8) ───────────────────────────────────────────────
  v2Template('server-hub-v2', 'Server Directory V2', 'Community & Info', '#e11d48', [
    bHead('{server} · Navigation Index'),
    bSep(true, 'sm'),
    bTxt('📌 **#announcements** — News & release notes\n💬 **#general** — Daily hangouts & media\n🎵 **#music-commands** — Launch `/music player` & queues\n🎫 **#support** — Private staff help'),
    bSep(true, 'sm'),
    bRow([['Slate Portal', 'https://slate.fadebot.me'], ['Commands', 'https://fadebot.me/commands']]),
  ]),

  v2Template('faq-cards-v2', 'Quick FAQ Panel V2', 'Community & Info', '#5865f2', [
    bHead('Frequently Asked Questions'),
    bSep(true, 'sm'),
    bTxt('**How do I play Spotify playlists?**\nUse `/music playlist save` with any public Spotify playlist URL — no Premium needed.'),
    bSep(false, 'sm'),
    bTxt('**How do I open the interactive Player UI?**\nJoin a VC and run `/music player` or open Discord App Launcher.'),
    bRow([['Full FAQ', 'https://fadebot.me/faq']]),
  ]),

  v2Template('staff-roster-v2', 'Staff Roster V2', 'Community & Info', '#27272a', [
    bHead('Leadership & Moderation'),
    bSep(true, 'sm'),
    bSecThumb('**Administrators**\nOversee community safety, events, and partner alliances.', '{servericon}'),
    bTxt('**Moderators**\nHandle daily chat care, appeals, and voice lounges.'),
  ]),

  embedTemplate('socials-links', 'Official Links', 'Community & Info', {
    color: '#111827',
    title: '🌐 Connect Everywhere',
    description: 'Follow official channels for stream clips, build announcements, and community highlights.',
    buttons: [
      { id: 'b1', label: 'Website', url: 'https://fadebot.me' },
      { id: 'b2', label: 'Slate Hub', url: 'https://slate.fadebot.me' },
      { id: 'b3', label: 'Discord', url: 'https://discord.gg/SmdUGNXjYv' },
    ],
  }),

  v2Template('music-guide-v2', 'Music Cheat Sheet V2', 'Community & Info', '#1DB954', [
    bHead('🎵 Fade Music & Activity Guide'),
    bSep(true, 'sm'),
    bTxt('• `/music player` — Collaborative UI with synced lyrics & MP3 uploads\n• `/music play <query>` — Instant YouTube, Spotify & SoundCloud audio\n• `/music filter <preset>` — Bass Boost, Nightcore, 8D & more'),
  ]),

  v2Template('antinuke-shield-v2', 'Antinuke Guard Status', 'Community & Info', '#10b981', [
    bHead('🛡️ Server Shield Active'),
    bSep(true, 'sm'),
    bSecThumb('Protected against unauthorized mass-bans, channel deletions, webhook raids, and nuke bots.', '{servericon}'),
    bTxt('-# Use `/antinuke status` to audit live protections.'),
  ]),

  embedTemplate('creator-live-alert', 'Stream Live Notification', 'Community & Info', {
    color: '#9146ff',
    title: '🟣 Live Stream Started!',
    description: 'Tuning in live right now — come hang out in chat and earn stream watch drops.',
    buttons: [{ id: 'b1', label: 'Watch Stream', url: 'https://fadebot.me' }],
  }),

  v2Template('tempvoice-guide-v2', 'TempVoice Manual V2', 'Community & Info', '#38bdf8', [
    bHead('🎧 Custom Voice Rooms'),
    bSep(true, 'sm'),
    bTxt('Join **+ Create Voice** to spin up a private room. Lock, rename, set user limits, or permit friends using the TempVoice interface.'),
  ]),

  // ── 8. MINIMAL & UTILITY (7) ──────────────────────────────────────────────
  embedTemplate('blank', 'Blank Embed', 'Minimal & Utility', {
    color: '#e11d48',
    title: 'Untitled Embed',
    description: 'Start typing here. Use **markdown** or `{user}` variables.',
  }),

  v2Template('blank-v2', 'Blank Card V2', 'Minimal & Utility', '#e11d48', [
    bHead('Untitled Card V2'),
    bSep(true, 'sm'),
    bTxt('Add ordered headings, sections, dividers, galleries, and buttons below.'),
  ]),

  v2Template('clean-strip-v2', 'No-Stripe Clean Card', 'Minimal & Utility', 'none', [
    bTxt('**Clean Borderless Container**\nOmit accent color (`none`) for sleek editorial Discord announcements.'),
    bSep(true, 'sm'),
    bTxt('-# Matte V2 layout'),
  ]),

  v2Template('callout-quote-v2', 'Quote Card V2', 'Minimal & Utility', '#e11d48', [
    bTxt('> "Design systems feel effortless when typography and spacing stay intentional."'),
    bTxt('-# — {server} Daily Dispatch'),
  ]),

  embedTemplate('compact-status-ping', 'Status Card', 'Minimal & Utility', {
    color: '#22c55e',
    title: '● All Systems Operational',
    description: 'API latency nominal. Voice clusters and web hubs operating normally.',
    timestamp: true,
  }),

  embedTemplate('webhook-relay-clean', 'Webhook Relay Card', 'Minimal & Utility', {
    color: '#6366f1',
    authorName: '{server} Dispatch',
    authorIcon: '{servericon}',
    description: 'Relay formatted announcements directly with `f!webhook send <name> <script>`.',
  }),

  v2Template('media-spotlight-v2', 'Gallery Card V2', 'Minimal & Utility', '#e11d48', [
    bHead('Featured Artwork Spotlight'),
    bSep(true, 'sm'),
    bTxt('Add up to 10 high-resolution image URLs inside a Gallery block below.'),
    { id: 'gal-spot', type: 'gallery', items: ['https://fadebot.me/logo.png'] },
  ]),
];
