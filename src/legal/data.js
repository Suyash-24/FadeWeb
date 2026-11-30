export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';

export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

export const EFFECTIVE_DATE = 'November 27, 2026';

export const LEGAL_DOCS = {
  terms: {
    id: 'terms',
    code: 'DOC // 01',
    name: 'Terms of Service',
    headline: 'Fair rules for running Fade.',
    summary:
      'Governs access to Fade across Discord servers, slash commands, custom prefix tools, WebUI endpoints, and security automation.',
    principles: [
      {
        num: 'A',
        title: 'Everything unlocked free',
        copy: 'All core moderation, Antinuke v2, Server Brain AI, and music modules operate under Open Access without forced paywalls.',
      },
      {
        num: 'B',
        title: 'Server owners stay in control',
        copy: 'Guild administrators configure permissions, logging channels, and automation rules for their own communities.',
      },
      {
        num: 'C',
        title: 'Zero abuse tolerance',
        copy: 'Using Fade for raids, API stress-testing, automated harassment, or bypassing Discord Terms revokes access immediately.',
      },
    ],
    clauses: [
      {
        id: 'terms-1',
        num: '01',
        title: 'Acceptance & Discord Alignment',
        formal:
          'By inviting Fade to a Discord server or invoking any command, you agree to these Terms alongside Discord’s Terms of Service and Community Guidelines. If you do not accept these rules, remove the bot from your server immediately.',
        plain:
          'Using Fade means following both our rules and Discord’s rules. If you disagree, simply kick the bot.',
      },
      {
        id: 'terms-2',
        num: '02',
        title: 'Server Owner Responsibility',
        formal:
          'Guild owners and authorized administrators choose which modules (including Audit Logging, Antinuke quarantine, AutoMod, and AI Memory) are active and remain solely responsible for lawful configuration and member notice within their server.',
        plain:
          'Server owners decide what features to switch on and are responsible for how they configure Fade inside their server.',
      },
      {
        id: 'terms-3',
        num: '03',
        title: 'Acceptable Use & System Integrity',
        formal:
          'You may not invoke Fade to harass individuals, distribute unlawful content, automate mass spam/raiding, probe internal tokens, reverse-engineer proprietary canvas/AI pipelines, or intentionally overload shared database and audio nodes.',
        plain:
          'Don’t weaponize Fade against people, spam Discord, attempt exploits, or overload the bot on purpose.',
      },
      {
        id: 'terms-4',
        num: '04',
        title: 'Open Access Availability',
        formal:
          'As of v2.5.0+, Fade’s entire feature suite is available free under Open Access without mandatory subscription gating. We reserve the right to introduce rate limits or modify experimental modules cleanly with notice via /changelog.',
        plain:
          'Every feature is unlocked free right now; we may enforce anti-spam rate limits or adjust modules over time.',
      },
      {
        id: 'terms-5',
        num: '05',
        title: 'Service Uptime & Modifications',
        formal:
          'Fade is provided on an "as is" and "as available" basis across distributed Node.js/TypeScript runtime hosts. Scheduled maintenance, Discord API changes, or upstream AI/audio provider outages may temporarily interrupt specific modules.',
        plain:
          'We aim for fast 24/7 uptime, but Discord outages or third-party AI/audio disruptions can occasionally pause features.',
      },
      {
        id: 'terms-6',
        num: '06',
        title: 'Termination & Guild Bans',
        formal:
          'Administrators may terminate usage anytime by removing Fade from their guild. Operators Kai & Billy reserve the right to blacklist users or servers engaged in severe abuse, credential scraping, or bot-exploitation attempts.',
        plain:
          'Leave anytime by removing Fade. Abusive accounts or raiding servers can be blacklisted permanently.',
      },
      {
        id: 'terms-7',
        num: '07',
        title: 'Limitation of Liability',
        formal:
          'To the maximum extent permitted by applicable law, Fade and its independent developers are not liable for indirect, incidental, or consequential damages resulting from misconfigured server permissions, deleted channels, or third-party Discord outages.',
        plain:
          'Test dangerous admin permissions carefully—while we build strict role guards, we aren’t liable for server misconfigurations.',
      },
    ],
  },
  privacy: {
    id: 'privacy',
    code: 'DOC // 02',
    name: 'Privacy Policy',
    headline: 'Strict minimal state. Zero sales.',
    summary:
      'Explains exact PostgreSQL tables, 10-minute ephemeral RAM caches, pgvector embeddings, and user-initiated deletion rights inside Fade.',
    principles: [
      {
        num: 'A',
        title: '10-minute RAM Snipe TTL',
        copy: 'Deleted/edited snipe buffers live strictly in volatile process memory and purge automatically after 10 minutes.',
      },
      {
        num: 'B',
        title: 'Zero personal data sales',
        copy: 'We never sell, rent, or broker user IDs, message logs, or server telemetry to data brokers or ad networks.',
      },
      {
        num: 'C',
        title: 'Full removal on request',
        copy: 'Delete Server Brain entries directly via commands or request complete guild/user database erasure in Support Discord.',
      },
    ],
    clauses: [
      {
        id: 'privacy-1',
        num: '01',
        title: 'Identifiers & Configuration Data',
        formal:
          'Fade stores strictly necessary Discord snowflake IDs (guild, user, channel, and role IDs), configured prefix/logging settings, moderation case records, leveling XP totals, economy balances, and optional Spotify/Last.fm link tokens inside isolated PostgreSQL tables.',
        plain:
          'We save the Discord IDs and server settings needed so things like levels, moderation cases, and welcome cards persist.',
      },
      {
        id: 'privacy-2',
        num: '02',
        title: 'Message Content & Ephemeral Buffers',
        formal:
          'While MessageContent intent enables AutoMod scanning, leveling XP, custom responders, and /utility snipe caching, Fade does NOT permanently archive full chat transcripts. Snipe and edit-snipe buffers live strictly in RAM and auto-expire after 10 minutes.',
        plain:
          'Fade reads messages only when active features need them; deleted-message snipe caches auto-wipe from RAM every 10 minutes.',
      },
      {
        id: 'privacy-3',
        num: '03',
        title: 'Server Brain AI & pgvector Memory',
        formal:
          'Only explicit server facts saved by administrators via /ai memory (or channel snapshots archived via /scrapbook) are embedded and stored per guild in server_memories. Queries run strictly isolated per guildId via cosine similarity without cross-server sharing.',
        plain:
          'AI only remembers facts your staff intentionally taught it, and one server’s AI memory never leaks into another.',
      },
      {
        id: 'privacy-4',
        num: '04',
        title: 'Third-Party Subprocessors',
        formal:
          'To render interactive features, minimal payload fragments are transmitted solely when invoked to core infrastructure: Discord Gateway/REST, PostgreSQL database hosting, Groq AI inference (when /ai is called), Spotify API (when explicitly linked), and Lavalink audio nodes.',
        plain:
          'We only share minimal request data with hosting, Discord, Spotify, or AI APIs strictly at the moment you trigger them.',
      },
      {
        id: 'privacy-5',
        num: '05',
        title: 'Security Role & Permission Guards',
        formal:
          'Automated systems enforce hard dangerous-permission checks before touching roles (blocking Administrator, ManageGuild, ManageRoles, BanMembers escalation) so compromised config states cannot weaponize automated color or reaction roles.',
        plain:
          'Fade blocks dangerous permission assignments automatically so automation tools can’t be tricked into giving admin rights.',
      },
      {
        id: 'privacy-6',
        num: '06',
        title: 'Retention & Your Deletion Rights',
        formal:
          'Server configurations persist only while Fade remains active or awaiting rejoin. You may inspect, export, or request permanent deletion of your user records or entire server configuration at any time via the official Support Discord (#support-desk).',
        plain:
          'Ask us in the Support Discord anytime and we’ll wipe all records linked to your Discord user ID or server ID.',
      },
      {
        id: 'privacy-7',
        num: '07',
        title: 'Minimum Age Compliance',
        formal:
          'Fade operates strictly through Discord and complies with Discord’s regional minimum digital consent age (13+ in most regions, or higher where mandated locally). We do not knowingly retain profiles belonging to underage accounts.',
        plain:
          'You must meet Discord’s minimum age requirement in your country to use Fade.',
      },
    ],
  },
};

