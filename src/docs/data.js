export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';
export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

export const SCRIPT_PRESETS = [
  {
    id: 'welcome-embed',
    label: 'Welcome Embed',
    mode: 'embed',
    script:
      '{color: #e11d48}$v{author: Welcome to {server}! && {servericon}}$v{description: Hey {user.mention}, you are our **{ordinal}** member.}$v{thumbnail: {user.avatar}}$v{footer: Member ID: {id}}$v{timestamp:}',
  },
  {
    id: 'welcome-card',
    label: 'Components v2 Card',
    mode: 'card',
    script:
      '{color: #a31c29}$v{header: Welcome, {user.name}!}$v{body: Glad to have you in **{server}** — check out #rules to get started.}$v{thumbnail: {user.avatar}}$v{footer: Member #{count}}',
  },
  {
    id: 'rules-panel',
    label: 'Server Rules Embed',
    mode: 'embed',
    script:
      '{color: #09090d}$v{title: Server Guidelines}$v{description: 1. Treat every member with respect.\n2. No spam, NSFW, or self-promo.\n3. Report compromised accounts to staff immediately.}$v{field: Need Help? && Open a ticket below && true}$v{button: Join Support && https://discord.gg/SmdUGNXjYv}$v{footer: Updated via f!ce}',
  },
  {
    id: 'booster-card',
    label: 'Booster Perks Card',
    mode: 'card',
    script:
      '{color: #fda4af}$v{header: Server Boost Unlocked}$v{body: Thanks for boosting **{server}**! Create your custom color role anytime with `/boosterrole create`.}$v{thumbnail: {servericon}}$v{footer: Fade Booster System}',
  },
];

export const TEMPLATE_VARS = [
  { token: '{user}', desc: 'Mentions the member (@user)' },
  { token: '{user.mention}', desc: 'Alias for @mention ping' },
  { token: '{user.username}', desc: 'Plain account username' },
  { token: '{user.name}', desc: 'Display / global name' },
  { token: '{user.avatar}', desc: 'Member avatar URL (animated GIF if Nitro)' },
  { token: '{user.icon}', desc: 'Alias for avatar URL' },
  { token: '{ordinal}', desc: 'Ordinal member count (e.g. 104th)' },
  { token: '{count}', desc: 'Raw server member count' },
  { token: '{server}', desc: 'Current guild name' },
  { token: '{servericon}', desc: 'Current guild icon URL' },
  { token: '{id}', desc: 'Target Discord user ID' },
  { token: '{created}', desc: 'Account creation Unix timestamp' },
  { token: '{author}', desc: 'Command executor mention (ce/invoke)' },
  { token: '{author.avatar}', desc: 'Command executor avatar URL' },
];

export const ANTINUKE_MODULES = [
  { id: 'ban', label: 'Mass Ban', defLimit: 3 },
  { id: 'kick', label: 'Mass Kick', defLimit: 3 },
  { id: 'channel', label: 'Channel Delete', defLimit: 2 },
  { id: 'channelCreate', label: 'Channel Create', defLimit: 3 },
  { id: 'role', label: 'Role Delete', defLimit: 2 },
  { id: 'roleCreate', label: 'Role Create', defLimit: 3 },
  { id: 'roleUpdate', label: 'Role Update / Danger Perms', defLimit: 3 },
  { id: 'webhook', label: 'Webhook Inject', defLimit: 2 },
  { id: 'emoji', label: 'Emoji / Sticker Wipe', defLimit: 5 },
  { id: 'serverEdit', label: 'Server / Vanity Edit', defLimit: 2 },
];

