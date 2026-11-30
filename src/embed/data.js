export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';
export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

export const COLOR_SWATCHES = [
  { name: 'Fade Crimson', hex: '#e11d48' },
  { name: 'Deep Rose', hex: '#a31c29' },
  { name: 'Discord Blurple', hex: '#5865f2' },
  { name: 'Emerald', hex: '#22c55e' },
  { name: 'Amber Gold', hex: '#f59e0b' },
  { name: 'Noir Graphite', hex: '#27272a' },
  { name: 'Alabaster', hex: '#f4f4f6' },
];

export const DISCORD_LIMITS = {
  content: 2000,
  authorName: 256,
  title: 256,
  description: 4096,
  cardBody: 2000,
  fieldName: 256,
  fieldValue: 1024,
  footerText: 2048,
  fieldsMax: 25,
  buttonsMax: 5,
  embedTotalMax: 6000,
};

export const SCRIPT_VARIABLES = [
  {
    group: 'Member',
    items: [
      { token: '{user}', desc: 'Mentions the user (@ping)' },
      { token: '{user.username}', desc: 'Plain username' },
      { token: '{user.name}', desc: 'Display / global name' },
      { token: '{id}', desc: 'Discord user ID' },
      { token: '{user.avatar}', desc: 'User avatar image URL' },
      { token: '{created}', desc: 'Unix account creation timestamp' },
    ],
  },
  {
    group: 'Server',
    items: [
      { token: '{server}', desc: 'Current server name' },
      { token: '{count}', desc: 'Member count (e.g. 1,402)' },
      { token: '{ordinal}', desc: 'Ordinal member (e.g. 1,402nd)' },
      { token: '{servericon}', desc: 'Server icon image URL' },
      { token: '{channel}', desc: 'Mention of the target channel' },
    ],
  },
  {
    group: 'Executor',
    items: [
      { token: '{author}', desc: 'Command runner mention' },
      { token: '{author.name}', desc: 'Command runner display name' },
      { token: '{author.avatar}', desc: 'Command runner avatar URL' },
    ],
  },
];

export const COMMAND_TARGETS = [
  { id: 'ce', label: 'f!ce', hint: 'Quick prefix post into current or tagged channel' },
  { id: 'slash', label: '/utility ce post', hint: 'Slash command with explicit channel picker' },
  { id: 'welcome', label: '/welcome script', hint: 'Save as automatic arrival greeting' },
  { id: 'goodbye', label: '/goodbye script', hint: 'Save as automatic departure message' },
  { id: 'webhook', label: 'f!webhook send', hint: 'Post under a custom named webhook profile' },
];

