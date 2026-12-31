import { ALL_TEMPLATES, TEMPLATE_CATEGORIES } from './templates.js';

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
  v2ComponentsMax: 40,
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

export { ALL_TEMPLATES, TEMPLATE_CATEGORIES };
const FEATURED_SPECS = [
  { id: 'welcome-pro', shortLabel: 'Welcome' },
  { id: 'welcome-v2-card', shortLabel: 'Card v2' },
  { id: 'rules-panel', shortLabel: 'Rules' },
  { id: 'ticket-panel', shortLabel: 'Tickets' },
];
export const EMBED_PRESETS = FEATURED_SPECS
  .map(({ id, shortLabel }) => {
    const found = ALL_TEMPLATES.find((t) => t.id === id);
    return found ? { ...found, shortLabel } : null;
  })
  .filter(Boolean);