/*
  Tracks & Stations structure:
  Each block in `blocks`:
   - { type: 'p', text }
   - { type: 'h', text }
   - { type: 'note', tone: 'tip' | 'warn', title?, text }
   - { type: 'cmds', items: [{ cmd, desc, badge? }] }
   - { type: 'grid', items: [{ title, desc, badge? }] }
   - { type: 'steps', persist?: boolean, items: [{ title, desc, cmds?: [{ cmd, desc }] }] }
   - { type: 'widget', kind: 'script-playground' | 'antinuke-matrix' | 'variables' }
*/
export const TRACKS = [
  {
    id: 'overview',
    ord: '01',
    name: 'Overview',
    accent: '#a31c29',
    summary: 'Core architecture, 4-step deployment, open access status, and script syntax.',
    stations: [
      {
        id: 'introduction',
        title: 'Introduction',
        badge: 'Start here',
        lead: 'Fade consolidates enterprise server security, moderation, Server Brain semantic AI, dynamic TempVoice hubs, 320kbps lossless music, and deep customization into one deterministic runtime.',
        blocks: [
          {
            type: 'p',
            text: 'Instead of stacking separate single-purpose bots with conflicting permissions, Fade runs all 23 subsystems on a unified PostgreSQL + pgvector backend with sub-second Discord responsiveness.',
          },
          {
            type: 'grid',
            items: [
              { title: 'Security & Defense', desc: '11ms audit-log Antinuke, Trapwire honeypot traps, AutoMod rules, Anti-Raid gates, and Zero-Trust Fake Permissions.' },
              { title: 'Configuration & UI', desc: 'Scripted Welcome/Goodbye cards, Components v2 panels, Color role palettes, TempVoice lounges, and Intake Tickets.' },
              { title: 'Engagement & Social', desc: 'Chat + Voice XP leveling, global banking Economy, Giveaways, Activity/Invite analytics, Family Trees, and Scrapbook.' },
              { title: 'AI, Code & Lossless Audio', desc: '1536-dim pgvector Server Brain (/askai, /ai run), 60+ language RunCode, 320kbps DSP audio, and Spotify Remote.' },
            ],
          },
          {
            type: 'h',
            text: 'Slash commands vs Prefix syntax',
          },
          {
            type: 'p',
            text: 'Every modern module runs natively via Discord slash commands (`/`), while rapid staff utilities also accept the default `f!` prefix or any custom server prefix via `/server prefix`. Check the [Commands Reference](commands) to search every flag interactively.',
          },
        ],
      },
      {
        id: 'getting-started',
        title: 'Getting started',
        badge: '10s setup',
        lead: 'Four ordered steps move a newly invited server from zero protection to fully armored and logged. Progress below saves automatically in your browser.',
        blocks: [
          {
            type: 'steps',
            persist: true,
            items: [
              {
                title: 'Invite Fade and raise its role position',
                desc: 'Open Server Settings -> Roles and drag `@fade` directly below the Owner or above every moderator/admin role. Discord blocks bots from stripping or banning any user sitting above their highest role.',
              },
              {
                title: 'Arm Antinuke and AutoMod defenses',
                desc: 'Turn on real-time audit interception, appoint co-owner Antinuke admins, and activate spam/link filtering.',
                cmds: [
                  { cmd: '/antinuke toggle enabled:true', desc: 'Activate 11ms Antinuke intercept' },
                  { cmd: '/antinuke admin', desc: 'Delegate Antinuke configuration to co-owners' },
                  { cmd: '/automod toggle', desc: 'Enable automated message moderation' },
                  { cmd: '/automod blacklist', desc: 'Add banned phrases and slurs' },
                ],
              },
              {
                title: 'Route private audit logs',
                desc: 'Create a staff-only `#fade-logs` channel and bind all 8 Discord audit event categories at once.',
                cmds: [
                  { cmd: '/logs setall <#channel>', desc: 'Stream messages, mod, voice, roles, channels, and server events' },
                ],
              },
              {
                title: 'Launch community & AI systems',
                desc: 'Enable XP leveling, customize welcome cards, or describe your server in plain English to let AI wire channels automatically.',
                cmds: [
                  { cmd: '/ai run', desc: 'Auto-configure logging, welcome, leveling, and birthdays from plain English' },
                  { cmd: '/welcome build', desc: 'Open the interactive embed / card wizard' },
                  { cmd: '/levelconfig toggle', desc: 'Turn on XP & leaderboard tracking' },
                ],
              },
            ],
          },
          {
            type: 'note',
            tone: 'warn',
            text: 'If `@fade` sits below an `@Admin` role in Server Roles, Discord blocks Fade from moderating or stripping that admin during an Antinuke intercept. Test your hierarchy live on the [FAQ Permission Lab](faq#simulator).',
          },
        ],
      },
      {
        id: 'open-access',
        title: 'Open access',
        badge: 'Zero paywall',
        lead: 'Right now, all 23 subsystems — including Antinuke backups, Server Brain pgvector AI, custom bot branding, and 320kbps lossless DSP music — are unlocked completely free for every server.',
        blocks: [
          {
            type: 'p',
            text: 'There are no license keys, paid tiers, or vote locks required to use Fade. Core security, moderation, AutoMod, Anti-Raid, logging, welcome cards, TempVoice, tickets, leveling, economy, and utility workflows remain accessible without paywalls.',
          },
          {
            type: 'grid',
            items: [
              { title: 'Full Antinuke & Snapshots', desc: '11ms audit monitoring, Ghost Quarantine isolation, Panic Mode lockdown, Rescue Keys, and server backups.' },
              { title: 'Server Brain & Generative AI', desc: 'PostgreSQL pgvector semantic channel memory (`/memory`), `/askai` cited Q&A, `/ai card`, and `/imagine` images.' },
              { title: 'Lossless DSP & Spotify', desc: 'Music playback with 7 DSP filter presets (`bassboost`, `nightcore`, `8d`), synced lyrics, and global Spotify remote control.' },
              { title: 'Custom Server Branding', desc: 'Per-server bot avatar, banner, and bio via `/server botprofile`, plus custom embed scripting via `f!ce`.' },
            ],
          },
        ],
      },
      {
        id: 'customization',
        title: 'Scripting & Playground',
        badge: 'Interactive',
        lead: 'Fade parses a shared `{key: value}$v...` script syntax across `f!ce` (custom embeds/cards), `/welcome script`, `/goodbye script`, `/levelconfig`, and `/responder`.',
        blocks: [
          {
            type: 'p',
            text: 'Every block is wrapped in `{key: value}` and chained with `$v`. Start with `{embed}` for a classic Discord embed or `{card}` for a Components v2 structured container, or omit both when pasting inside `/welcome script`.',
          },
          {
            type: 'cmds',
            items: [
              { cmd: 'f!ce [#channel] <script>', desc: 'Post a scripted embed or Components v2 card into any channel' },
              { cmd: 'f!ce edit <message_url> <script>', desc: 'Update an existing bot embed or card in-place using its Discord link' },
              { cmd: '/builder', desc: 'Launch the visual Discord button-driven embed & card editor' },
            ],
          },
          {
            type: 'h',
            text: 'Live Script Sandbox',
          },
          {
            type: 'p',
            text: 'Edit a script directly or pick a preset below to test how Fade renders classic embeds vs Components v2 cards before running `f!ce` or `/welcome script`.',
          },
          {
            type: 'widget',
            kind: 'script-playground',
          },
          {
            type: 'h',
            text: 'Template Variables',
          },
          {
            type: 'widget',
            kind: 'variables',
          },
        ],
      },
    ],
  },
  {
    id: 'security',
    ord: '02',
    name: 'Security',
    accent: '#e11d48',
    summary: '11ms Antinuke v2, Trapwire honeypots, Anti-Raid gates, AutoMod, Fake Perms, and scoping.',
    stations: [
      {
        id: 'antinuke',
        title: 'Antinuke v2',
        badge: '~11ms intercept',
        lead: 'Watches Discord audit-log events in real time across 10 dangerous action classes. When an executor crosses your threshold within a sliding window, Fade neutralizes them automatically.',
        blocks: [
          {
            type: 'p',
            text: 'Only the server owner or delegated Antinuke admins (`/antinuke admin`) can adjust protection thresholds, whitelist trusted bots (`/antinuke trust`), trigger snapshots (`/antinuke backup`), or run an emergency `/server rescue` using your Rescue Key.',
          },
          {
            type: 'h',
            text: 'Interactive Protection Matrix',
          },
          {
            type: 'widget',
            kind: 'antinuke-matrix',
          },
          {
            type: 'h',
            text: 'All Antinuke Commands',
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/antinuke toggle enabled:true', desc: 'Enable or disable Antinuke protection' },
              { cmd: '/antinuke view', desc: 'Inspect active modules, thresholds, window, and alert channel' },
              { cmd: '/antinuke module type:<module>', desc: 'Enable or toggle an individual action monitor (ban, kick, channel, role, webhook...)' },
              { cmd: '/antinuke punishment', desc: 'Set global or per-module response: ban, kick, strip, or 👻 quarantine' },
              { cmd: '/antinuke threshold', desc: 'Maximum allowed actions before triggering intercept' },
              { cmd: '/antinuke window', desc: 'Sliding observation window (e.g. 10s, 30s, 1m)' },
              { cmd: '/antinuke botprotection', desc: 'Block unauthorized bot invitations automatically' },
              { cmd: '/antinuke vanity', desc: 'Monitor and ban unauthorized vanity URL edits' },
              { cmd: '/antinuke quarantine / unquarantine', desc: 'Isolate a compromised staff member in Fade Ghost Quarantine and restore roles later' },
              { cmd: '/antinuke panic / recover', desc: 'Strip dangerous permissions server-wide immediately during an active breach, then restore' },
              { cmd: '/antinuke backup / restore', desc: 'Owner-only snapshots of server channels, categories, and roles' },
              { cmd: '/antinuke trust / whitelist', desc: 'Exempt trusted admins and partner bots from detection' },
              { cmd: '/antinuke admin / admins / unadmin', desc: 'Owner-only delegation for Antinuke configuration' },
              { cmd: '/antinuke rescuekey', desc: 'Generate an offline emergency key for `/server rescue`' },
              { cmd: '/antinuke logging <channel>', desc: 'Bind an isolated security-alert channel' },
            ],
          },
          {
            type: 'note',
            tone: 'tip',
            text: 'Enable **👻 Ghost Quarantine** as your default punishment plus `/antinuke panic` readiness: quarantined accounts retain an isolated audit record so legitimate hijacked admins can recover cleanly via `/antinuke unquarantine`.',
          },
        ],
      },
      {
        id: 'trapwire',
        title: 'Trapwire Honeypot',
        badge: 'Zero-latency trap',
        lead: 'Trapwire turns a hidden, enticing channel (like `#admin-keys` or `#mod-secrets`) into an automatic tripwire. Any non-whitelisted member or bot posting inside is banned immediately.',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: 'Create a bait channel',
                desc: 'Make a private or deceptively public channel no real member ever needs to message in. Compromised nuker scripts and spambots probe every writable channel immediately.',
              },
              {
                title: 'Arm the Trapwire hook',
                desc: 'Register the channel with Fade. Fade posts a permanent warning banner inside so legitimate staff never trigger it accidentally.',
                cmds: [{ cmd: '/trapwire setup channel:<#channel>', desc: 'Arm honeypot auto-ban protection' }],
              },
            ],
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/trapwire setup', desc: 'Bind a trapwire honeypot channel (also `/server trapwire`)' },
              { cmd: '/trapwire status', desc: 'Inspect active trapwire target and intercept count' },
              { cmd: '/trapwire disable', desc: 'Pause the trapwire while preserving configuration' },
              { cmd: '/trapwire remove', desc: 'Delete trapwire settings completely' },
            ],
          },
          {
            type: 'note',
            tone: 'warn',
            text: 'Never send test messages inside an armed Trapwire channel — Fade treats every message event in the channel as a hostile compromise.',
          },
        ],
      },
      {
        id: 'antiraid',
        title: 'Anti-Raid',
        badge: 'Join shield',
        lead: 'Detects synchronized bot/alt join waves by sliding rate thresholds, locks channels automatically, and filters suspicious new accounts at join time.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/antiraid toggle', desc: 'Enable or pause automated Anti-Raid monitoring' },
              { cmd: '/antiraid threshold', desc: 'Set joins-per-seconds velocity trigger' },
              { cmd: '/antiraid action', desc: 'Select enforcement: ban, kick, timeout, or lock-only' },
              { cmd: '/antiraid accountage <days>', desc: 'Auto-kick brand-new Discord accounts under X days old (0 disables)' },
              { cmd: '/antiraid avatarrequired', desc: 'Auto-kick accounts joining with default grey avatars' },
              { cmd: '/antiraid lock', desc: 'Toggle automatic server-wide channel lockdown during triggered raids' },
              { cmd: '/antiraid state', desc: 'Manually lift active raid mode and unlock channels cleanly' },
              { cmd: '/antiraid recentban <count>', desc: 'Swiftly ban the last N accounts that joined' },
              { cmd: '/antiraid raid', desc: 'Sweep and kick/ban accounts that joined inside a recent window' },
              { cmd: '/antiraid trust / whitelist', desc: 'Exempt specific account IDs from gate filtering' },
            ],
          },
        ],
      },
      {
        id: 'automod',
        title: 'AutoMod',
        badge: '7 rule engines',
        lead: 'Low-latency automated message inspection covering spam velocity, links, Discord invites, mention floods, excessive caps, Zalgo corruption, and custom word blacklists.',
        blocks: [
          {
            type: 'grid',
            items: [
              { title: 'spam & spammode', desc: 'Detects flood bursts either globally across channels or isolated per-channel (`/automod spammode`).' },
              { title: 'links & invites', desc: 'Strips external URLs and Discord invites while honoring allowlisted domains (`/automod whitelist youtube.com`).' },
              { title: 'mentions, caps & zalgo', desc: 'Catches mass mention pings, SHOUTING spam, and distorted Unicode Zalgo characters.' },
              { title: 'slurs & blacklist', desc: 'Configurable slur/word filter managed cleanly with `/automod blacklist add|remove|view`.' },
            ],
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/automod toggle', desc: 'Turn AutoMod on or off server-wide' },
              { cmd: '/automod rule', desc: 'Toggle individual rules (`spam`, `links`, `invites`, `mentions`, `caps`, `slurs`, `zalgo`)' },
              { cmd: '/automod punishment', desc: 'Assign `delete`, `warn`, `mute`, `kick`, or `ban` per rule' },
              { cmd: '/automod threshold', desc: 'Tune trigger sensitivity per rule' },
              { cmd: '/automod whitelist <domain>', desc: 'Exempt trusted domains from Anti-Links' },
              { cmd: '/automod ignorechannel / ignorerole', desc: 'Exempt specific channels or trusted staff roles' },
              { cmd: '/automod logchannel', desc: 'Route AutoMod violation reports' },
            ],
          },
        ],
      },
      {
        id: 'fake-permissions',
        title: 'Fake Permissions',
        badge: 'Zero-trust',
        lead: 'Never give moderators raw Discord `Ban Members` or `Manage Roles`. Keep native permissions stripped and delegate command authority inside Fade instead.',
        blocks: [
          {
            type: 'p',
            text: 'If a moderator’s personal Discord account gets phished or session-stolen, an attacker cannot right-click ban members or wipe channels through the Discord client because the role holds zero native Discord moderation permissions — while Fade still executes `/ban`, `/mute`, and `/purge` under rate-limited audit tracking.',
          },
          {
            type: 'h',
            text: 'All 10 Delegated Permission Scopes',
          },
          {
            type: 'grid',
            items: [
              { title: 'Moderation Core', desc: '`ban_members`, `kick_members`, `moderate_members`, `manage_messages`' },
              { title: 'Identity & Channels', desc: '`manage_nicknames`, `manage_roles`, `manage_channels`' },
              { title: 'Server & Admin', desc: '`manage_guild`, `manage_guild_expressions`, `administrator`' },
            ],
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/fakeperms grant <role> <permission>', desc: 'Delegate a Fade moderation scope without native Discord perms (requires native Admin)' },
              { cmd: '/fakeperms revoke <role> <permission>', desc: 'Revoke a single scope from a role' },
              { cmd: '/fakeperms clear <role>', desc: 'Strip all Fake Permissions from a role' },
              { cmd: '/fakeperms list', desc: 'Inspect every role’s active delegated capabilities' },
            ],
          },
        ],
      },
      {
        id: 'command-scoping',
        title: 'Command Scoping & Bind',
        badge: 'Access control',
        lead: 'Control exactly which channels and roles may invoke commands or categories, bind staff shortcuts, and lock custom role execution rules.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/command disable', desc: 'Disable a command or entire category globally or inside a single channel' },
              { cmd: '/command enable', desc: 'Re-enable a previously disabled command or category' },
              { cmd: '/command restrictchannel', desc: 'Whitelist a command or category strictly to designated channels' },
              { cmd: '/command restrictrole', desc: 'Require a specific role to invoke a command or category' },
              { cmd: '/command unrestrict / view', desc: 'Inspect and clear active access overrides' },
              { cmd: '/server bind', desc: 'Bind internal bot staff roles cleanly (`staff_add`, `staff_remove`, `staff_list`)' },
              { cmd: '/server rolealias', desc: 'Create fast named aliases mapped to roles with optional ReqRole guards' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'moderation-audit',
    ord: '03',
    name: 'Moderation & Audit',
    accent: '#be123c',
    summary: 'Deterministic bans, voice moderation, cases, warning thresholds, invoke templates, and 8-category logging.',
    stations: [
      {
        id: 'moderation',
        title: 'Moderation Suite',
        badge: '37 commands',
        lead: 'Every punitive action records a durable Case ID, respects Discord hierarchy + Fake Permissions, and supports both slash arguments and rapid `f!` prefix syntax.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/ban / /unban / /softban / /massban', desc: 'Single, temporary-message-wipe, and batch ID banning' },
              { cmd: '/hardban / /unhardban', desc: 'Permanently ban, wipe 7 days of messages, and prevent manual unbanning outside Fade' },
              { cmd: '/fakeban', desc: 'Playful non-destructive fake ban reply' },
              { cmd: '/kick / /mute / /unmute', desc: 'Removals and Discord native timeouts with duration parsing (`10m`, `2d`)' },
              { cmd: '/purge', desc: 'Bulk delete messages with optional user, bot, embed, or link filters' },
              { cmd: '/lock / /unlock / /slowmode', desc: 'Channel or server-wide send locks and message rate limits' },
              { cmd: '/strip / /stripstaff', desc: 'Strip all roles or staff roles cleanly during moderation events' },
              { cmd: '/vmute / /vdeafen / /vmove / /drag / /vdisconnect', desc: 'Full voice-channel moderation suite for active voice rooms' },
              { cmd: '/steal / /enlarge / /emoji / /nickname', desc: 'Server emoji/sticker cloning, enlarging, and nickname enforcement' },
            ],
          },
        ],
      },
      {
        id: 'cases-thresholds',
        title: 'Cases, Thresholds & Invoke',
        badge: 'Automation',
        lead: 'Track moderator stats, escalate repeat offenders automatically via Warning Thresholds, and customize how Fade replies to `/ban`, `/kick`, `/warn`, `/mute`, or `/timeout`.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/case view|edit|delete <id>', desc: 'Inspect, update reason, or purge specific case records' },
              { cmd: '/reason <id> <text>', desc: 'Update a case reason quickly after issuing a punishment' },
              { cmd: '/modhistory <user> / /modstats [mod]', desc: 'Inspect member infraction timelines and staff action metrics' },
              { cmd: '/warn / /warnings', desc: 'Issue formal warnings and view/clear active warnings' },
              { cmd: '/warnthreshold add <count> <action> [duration]', desc: 'Automatically `mute`, `timeout`, `kick`, or `ban` at N warnings' },
              { cmd: '/warnthreshold list|remove|clear', desc: 'Manage warning auto-escalation ladder' },
              { cmd: '/invoke message|dm <command> <text>', desc: 'Customize channel confirmations or punished user DMs using script variables' },
            ],
          },
        ],
      },
      {
        id: 'logging',
        title: 'Audit Logging',
        badge: '8 categories',
        lead: 'Stream real-time Discord event embeds across 8 distinct categories into one unified channel or separate dedicated staff channels.',
        blocks: [
          {
            type: 'grid',
            items: [
              { title: 'message & member', desc: 'Message edits, single/bulk deletes, member joins, leaves, nicknames, and avatars.' },
              { title: 'mod & server', desc: 'Fade moderation actions, guild setting changes, vanity updates, boosts.' },
              { title: 'voice & role', desc: 'Voice joins, leaves, channel moves, server mutes/deafens, role creates/updates.' },
              { title: 'channel & emoji', desc: 'Text/voice channel permission overwrites, creations, deletes, emoji/sticker updates.' },
            ],
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/logs setall <#channel>', desc: 'Route all 8 log streams to a single staff channel' },
              { cmd: '/logs set <category> <#channel>', desc: 'Bind an individual log category (`message`, `member`, `mod`, `server`, `voice`, `role`, `channel`, `emoji`)' },
              { cmd: '/logs toggle <event>', desc: 'Silence individual noisy event subtypes' },
              { cmd: '/logs ignore / unignore / ignorelist', desc: 'Exempt specific bots or spam channels from logging' },
              { cmd: '/logs view / disable', desc: 'Review current channel bindings or disable logging cleanly' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'configuration',
    ord: '04',
    name: 'Configuration',
    accent: '#84cc16',
    summary: 'Welcome/Goodbye builders, Reaction/Booster/Color roles, TempVoice rooms, Intake Tickets, Starboard, and triggers.',
    stations: [
      {
        id: 'welcome-goodbye',
        title: 'Welcome & Goodbye',
        badge: '3 styles',
        lead: 'Design arrival and departure greetings in 3 formats — Classic Discord Embed, modular Components v2 Card, or Plain Text — with DM greetings, join auto-roles, and timed auto-delete.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/welcome build / /goodbye build', desc: 'Open interactive button wizards inside Discord (auto-saves every field)' },
              { cmd: '/welcome style type:<embed|card|text>', desc: 'Switch active welcome format' },
              { cmd: '/welcome script <script>', desc: 'Paste raw `{key: value}$v...` markup directly' },
              { cmd: '/welcome channel <#channel> / toggle', desc: 'Pick destination channel and enable arrival greetings' },
              { cmd: '/welcome autorole <role>', desc: 'Assign up to 5 automatic join roles safely (respects hierarchy security)' },
              { cmd: '/welcome dm [message]', desc: 'Send a private welcome DM (leave empty to disable)' },
              { cmd: '/welcome destruct <seconds>', desc: 'Auto-delete greeting after 1–3600s (0 disables)' },
              { cmd: '/welcome test / /goodbye test', desc: 'Preview live greeting output ephemerally in-channel' },
            ],
          },
          {
            type: 'h',
            text: 'Live Template Previewer',
          },
          {
            type: 'widget',
            kind: 'script-playground',
          },
        ],
      },
      {
        id: 'role-systems',
        title: 'Roles & Color Palette',
        badge: 'Self-serve',
        lead: 'Reward boosters with customizable hex/icon roles, assign vanity status or server tag awards, build button/dropdown reaction roles, and deploy 36-swatch color selectors.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/roles color setup [standard|basic]', desc: 'Generate a curated 36- or 9-preset color role panel with dropdowns or buttons' },
              { cmd: '/roles color add <name> <#hex>', desc: 'Register custom named hex color roles (`@Fade color set Rose`)' },
              { cmd: '/roles color list|set|remove|panel', desc: 'Let members pick, inspect, or unequip colors effortlessly' },
              { cmd: '/boosterrole set|create|color|icon|rename|cleanup', desc: 'Give active server boosters personalized custom colored roles' },
              { cmd: '/reactionrole add|remove|clear|list', desc: 'Attach role buttons, select menus, or emoji reactions to any `f!ce` panel message' },
              { cmd: '/vanity set|add|channel|config', desc: 'Automatically grant a reward role when members put your invite URL/keyword in status' },
              { cmd: '/servertag role|channel|config', desc: 'Reward members carrying your Discord Server Tag' },
              { cmd: '/autorole add|remove|list|clear', desc: 'Manage join-time automatic roles (also under `/server autorole`)' },
            ],
          },
        ],
      },
      {
        id: 'tempvoice',
        title: 'TempVoice Hubs',
        badge: 'Dynamic voice',
        lead: 'Turn a single “Join to Create” voice channel into unlimited private voice rooms with automatic cleanup on empty and full member ownership controls.',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: 'Configure the hub channel',
                desc: 'Select or let Fade create the master “Join to Create” voice room, default name format, and user limit.',
                cmds: [
                  { cmd: '/tempvoice setup', desc: 'Initialize TempVoice hub channel and category' },
                  { cmd: '/tempvoice interface <#channel>', desc: 'Post a clickable TempVoice button panel so users control rooms visually' },
                ],
              },
              {
                title: 'Control your personal channel',
                desc: 'Channel creators (or anyone running `/vc claim` after an owner leaves) manage room access cleanly.',
                cmds: [
                  { cmd: '/vc name <name> / /vc limit <0-99>', desc: 'Rename your active voice channel or cap member slots' },
                  { cmd: '/vc lock / unlock / hide / unhide', desc: 'Control visibility and connection access dynamically' },
                  { cmd: '/vc permit / reject / kick <user>', desc: 'Whitelist friends or eject disruptive listeners' },
                  { cmd: '/vc claim / transfer <user>', desc: 'Take over an abandoned room or pass ownership' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'tickets',
        title: 'Ticket Panels & Forms',
        badge: 'Intake forms',
        lead: 'Deploy up to 3 multi-type support panels per server, attach distinct category buttons, archive transcripts cleanly, and require structured 5-field modal intake forms before a ticket opens.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/ticket create <#channel> <label>', desc: 'Create a ticket panel record (returns `#panelId`)' },
              { cmd: '/ticket addtype', desc: 'Attach ticket category buttons (e.g. Support, Appeal, Partner) to a panel' },
              { cmd: '/ticket form add <optionId>', desc: 'Add up to 5 short/paragraph modal questions shown when opening a ticket' },
              { cmd: '/ticket post <panelId>', desc: 'Render and publish the interactive button panel in-channel' },
              { cmd: '/ticket transcript <panelId> [#channel]', desc: 'Route closed ticket HTML/message transcripts to a staff channel' },
              { cmd: '/ticket list / delete / form remove', desc: 'Inspect configured panels and edit modal intake fields' },
            ],
          },
        ],
      },
      {
        id: 'starboard',
        title: 'Starboard & Clownboard',
        badge: 'Hall of fame',
        lead: 'Archive community highlights whenever messages reach a reaction threshold — plus an independent Clownboard for comedic moments.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/starboard setup <#channel>', desc: 'Set destination channel for Starboard or Clownboard pins' },
              { cmd: '/starboard threshold <count>', desc: 'Set required reaction count before reposting' },
              { cmd: '/starboard emoji <emoji>', desc: 'Customize trigger emoji (default ⭐ / 🤡)' },
              { cmd: '/starboard color|attachments|selfstar|ignorensfw', desc: 'Fine-tune embeds, NSFW exemptions, jump URLs, and self-starring' },
            ],
          },
        ],
      },
      {
        id: 'server-triggers',
        title: 'Branding, Triggers & Webhooks',
        badge: 'Automation',
        lead: 'Customize Fade’s per-server identity (`/server botprofile`), keep messages pinned with `/sticky`, automate replies with variables, and stream social feeds.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/server prefix <set|view|reset>', desc: 'Configure a custom server command prefix alongside `f!` and `/`' },
              { cmd: '/server botprofile avatar|banner|bio', desc: 'Customize Fade’s avatar, banner image, and bio exclusively in your server' },
              { cmd: '/server translator', desc: 'Enable flag-emoji react-to-translate across any channel' },
              { cmd: '/sticky set / toggle / remove', desc: 'Auto-repin a notice at the bottom of active channels' },
              { cmd: '/responder add <trigger> <reply>', desc: 'Custom keyword auto-responses (supports all script variables)' },
              { cmd: '/reactiontrigger add <word> <emoji>', desc: 'Auto-react with custom/Unicode emojis on keyword matches' },
              { cmd: '/timer add <#channel> <interval>', desc: 'Recurring scheduled announcements' },
              { cmd: '/socialalerts add|list|message|remove', desc: 'Post automatic creator feed alerts into Discord' },
              { cmd: '/webhook', desc: 'Send scripted messages relayed through custom server webhooks' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'engagement',
    ord: '05',
    name: 'Engagement & Stats',
    accent: '#ec4899',
    summary: 'Leveling & XP cards, Cross-Server Economy, Giveaways, Activity/Invite analytics, Family Trees & Scrapbook.',
    stations: [
      {
        id: 'leveling',
        title: 'Leveling & Rewards',
        badge: 'Chat + Voice XP',
        lead: 'Tracks message and active voice channel XP with cooldown guards, customizable rank cards, milestone role rewards, and configurable announcement templates.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/rank [user] / /leaderboard', desc: 'Render visual XP rank cards and top member standings' },
              { cmd: '/levelconfig toggle / channel / cooldown / xprate', desc: 'Control XP range, anti-farm cooldowns, and level-up notification channel' },
              { cmd: '/levelconfig message|messageembed|messageplain', desc: 'Customize level-up messages across card, embed, or plain formats' },
              { cmd: '/levelrewards add <level> <role>', desc: 'Award roles automatically at target levels' },
              { cmd: '/addxp / /removexp / /setxp / /setlevel', desc: 'Direct staff XP and level adjustments' },
            ],
          },
        ],
      },
      {
        id: 'economy',
        title: 'Global Economy',
        badge: 'Shared wallet',
        lead: 'Persistent balances move with users across every Fade server while per-server `/shop` catalogs let admins sell custom roles and perks.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/daily / /work / /balance', desc: 'Claim recurring income and inspect wallet vs bank reserves' },
              { cmd: '/deposit <amount> / /withdraw <amount>', desc: 'Move coins into protected bank storage so `/rob` cannot steal them' },
              { cmd: '/transfer <user> <amount>', desc: 'Send coins globally to another Discord member' },
              { cmd: '/shop / /buy / /inventory', desc: 'Browse local server shop listings and unlock custom items' },
              { cmd: '/gamble / /slots / /coinflip / /rob', desc: 'Classic risk/reward casino games and wallet heists' },
              { cmd: '/economy leaderboard / admin', desc: 'Global net-worth standings and server economy administration' },
            ],
          },
        ],
      },
      {
        id: 'giveaways-reminders',
        title: 'Giveaways, Bump & Counters',
        badge: 'Retention',
        lead: 'Run interactive giveaways with level/role requirements, remind members to `/bump` Disboard on a 2-hour timer, and display live member/bot stats in voice channel titles.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/giveaway start|end|reroll|list', desc: 'Launch timed giveaways with interactive buttons, early finish, and winner rerolls' },
              { cmd: '/giveaway minlevel / requiredroles / image', desc: 'Gate giveaway entries by XP level or role and attach custom banners' },
              { cmd: '/bumpreminder setup|message|toggle', desc: 'Detect Disboard `/bump` automatically and ping 2 hours later' },
              { cmd: '/counter create <type> <format>', desc: 'Create auto-updating voice channels (`Members`, `Humans`, `Bots`, `Online`)' },
            ],
          },
        ],
      },
      {
        id: 'stats-invites',
        title: 'Analytics, Stats & Invites',
        badge: 'Telemetry',
        lead: 'Full message count, voice duration, channel heatmap, and inviter attribution dashboards with customizable ignored channels.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/serverstats / /channelstats', desc: 'High-resolution server & channel activity overview dashboards' },
              { cmd: '/messages [user] / /msglb', desc: 'Individual message counts and server chat leaderboard' },
              { cmd: '/voicestats [user] / /vclb', desc: 'Active voice duration stats and voice-time leaderboard' },
              { cmd: '/invites [user] / /invitelb', desc: 'Breakdown of regular, bonus, left, and fake joins plus top inviters' },
              { cmd: '/inviter <user> / /invited <user>', desc: 'Trace invite attribution and full invited rosters' },
              { cmd: '/managestats blacklistchannel|blacklistcategory', desc: 'Exclude spam/bot channels from inflating leaderboards' },
            ],
          },
        ],
      },
      {
        id: 'social-games',
        title: 'Family, Rep, Scrapbook & Games',
        badge: 'Community',
        lead: 'Render visual server family trees, collect 📸 weekly community memories into a generated Scrapbook, track global karma, and play built-in Discord games.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/propose / /divorce / /adopt / /disown / /runaway / /tree', desc: 'Interactive marriage/adoption tree rendered on a canvas card' },
              { cmd: '/rep / /reputation <user> / /repadmin', desc: 'Daily cross-server member karma points' },
              { cmd: '/scrapbook', desc: 'React 📸 to any memorable message to archive it in the weekly server scrapbook card' },
              { cmd: '/action <type> <user>', desc: '23 roleplay reaction actions (`hug`, `kiss`, `pat`, `bonk`, `slap`, `dance`...)' },
              { cmd: '/wordle / /blackjack / /tictactoe / /connect4 / /minesweeper / /2048 / /trivia / /quote', desc: 'Single & multiplayer Discord mini-games plus quote card renderer' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ai-music',
    ord: '06',
    name: 'AI, Utility & Music',
    accent: '#8b5cf6',
    summary: 'pgvector Server Brain, Zod-validated AI setup, 60+ language RunCode, 320kbps DSP audio, and Spotify.',
    stations: [
      {
        id: 'ai-memory',
        title: 'Server Brain AI & pgvector',
        badge: '1536-dim RAG',
        lead: 'Teach Fade your rules, lore, and FAQ via `/memory` embeddings in PostgreSQL `pgvector`, generate instant formatted embeds with `/ai card`, or let `/ai run` configure modules safely from plain English.',
        blocks: [
          {
            type: 'note',
            tone: 'tip',
            title: 'Zero Prompt-Injection Auto Setup',
            text: '`/ai run` constrains AI output strictly to a Zod-validated JSON schema matched exclusively against your current guild’s verified channel IDs (max 1 call per guild every 5 minutes).',
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/memory add <fact>', desc: 'Embed and index a server fact (up to 500 chars) into 1536d pgvector storage' },
              { cmd: '/memory scrape <#channel>', desc: 'Ingest real knowledge directly from an existing `#rules` or `#info` channel' },
              { cmd: '/memory status / list / delete / clear', desc: 'Audit or prune indexed server memories cleanly' },
              { cmd: '/askai <question> / /ai ask <question>', desc: 'Answer member questions using live retrieved server memories (no API keys needed)' },
              { cmd: '/ai card <type>', desc: 'AI-styled card generator (`server rules`, `welcome message`, `announcement`, `partnership`, `roles guide`, `giveaway`)' },
              { cmd: '/ai run <description>', desc: 'Describe your server vibe to wire logging, welcome, leveling & birthday channels automatically' },
              { cmd: '/imagine <prompt>', desc: 'Fast free AI image generation inside Discord' },
            ],
          },
        ],
      },
      {
        id: 'utility-runcode',
        title: 'Utility, Snipe & RunCode',
        badge: 'Developer tools',
        lead: 'Run sandboxed snippets natively inside Discord via `/runcode`, catch deleted/edited messages with `/snipe`, track birthdays and reminders, and check Last.fm, Valorant, or Fortnite stats.',
        blocks: [
          {
            type: 'h',
            text: 'Native Code Execution (`runcode`)',
          },
          {
            type: 'p',
            text: 'Supports fenced markdown blocks or plain input across `python`, `js`/`node`, `ts`, `c`, `cpp`, `java`, `go`, `rust`, `ruby`, `php`, `bash`, `swift`, and `csharp` (via TIO sandbox runtime).',
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/runcode / f!runcode <lang> <code>', desc: 'Execute code across 60+ runtimes cleanly in Discord' },
              { cmd: '/snipe deleted|edited|clear', desc: 'Recover the most recently deleted or edited message per channel' },
              { cmd: '/afk [reason]', desc: 'Set custom auto-reply status whenever pinged' },
              { cmd: '/remind set|list|cancel', desc: 'Personal time-parsed DM/channel reminders' },
              { cmd: '/birthday set|channel|role|style', desc: 'Automated 24-hour birthday role awards and announcements' },
              { cmd: '/poll create|end', desc: 'Multi-option live polls with timed close' },
              { cmd: '/confess / /confession setup|ban', desc: 'Anonymous confession channel with staff moderation controls' },
              { cmd: '/alias add|list|remove', desc: 'Custom server command shortcuts' },
              { cmd: '/lastfm / /fortnite / /valorant', desc: 'Music scrobble crowns (`whoknows`), Fortnite shop watchlists, and Valorant lookups' },
            ],
          },
        ],
      },
      {
        id: 'music',
        title: 'Music & DSP Filters',
        badge: '320k Lossless',
        lead: 'Play tracks or full playlists from YouTube, Spotify, SoundCloud, and direct URLs with synced lyrics, DJ role locks, 24/7 voice persistence, and 7 studio DSP filter presets.',
        blocks: [
          {
            type: 'grid',
            items: [
              { title: 'bassboost', desc: '7-band warm low-end EQ boost (`0.6` gain sub/mid).' },
              { title: 'nightcore & vaporwave', desc: 'Timescale pitch & tempo modulation (`1.2x` sped up / `0.85x` slowed).' },
              { title: '8d Audio', desc: 'Spatial rotation pan sweep (`rotationHz: 0.2`).' },
              { title: 'karaoke, tremolo & vibrato', desc: 'Vocal isolation band cut and modulated stereo depth (`f!filter list`).' },
            ],
          },
          {
            type: 'cmds',
            items: [
              { cmd: '/play <query or URL>', desc: 'Stream music or queue entire playlists cleanly' },
              { cmd: 'f!filter <preset|clear|list>', desc: 'Apply `bassboost`, `nightcore`, `vaporwave`, `8d`, `karaoke`, `tremolo`, or `vibrato`' },
              { cmd: '/lyrics / /nowplaying / /queue', desc: 'Pull synchronized live lyrics and formatted queue telemetry' },
              { cmd: '/volume <1-200> / /seek <time> / /loop', desc: 'Adjust gain, scrub track timeline, and set off/track/queue loop' },
              { cmd: '/twentyfourseven / /autoplay / /djrole', desc: 'Keep voice connected 24/7, queue similar tracks, or gate player to a DJ role' },
            ],
          },
        ],
      },
      {
        id: 'spotify',
        title: 'Spotify Remote',
        badge: 'Global control',
        lead: 'Authenticate your personal Spotify account once (`/spotify link` or `/ai login`) and control playback across your phone, desktop, or speaker directly from any Discord channel.',
        blocks: [
          {
            type: 'cmds',
            items: [
              { cmd: '/spotify link / /spotify unlink', desc: 'OAuth link or disconnect your personal Spotify account' },
              { cmd: '/spotify now / play / pause / skip / previous', desc: 'Inspect active track and drive playback state remotely' },
              { cmd: '/spotify volume <1-100> / shuffle / repeat', desc: 'Tune output volume, shuffle state, and repeat modes' },
              { cmd: '/ai seek / /ai queue', desc: 'Jump timestamps or push tracks onto your live Spotify queue' },
            ],
          },
        ],
      },
    ],
  },
];