export const EMBED_PRESETS = [
  {
    id: 'welcome-pro',
    label: 'Welcome',
    tag: 'Embed',
    state: {
      mode: 'embed',
      content: 'Welcome {user} to **{server}**!',
      color: '#e11d48',
      url: '',
      authorName: '{server} · Member Arrival',
      authorIcon: '{servericon}',
      authorUrl: '',
      title: 'Welcome aboard, {user.name}',
      description:
        'Glad you found us in **{server}** — you are our **{ordinal}** member.\n\n> Read the rules in #rules and grab your roles in #roles to unlock channels.\n-# Run /help anytime to explore Fade.',
      thumbnail: '{user.avatar}',
      image: '',
      footerText: 'User ID: {id} · {count} total members',
      footerIcon: '{servericon}',
      timestamp: true,
      fields: [
        { id: 'f1', name: 'Identity', value: '`{user.username}`', inline: true },
        { id: 'f2', name: 'Member No.', value: '**{ordinal}**', inline: true },
      ],
      buttons: [
        { id: 'b1', label: 'Support Guild', url: 'https://discord.gg/SmdUGNXjYv' },
      ],
    },
  },
  {
    id: 'rules-panel',
    label: 'Rules',
    tag: 'Embed',
    state: {
      mode: 'embed',
      content: '',
      color: '#a31c29',
      url: '',
      authorName: '{server} · Governance',
      authorIcon: '{servericon}',
      authorUrl: '',
      title: 'Community Guidelines & Conduct',
      description:
        'All members are expected to follow Discord Terms of Service alongside the rules below. Ignorance is not an exception.\n\n**01 · Respect Members**\nZero harassment, slurs, doxxing, or targeted drama in chat or voice.\n\n**02 · Keep Channels On-Topic**\nUse dedicated threads and voice lounges; avoid spam, walls of text, or unsolicited self-promo.\n\n**03 · Staff Discretion**\nModerators enforce cases deterministically via `/moderation` audit logs.',
      thumbnail: '{servericon}',
      image: '',
      footerText: '{server} · Protected by Fade Antinuke',
      footerIcon: '',
      timestamp: true,
      fields: [
        { id: 'f1', name: 'Appeals', value: 'Open a ticket in `#support`', inline: true },
        { id: 'f2', name: 'Prefix / Slash', value: '`f!help` or `/help`', inline: true },
      ],
      buttons: [
        { id: 'b1', label: 'Fade Docs', url: 'https://fadebot.me/docs' },
        { id: 'b2', label: 'Support', url: 'https://discord.gg/SmdUGNXjYv' },
      ],
    },
  },
  {
    id: 'boost-perks',
    label: 'Boost',
    tag: 'Embed',
    state: {
      mode: 'embed',
      content: '',
      color: '#f47fff',
      url: '',
      authorName: 'Nitro Booster Rewards',
      authorIcon: '{servericon}',
      authorUrl: '',
      title: 'Support {server} with Server Boosts',
      description:
        'Thank you for keeping our audio & voice rooms online at peak quality. Boosters automatically unlock perks via **Fade Booster Roles**.',
      thumbnail: '',
      image: '',
      footerText: 'Use /boosterrole build to claim your gradient role',
      footerIcon: '',
      timestamp: false,
      fields: [
        { id: 'f1', name: 'Custom Gradient Role', value: 'Custom color, icon, & hoisted display name via `/boosterrole`.', inline: true },
        { id: 'f2', name: 'Priority TempVoice', value: 'Higher bitrate lounges & custom room names.', inline: true },
        { id: 'f3', name: 'XP Multiplier', value: '+25% Chat & Voice XP progression.', inline: true },
      ],
      buttons: [],
    },
  },
  {
    id: 'announcement',
    label: 'Updates',
    tag: 'Embed',
    state: {
      mode: 'embed',
      content: '@everyone',
      color: '#5865f2',
      url: 'https://fadebot.me/changelog',
      authorName: 'Release Dispatch',
      authorIcon: '{author.avatar}',
      authorUrl: '',
      title: 'Fade v2.6.0 — Real-Time Telemetry & Open Access',
      description:
        'All modules across **Antinuke v2**, **Server Brain AI**, **320kbps DSP Music**, and **TempVoice** are now completely free with zero paywalls.\n\n- Zero command locks\n- Faster 11ms anti-raid response\n- New `/embed` visual builder live on `fadebot.me`',
      thumbnail: '',
      image: '',
      footerText: 'Posted by {author.name}',
      footerIcon: '{author.avatar}',
      timestamp: true,
      fields: [],
      buttons: [
        { id: 'b1', label: 'Read Changelog', url: 'https://fadebot.me/changelog' },
        { id: 'b2', label: 'All Commands', url: 'https://fadebot.me/commands' },
      ],
    },
  },
  {
    id: 'ticket-panel',
    label: 'Tickets',
    tag: 'Card v2',
    state: {
      mode: 'card',
      content: '',
      color: '#e11d48',
      url: '',
      authorName: '',
      authorIcon: '',
      authorUrl: '',
      title: '{server} · Support & Moderation Desk',
      description:
        'Need help with a server issue, appeal a warning, or report suspicious activity?\n\nClick the panel button below to open a private **Fade Intake Ticket** with transcript archiving.',
      thumbnail: '{servericon}',
      image: '',
      footerText: 'Average staff response under 15 minutes · Keep screenshots ready',
      footerIcon: '',
      timestamp: false,
      fields: [],
      buttons: [
        { id: 'b1', label: 'View FAQ First', url: 'https://fadebot.me/faq' },
        { id: 'b2', label: 'Docs Reference', url: 'https://fadebot.me/docs' },
      ],
    },
  },
  {
    id: 'blank',
    label: 'Blank',
    tag: 'Clean',
    state: {
      mode: 'embed',
      content: '',
      color: '#e11d48',
      url: '',
      authorName: '',
      authorIcon: '',
      authorUrl: '',
      title: 'Untitled Embed',
      description: 'Start typing your message here. Use **markdown** or insert `{user}` variables below.',
      thumbnail: '',
      image: '',
      footerText: '',
      footerIcon: '',
      timestamp: false,
      fields: [],
      buttons: [],
    },
  },
];