export const DATA_LIFECYCLE_TIERS = [
  {
    id: 'ram',
    tag: 'VOLATILE RAM',
    ttl: '10 MIN AUTO-WIPE',
    title: 'Snipe & Live Session Caches',
    details:
      'Deleted/edited message previews for /utility snipe and active music queues live strictly in volatile memory and vanish within 10 minutes or process restart.',
    stores: ['Channel ID + last message snapshot (RAM)', 'Playback queue state', 'AFK / cooldown timestamps'],
  },
  {
    id: 'postgres',
    tag: 'POSTGRESQL',
    ttl: 'GUILD ISOLATED',
    title: 'Core Settings & Moderation State',
    details:
      'Structured server configs stored cleanly via Drizzle ORM with cascading guild foreign keys—covering Antinuke thresholds, logging routes, leveling XP, and cases.',
    stores: ['Guild/Channel/Role Snowflake IDs', 'Moderation cases & warn logs', 'Welcome script & color palette configs'],
  },
  {
    id: 'pgvector',
    tag: 'PGVECTOR 1536-D',
    ttl: 'INSTANT ADMIN WIPE',
    title: 'Server Brain Semantic Store',
    details:
      'Embeddings created exclusively when staff invoke /ai memory save. Never cross-queried between guilds and removable anytime per entry or guild.',
    stores: ['Staff-authored FAQ snippets', '1536-dim cosine vector index', 'Guild isolation partition key'],
  },
];

export const DSAR_TEMPLATE =
  'Data Deletion Request · Target: [User ID or Server ID] · Reason: Remove all stored Fade records';