function extractCmdText(st) {
  const cmds = [];
  for (const b of st.blocks) {
    if (b.items) {
      for (const it of b.items) {
        if (it.cmd) cmds.push(it.cmd);
        if (it.cmds) {
          for (const c of it.cmds) cmds.push(c.cmd);
        }
      }
    }
  }
  return cmds.join(' ').toLowerCase();
}

export const STATIONS = [];
export const STATIONS_BY_ID = {};

TRACKS.forEach((track, trackIndex) => {
  track.stations.forEach((st, localIndex) => {
    const record = {
      ...st,
      trackId: track.id,
      trackOrd: track.ord,
      trackName: track.name,
      trackAccent: track.accent,
      trackIndex,
      localIndex,
      trackTotal: track.stations.length,
      globalIndex: STATIONS.length,
      cmdText: extractCmdText(st),
      searchText: extractSearchText(st, track),
    };
    STATIONS.push(record);
    STATIONS_BY_ID[record.id] = record;
  });
});

function extractSearchText(st, track) {
  const parts = [st.title, st.badge || '', st.lead, track.name];
  for (const b of st.blocks) {
    if (b.text) parts.push(b.text);
    if (b.items) {
      for (const it of b.items) {
        if (it.cmd) parts.push(it.cmd);
        if (it.desc) parts.push(it.desc);
        if (it.title) parts.push(it.title);
        if (it.cmds) {
          for (const c of it.cmds) {
            parts.push(c.cmd, c.desc);
          }
        }
      }
    }
  }
  return parts
    .join(' ')
    .replace(/`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .toLowerCase();
}

export function searchDocs(query, limit = 7) {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];
  const tokens = clean.split(/\s+/).filter(Boolean);

  const scored = [];
  for (const st of STATIONS) {
    if (!tokens.every((tk) => st.searchText.includes(tk))) continue;
    let score = 0;
    const lowTitle = st.title.toLowerCase();
    const lowLead = st.lead.toLowerCase();
    const lowBadge = (st.badge || '').toLowerCase();

    if (lowTitle === clean) score += 140;
    for (const tk of tokens) {
      if (lowTitle.startsWith(tk)) score += 60;
      else if (lowTitle.includes(tk)) score += 35;
      if (lowBadge.includes(tk)) score += 18;
      if (st.cmdText.includes(tk)) score += 22;
      if (lowLead.includes(tk)) score += 12;
      score += Math.min(8, st.searchText.split(tk).length - 1) * 3;
    }
    score -= st.globalIndex * 0.04;
    scored.push({ st, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.st);
}

export const STATION_DEMOS = {
  introduction: {
    cmd: '/help',
    title: 'Fade System Directory',
    accent: '#e11d48',
    lines: [
      'Prefix modes: native slash (/) · default f! · custom /server prefix',
      'Active core: 23 subsystems · 28 reference stations',
      'Database: PostgreSQL + 1536-dim pgvector semantic store',
      'Status: Open Access — all modules unlocked free',
    ],
  },
  'open-access': {
    cmd: '/ai status',
    title: 'Open Access Verification',
    accent: '#22c55e',
    lines: [
      '✓ Antinuke v2 + Ghost Quarantine: Unlocked',
      '✓ Server Brain AI (/memory, /askai, /imagine): Unlocked',
      '✓ 320kbps DSP Music & Spotify Remote: Unlocked',
      '✓ Custom Bot Avatar/Banner/Bio (/server botprofile): Unlocked',
    ],
  },
  trapwire: {
    cmd: '/trapwire setup channel:#admin-keys',
    title: 'Trapwire Honeypot Armed',
    accent: '#e11d48',
    lines: [
      '🍯 Trap channel bound -> #admin-keys',
      'Enforcement: Instant permanent ban on any message event',
      'Safety banner posted inside #admin-keys for staff visibility',
    ],
  },
  antiraid: {
    cmd: '/antiraid view',
    title: 'Anti-Raid Threshold Config',
    accent: '#f59e0b',
    lines: [
      'Trigger rate: 6 joins / 8 seconds',
      'Enforcement: Kick + auto-lock active text channels',
      'Min account age: 7 days · Avatar gate: Enabled',
    ],
  },
  automod: {
    cmd: '/automod view',
    title: 'AutoMod Rule Matrix',
    accent: '#e11d48',
    lines: [
      'spam (per-channel) -> mute 5m · links (whitelisted: youtube.com) -> delete',
      'invites -> delete + warn · mentions (cap 5) -> mute 10m',
      'zalgo -> delete · blacklist (14 terms) -> warn',
    ],
  },
  'fake-permissions': {
    cmd: '/fakeperms grant @Moderator ban_members',
    title: 'Fake Permissions Updated',
    accent: '#22c55e',
    lines: [
      '✓ Granted ban_members to @Moderator inside Fade',
      'Native Discord Ban Members perm remains OFF',
      'Blast radius on compromised staff accounts: Zero native Discord UI nuking',
    ],
  },
  'command-scoping': {
    cmd: '/command restrictchannel',
    title: 'Command Restrictions Active',
    accent: '#a31c29',
    lines: [
      'music category restricted strictly to -> #music-cmds',
      'staff_add bound -> @Trial Mod · @Senior Mod',
    ],
  },
  moderation: {
    cmd: '/hardban @raider reason:Malicious webhook spam',
    title: 'Case #1482 Logged',
    accent: '#e11d48',
    lines: [
      'Punishment: Hardban + 7-day message purge',
      'Target persisted on guild hardban lock list',
      'Audit trail written -> #fade-logs',
    ],
  },
  'cases-thresholds': {
    cmd: '/warnthreshold add 3 timeout 30m',
    title: 'Escalation Ladder Updated',
    accent: '#f59e0b',
    lines: [
      '3 warnings -> timeout · 30m',
      '5 warnings -> ban (auto-logged with prior case history)',
    ],
  },
  logging: {
    cmd: '/logs setall #fade-logs',
    title: 'Audit Logging Bound',
    accent: '#22c55e',
    lines: [
      '✓ All 8 log categories routed -> #fade-logs',
      'Categories: message, member, mod, server, voice, role, channel, emoji',
    ],
  },
  'role-systems': {
    cmd: '/roles color setup standard',
    title: 'Fade Color Palette Deployed',
    accent: '#ec4899',
    lines: [
      'Generated 36 curated color swatch roles below @fade',
      'Interactive selector dropdown posted in #roles',
    ],
  },
  tempvoice: {
    cmd: '/tempvoice interface #voice-hub',
    title: 'TempVoice Control Panel',
    accent: '#84cc16',
    lines: [
      'Owner controls: Rename · Limit · Lock/Unlock · Hide/Unhide · Permit · Reject',
      'Auto-claim unlocked via /vc claim when original creator disconnects',
    ],
  },
  tickets: {
    cmd: '/ticket post 1',
    title: 'Ticket Panel #1 Published',
    accent: '#84cc16',
    lines: [
      'Panel: Support Desk (#tickets) · 3 category buttons active',
      'Modal intake form: 4 custom questions attached before channel spawn',
    ],
  },
  starboard: {
    cmd: '/starboard setup #hall-of-fame',
    title: 'Starboard & Clownboard Ready',
    accent: '#eab308',
    lines: [
      '⭐ Starboard -> #hall-of-fame (Threshold: 5 reactions)',
      '🤡 Clownboard -> #clown-quotes (NSFW channels ignored)',
    ],
  },
  'server-triggers': {
    cmd: '/server botprofile bio text:Protected by Fade',
    title: 'Per-Server Identity Synced',
    accent: '#e11d48',
    lines: [
      'Custom server avatar, banner & bio applied exclusively in this guild',
      'Translator reactions (🇺🇳) and sticky notices listening continuously',
    ],
  },
  leveling: {
    cmd: '/rank @luck',
    title: 'Rank Card · Level 24',
    accent: '#ec4899',
    lines: [
      'XP: 18,420 / 21,000 (87%) · Server Rank: #3',
      'Next milestone reward: Level 25 -> @Veteran Role',
    ],
  },
  economy: {
    cmd: '/balance',
    title: 'Global Fade Wallet',
    accent: '#22c55e',
    lines: [
      'Wallet: 4,250 coins · Bank (Protected): 48,900 coins',
      'Local shop: 6 custom server role items available via /shop',
    ],
  },
  'giveaways-reminders': {
    cmd: '/giveaway start prize:Nitro Yearly duration:24h winners:2',
    title: 'Giveaway Live · 24h Remaining',
    accent: '#ec4899',
    lines: [
      'Requirements: Level 5+ · Role @Verified Member',
      'Disboard bump ping scheduled cleanly (+2h offset)',
    ],
  },
  'stats-invites': {
    cmd: '/serverstats',
    title: 'Guild Telemetry Card',
    accent: '#8b5cf6',
    lines: [
      '30d Messages: 142,810 · Voice Hours: 3,840h',
      'Top Inviter: @luck (84 regular · 2 fake filtered)',
    ],
  },
  'social-games': {
    cmd: '/tree @luck',
    title: 'Family Tree & Weekly Scrapbook',
    accent: '#f43f5e',
    lines: [
      'Partner: @partner · Children: 2 · Rep: +94 karma',
      '📸 14 starred moments queued for Sunday Scrapbook card render',
    ],
  },
  'ai-memory': {
    cmd: '/askai How do I appeal a timeout?',
    title: 'Server Brain AI · Cited Reply',
    accent: '#8b5cf6',
    lines: [
      'Retrieved 3 pgvector chunks from #rules & #faq (similarity 0.91)',
      'Answer: Open an Appeal ticket inside #tickets (Panel #1) — moderators review within 12h.',
    ],
  },
  'utility-runcode': {
    cmd: 'f!runcode rust fn main() { println!("Fade Online"); }',
    title: 'RunCode · rust (TIO)',
    accent: '#e11d48',
    lines: [
      '$ rustc main.rs && ./main',
      'stdout: Fade Online',
      'Exit code: 0 · 60+ languages supported',
    ],
  },
  music: {
    cmd: 'f!filter bassboost',
    title: '🎛 Filter Applied — Bass Boost',
    accent: '#8b5cf6',
    lines: [
      'Now playing: Daft Punk - Giorgio by Moroder [320kbps FLAC]',
      'Equalizer: 7-band low-end warm boost active · Lyrics synced',
    ],
  },
  spotify: {
    cmd: '/spotify now',
    title: 'Spotify Remote · Active Device',
    accent: '#22c55e',
    lines: [
      'Track: Frank Ocean — Nights · 02:14 / 05:07',
      'Device: Desktop Player · Volume: 78% · Shuffle: Off',
    ],
  },
};

export function getStationDemo(stationId, customCmd = null) {
  const base = STATION_DEMOS[stationId];
  const st = STATIONS_BY_ID[stationId];
  if (!base && !st) {
    return {
      cmd: customCmd || '/help',
      title: 'Fade Runtime',
      accent: '#e11d48',
      lines: ['Command ready to paste in Discord.'],
    };
  }
  if (!customCmd) {
    return base || {
      cmd: `/${st.id}`,
      title: st.title,
      accent: st.trackAccent || '#e11d48',
      lines: [st.lead],
    };
  }
  return {
    cmd: customCmd,
    title: `${st?.title || 'Command'} · Preview Output`,
    accent: st?.trackAccent || base?.accent || '#e11d48',
    lines: base?.lines || [st?.lead || 'Command executed in #fade-runtime.'],
  };
}
