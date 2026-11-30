// Complete Fade command catalog (23 modules) preserving every command & subcommand
export const RAW_MODULES = [
  ['general', 'General', 'Core server inspection, profiles, and game lookups.', 'utility', [
    ['help', "Browse Fade's commands"],
    ['ping', 'Check latency and connection'],
    ['avatar', "Show a user's avatar in full resolution"],
    ['userinfo', 'Show information about a user'],
    ['serverinfo', 'Show server details'],
    ['serverstats', 'Show an analytics server stats card'],
    ['membercount', 'Show total, human and bot counts'],
    ['snipe', 'Show the last deleted or edited message', 'deleted:Show the last deleted message|edited:Show the last edited message|clear:Clear snipe data'],
    ['profile', 'Manage or view user profiles', 'view:View a user profile|privacy:Toggle your profile privacy'],
    ['fortnite', 'Fortnite shop, news and cosmetic watchlists', "item:Look up a cosmetic|news:Show Battle Royale news|ping:Set the role pinged on shop updates|set:Set the daily shop channel|view:Show today's shop|voting:Toggle vote reactions on the shop message|watch:Get a DM when a cosmetic appears|watchlist:Show your watch list"],
    ['lastfm', 'Last.fm stats and now playing', "cr:Set custom reactions on your now playing message|crowns:Show artist crowns in this server|globalwhoknows:Show top listeners across all servers|login:Link your account|logout:Unlink your account|mode:Customize the now playing card|nowplaying:Show your current track or another user's|profile:Show profile stats|recent:Show recent tracks|refresh:Refresh your cached library|topalbums:Show top albums|topartists:Show top artists|toptracks:Show top tracks|whoknows:Show who in this server knows an artist best"],
    ['valorant', 'Valorant agent, map and weapon lookups', 'agent:Look up an agent|agents:List all agents|map:Look up a map|maps:List all maps|skin:Look up a skin|weapon:Look up a weapon'],
  ]],
  ['moderation', 'Moderation', 'Deterministic bans, cases, mutes, purges, and staff tools.', 'security', [
    ['ban', 'Ban a member'],
    ['unban', 'Unban a user'],
    ['kick', 'Kick a member'],
    ['softban', 'Ban and unban a member to wipe their messages'],
    ['hardban', 'Ban a member and wipe 7 days of messages'],
    ['unhardban', 'Remove a user from the hardban list and unban them'],
    ['massban', 'Ban multiple IDs at once'],
    ['fakeban', 'Pretend to ban a member'],
    ['mute', 'Time out a member'],
    ['unmute', 'Remove a timeout'],
    ['warn', 'Warn a member'],
    ['warnings', 'View or clear warnings'],
    ['warnthreshold', 'Manage warning thresholds', 'add:Add or update a threshold|clear:Remove all thresholds|list:List thresholds|remove:Remove a threshold'],
    ['case', 'Manage moderation cases', 'delete:Delete a case|edit:Edit a case reason|view:View a case'],
    ['reason', 'Update a case reason'],
    ['modhistory', "View a user's moderation history"],
    ['modstats', 'View moderator statistics'],
    ['purge', 'Purge messages with advanced filters'],
    ['slowmode', 'Set channel slowmode'],
    ['lock', 'Lock a channel or the whole server'],
    ['unlock', 'Unlock a channel or the whole server'],
    ['strip', 'Remove all roles from a member'],
    ['stripstaff', 'Remove staff roles from a member'],
    ['nickname', 'Set or reset member nicknames', 'reset:Reset a nickname|set:Set a nickname'],
    ['fakeperms', 'Manage fake permissions for roles', 'clear:Remove all fake permissions from a role|grant:Grant a fake permission to a role|list:List fake permissions|revoke:Revoke a fake permission'],
    ['invoke', 'Customize moderation command messages', 'dm:Set the DM sent to punished users|message:Set the channel response|reset:Reset invoke messages to default|view:View invoke messages'],
    ['emoji', 'Manage server emojis'],
    ['steal', 'Steal an emoji or sticker'],
    ['enlarge', 'Enlarge a custom emoji to full size'],
    ['drag', 'Move a member into your voice channel'],
    ['vmove', 'Move members between voice channels'],
    ['vmute', 'Server-mute a member in voice'],
    ['vunmute', 'Remove a server mute'],
    ['vdeafen', 'Server-deafen a member in voice'],
    ['vundeafen', 'Remove a server deafen'],
    ['vdisconnect', 'Disconnect a member from voice'],
  ]],
  ['leveling', 'Leveling', 'XP curves, custom rank cards, and tiered role rewards.', 'community', [
    ['rank', 'Check your level and XP'],
    ['leaderboard', 'Show the XP leaderboard'],
    ['addxp', 'Add XP to a user'],
    ['removexp', 'Remove XP from a user'],
    ['setxp', 'Set XP to an amount'],
    ['setlevel', 'Set a level directly'],
    ['levelconfig', 'Configure leveling', 'channel:Set the level-up channel|cooldown:Set the XP cooldown|message:Set the level-up card message|messageembed:Set the level-up embed message|messageplain:Set a plain text level-up message|toggle:Enable or disable leveling|view:Show current settings|xprate:Set the XP range per message'],
    ['levelrewards', 'Manage role rewards for levels', 'add:Add a role reward|list:List rewards|remove:Remove a reward'],
  ]],
  ['antinuke', 'Anti-Nuke', '11ms audit-log interception, whitelists, and role stripping.', 'security', [
    ['antinuke', 'Configure antinuke protection', 'admin:Grant a user permission to configure antinuke|admins:View users who can configure antinuke|botprotection:Block unauthorized bot additions|logging:Set the antinuke alert channel|module:Enable or disable a protection module|punishment:Set the punishment for a module|threshold:Set how many actions trigger protection|toggle:Enable or disable antinuke|trust:Whitelist a user from detection|unadmin:Revoke config access|untrust:Remove a user from the whitelist|vanity:Protect against unauthorized vanity URL changes|view:Show current settings|whitelist:List trusted users|window:Set the time window for tracking actions'],
  ]],
  ['antiraid', 'Antiraid', 'Join-flood quarantine, age gates, and avatar checks.', 'security', [
    ['antiraid', 'Configure raid protection', 'accountage:Kick accounts below a minimum age|action:Set what happens to raiders|avatarrequired:Kick members without a profile picture|lock:Lock all channels when a raid is detected|raid:Ban or kick accounts that joined in the last set time|recentban:Ban the last N accounts to join|state:Manually toggle raid state|threshold:Set the joins-per-seconds trigger|toggle:Enable or disable antiraid|trust:Exempt a user from checks|untrust:Remove a user from the exempt list|view:Show current settings|whitelist:List exempt users'],
  ]],
  ['automod', 'AutoMod', 'Spam detection, blacklists, and link whitelists.', 'security', [
    ['automod', 'Configure automatic moderation', 'blacklist:Manage the word blacklist|ignorechannel:Toggle whether a channel is ignored|ignorerole:Toggle whether a role is ignored|logchannel:Set the log channel|punishment:Set the punishment for a rule|rule:Enable or disable a rule|spammode:Track spam per channel instead of per server|threshold:Set detection thresholds|toggle:Enable or disable AutoMod|view:Show current settings|whitelist:Allow a domain through Anti-Links'],
  ]],
  ['logging', 'Logging', 'Per-category audit trails and selective ignores.', 'security', [
    ['logs', 'Configure server logging', 'disable:Disable all logging|ignore:Ignore a member or channel|ignorelist:List ignored members and channels|set:Set the log channel for a category|setall:Send all categories to one channel|toggle:Enable or disable a log event|unignore:Remove an ignore entry|view:Show logging configuration'],
  ]],
  ['welcome', 'Welcome', 'Arrival & departure cards, autoroles, and test previews.', 'community', [
    ['welcome', 'Configure welcome messages', 'autorole:Toggle a role given to members on join|build:Open the welcome wizard|channel:Set the welcome channel|destruct:Remove a welcome message|dm:Set a DM for new members|message:Set the welcome message|script:Use raw embed or card syntax|style:Set the message style|test:Send a test welcome|toggle:Enable or disable welcome|view:View current settings'],
    ['goodbye', 'Configure goodbye messages', 'build:Open the goodbye wizard|channel:Set the goodbye channel|destruct:Remove a goodbye message|message:Set the goodbye message|script:Use raw embed or card syntax|style:Set the message style|test:Send a test goodbye|toggle:Enable or disable goodbye|view:View current settings'],
  ]],
  ['tickets', 'Tickets', 'Multi-type support panels, intake forms, and routing.', 'community', [
    ['ticket', 'Set up ticket panels', 'add:Add a form field|addtype:Add a ticket type button|create:Create a panel|delete:Delete a panel|list:List panels or form fields|post:Post or repost a panel|remove:Remove a form field'],
  ]],
  ['tempvoice', 'TempVoice', 'Ephemeral 384kbps voice lounges with instant controls.', 'voice', [
    ['tempvoice', 'Manage TempVoice settings and control panel', 'defaultlimit:Set the default user limit|defaultname:Set the default channel name|interface:Post the control panel|setup:Set up TempVoice|toggle:Enable or disable TempVoice|view:View settings'],
    ['vc', 'Control your temporary voice channel', 'claim:Claim an ownerless channel|hide:Hide the channel|info:Show channel info|kick:Remove someone from the channel|limit:Set the user limit|lock:Lock the channel|name:Rename the channel|permit:Allow a user to join|reject:Deny a user from joining|transfer:Transfer ownership|unhide:Unhide the channel|unlock:Unlock the channel'],
  ]],
  ['giveaways', 'Giveaways', 'Timed drops, role gates, level minimums, and rerolls.', 'community', [
    ['giveaway', 'Run and manage giveaways', 'delete:Cancel and delete a giveaway|description:Set a description|duration:Change the end time|end:End early and pick winners|host:Change the host|image:Set an image URL|list:List active giveaways|minlevel:Set a minimum level|prize:Change the prize|requiredroles:Set required roles|reroll:Reroll winners|start:Start a giveaway|winners:Change the winner count'],
  ]],
  ['starboard', 'Starboard', 'Highlight Hall of Fame & Clownboard reaction pins.', 'community', [
    ['starboard', 'Configure the starboard and clownboard', 'attachments:Toggle attachments|color:Set the accent color|emoji:Set the star or clownboard emoji|ignorensfw:Toggle ignoring NSFW channels|jumpurl:Toggle jump URLs|selfstar:Allow self-starring|setup:Set the starboard or clownboard channel|threshold:Set star or clown thresholds|timestamp:Toggle timestamps|toggle:Toggle the starboard or clownboard|view:View settings'],
  ]],
  ['roles', 'Roles', 'Booster perks, reaction buttons, vanity & server tag roles.', 'community', [
    ['autorole', 'Manage roles given automatically on join', 'add:Add an autorole|clear:Clear all autoroles|list:List autoroles|remove:Remove an autorole'],
    ['boosterrole', 'Manage booster roles', 'channel:Set the boost announcement channel|cleanup:Remove roles from non-boosters|color:Change your booster role color|create:Create your booster role|icon:Set the booster role icon|list:List booster roles|message:Set the boost message|messageembed:Set the boost embed message|messageplain:Set a plain text boost message|remove:Remove booster role settings|rename:Rename your booster role|set:Set the base role or awarded role|view:View the awarded role'],
    ['reactionrole', 'Manage reaction roles, buttons and dropdowns', 'add:Add a button, dropdown option or reaction role|clear:Remove buttons or the select menu|list:List panels or reaction roles|remove:Remove a dropdown role or reaction role|removebutton:Remove a role button'],
    ['role', 'Assign or remove a role from a user'],
    ['roleicon', 'Set or remove a role icon'],
    ['servertag', 'Manage the server tag award system', 'channel:Set the announcement channel|config:Configure the system|disable:Disable server tags|image:Set the announcement image|message:Set the announcement message|role:Set the awarded role'],
    ['vanity', 'Manage vanity award roles', 'add:Add a vanity role|channel:Set the announcement channel|config:Configure vanity roles|disable:Disable the system|list:List vanity roles|message:Set the announcement message|remove:Remove a vanity role|set:Set the vanity keyword'],
    ['bind', 'Bind a command to a required role'],
    ['rolealias', 'Manage role name aliases'],
  ]],
  ['marriage', 'Marriage', 'Server family trees, proposals, and ship scores.', 'community', [
    ['propose', 'Propose marriage to another user'],
    ['divorce', 'Divorce your current partner'],
    ['adopt', 'Adopt another user as your child'],
    ['disown', 'Disown one of your children'],
    ['runaway', 'Run away from your parent'],
    ['tree', 'View your family tree'],
    ['ship', 'Check compatibility between two users'],
  ]],
  ['reputation', 'Reputation', 'Member karma points and staff rep adjustments.', 'community', [
    ['rep', 'View a reputation profile'],
    ['reputation', 'Award reputation to a user'],
    ['repadmin', 'Manually adjust reputation (admin only)'],
  ]],
  ['scrapbook', 'Scrapbook', 'Weekly automated community memory digests.', 'community', [
    ['scrapbook', 'View the weekly server scrapbook'],
  ]],
  ['utility', 'Utility', 'pgvector Server Brain AI, code execution, embeds, and automation.', 'utility', [
    ['afk', 'Set your AFK status and message'],
    ['alias', 'Manage command aliases', 'add:Create an alias|list:List aliases|remove:Delete an alias'],
    ['askai', 'Ask the AI a question'],
    ['imagine', 'Generate an AI image'],
    ['birthday', 'Manage birthdays and announcements', 'announcements:Toggle announcements|channel:Set the announcement channel|list:List birthdays|message:Set the custom message|remove:Remove your birthday|role:Set the birthday role|set:Set your birthday|style:Set the message style|system:Toggle the whole system|view:View a birthday or current config'],
    ['bumpreminder', 'Set up bump reminders', 'message:Set the reminder message|setup:Set up bump reminders|toggle:Toggle reminders|view:View settings'],
    ['builder', 'Interactive UI to build and post custom embeds'],
    ['confess', 'Submit an anonymous confession'],
    ['confession', 'Manage anonymous confessions', 'ban:Ban a user from confessing|disable:Disable confessions|setup:Set the confession channel'],
    ['counter', 'Manage counter channels', 'create:Create a counter channel|delete:Delete a counter|list:List counters|toggle:Toggle a counter|update:Force an update'],
    ['memory', "Teach Fade your server's facts", 'add:Teach Fade a server fact|clear:Wipe all server memories|delete:Forget a memory by ID|list:List memories|scrape:Learn from a channel|status:Show the memory count'],
    ['poll', 'Create and manage polls', 'create:Create a poll|end:End a poll early'],
    ['reactiontrigger', 'Manage reaction triggers', 'add:Add a trigger|delete:Delete a trigger|list:List triggers|toggle:Toggle a trigger'],
    ['remind', 'Manage your reminders', 'cancel:Cancel a reminder|list:List your reminders|set:Create a reminder'],
    ['responder', 'Manage auto responders', 'add:Add an auto responder|delete:Delete a responder|edit:Edit a responder|list:List responders|toggle:Toggle a responder|view:View a responder'],
    ['social', 'Manage social media notifications', 'add:Add a social notification|list:List notifications|message:Set a notification message|remove:Remove a notification'],
    ['spotify', 'Control your Spotify playback from Discord', 'now:Show your currently playing track|play:Resume playback|pause:Pause playback|skip:Skip to the next track|previous:Go to the previous track|volume:Set playback volume|shuffle:Toggle shuffle|repeat:Set repeat mode|link:Link your Spotify account|unlink:Unlink your Spotify account'],
    ['sticky', 'Manage sticky messages', "list:List sticky messages|remove:Remove a sticky message|set:Set or update a sticky message|toggle:Toggle a sticky message|view:View a channel's sticky message"],
    ['timer', 'Manage auto messages', 'add:Create an auto message|list:List auto messages|remove:Remove an auto message|view:View an auto message'],
    ['webhook', 'Relay a message through a webhook'],
    ['runcode', 'Run code in 60+ programming languages directly in Discord'],
  ]],
  ['fun', 'Fun', 'Blackjack, Wordle, trivia, quote cards, and RP actions.', 'community', [
    ['blackjack', 'Play blackjack'],
    ['trivia', 'Answer a trivia question'],
    ['wordle', 'Play a game of Wordle'],
    ['tictactoe', 'Play tic-tac-toe with another user'],
    ['quote', 'Turn a replied message into a quote card'],
    ['action', 'Roleplay actions', 'hug:Hug a user|kiss:Kiss a user|pat:Pat a user|slap:Slap a user|bite:Bite a user|cuddle:Cuddle with a user|bully:Bully a user|lick:Lick a user|yeet:Yeet a user|highfive:High-five a user|handhold:Hold hands with a user|nom:Nom on a user|kill:Kill a user|poke:Poke a user|bonk:Bonk a user|stare:Stare at a user|blush:Blush at a user|cry:Cry|dance:Dance|smile:Smile|wave:Wave at a user|wink:Wink at a user|smug:Act smug'],
  ]],
  ['economy', 'Economy', 'Server banking, shops, dailies, and casino games.', 'community', [
    ['balance', 'View your wallet and bank'],
    ['daily', 'Claim your daily coins'],
    ['work', 'Earn coins by working'],
    ['deposit', 'Deposit coins into the bank'],
    ['withdraw', 'Withdraw coins from the bank'],
    ['transfer', 'Send coins to another user'],
    ['shop', 'Browse the server shop'],
    ['buy', 'Buy a shop item'],
    ['inventory', 'View your purchased items'],
    ['coinflip', 'Bet on a coin flip'],
    ['gamble', 'Take a 50/50 gamble'],
    ['slots', 'Spin the slot machine'],
    ['rob', "Try to rob a user's wallet"],
    ['economy', 'Economy administration and leaderboard', 'leaderboard:Show the richest users|admin:Economy admin tools'],
  ]],
  ['music', 'Music', '320kbps lossless DSP, lyrics, 8D filters, and 24/7 radio.', 'voice', [
    ['play', 'Play a song or playlist from a URL or search'],
    ['pause', 'Pause or resume playback'],
    ['skip', 'Skip the current track'],
    ['stop', 'Stop playback and clear the queue'],
    ['queue', 'View the current queue'],
    ['nowplaying', 'Show the current track with progress'],
    ['lyrics', 'Show lyrics for the current or a searched track'],
    ['seek', 'Seek to a position in the track'],
    ['volume', 'Set the playback volume (1 to 200)'],
    ['loop', 'Set the loop mode: off, track or queue'],
    ['shuffle', 'Shuffle the queue'],
    ['move', 'Move a queued track to a new position'],
    ['remove', 'Remove a track by queue position'],
    ['filter', 'Apply audio filters like bass boost or nightcore'],
    ['autoplay', 'Toggle autoplay of related tracks'],
    ['twentyfourseven', 'Toggle 24/7 mode to keep the bot in voice'],
    ['join', 'Summon the bot to your voice channel'],
    ['djrole', 'View or set the DJ role'],
  ]],
  ['server', 'Server', 'Message, voice-time, invite, and channel analytics.', 'utility', [
    ['serverstats', 'Show a detailed analytics dashboard'],
    ['channelstats', 'Show channel activity stats'],
    ['messages', "Show a user's message count"],
    ['msglb', 'Show the message leaderboard'],
    ['voicestats', "Show a user's voice activity stats"],
    ['vclb', 'Show the voice time leaderboard'],
    ['invites', 'Show invite stats for a user'],
    ['invited', 'List the users someone invited'],
    ['inviter', 'Find who invited a user'],
    ['invitelb', 'Show the invite leaderboard'],
    ['managestats', 'Adjust and reset tracked stats', 'addmessages:Add to a message count|removemessages:Remove from a message count|addvctime:Add voice time|removevctime:Remove voice time|blacklistcategory:Exclude a category from tracking|blacklistchannel:Exclude a channel from tracking|resetmessages:Reset message stats|resetvoice:Reset voice stats'],
  ]],
  ['security', 'Security', 'Trapwire honeypot traps against compromised accounts.', 'security', [
    ['trapwire', 'Set a honeypot channel that instantly bans anyone who sends a message in it', 'set:Set the trapwire channel|disable:Disable the trapwire|status:View trapwire status|delete:Delete the trapwire config'],
  ]],
  ['config', 'Config', 'Custom prefix, channel command scopes, and bot branding.', 'utility', [
    ['prefix', 'Set a custom command prefix'],
    ['translator', 'Toggle the flag emoji translator'],
    ['command', 'Control which commands can be used where', 'disable:Disable a command or category|enable:Re-enable a command or category|restrictchannel:Restrict a command to a channel|restrictrole:Restrict a command to a role|unrestrict:Remove a restriction|view:Show restrictions and disabled commands'],
    ['botprofile', "Customize the bot's appearance in this server"],
  ]],
];

function parseSubs(s) {
  return s.split('|').map((entry) => {
    const idx = entry.indexOf(':');
    return idx < 0
      ? { n: entry.trim(), d: '' }
      : { n: entry.slice(0, idx).trim(), d: entry.slice(idx + 1).trim() };
  });
}

// Alternating Obsidian, Porcelain, & Crimson finishes matching Fade design system
const THEME_CYCLE = ['obsidian', 'porcelain', 'crimson'];

export const MODULES = RAW_MODULES.map(([id, name, tagline, group, rawCmds], idx) => {
  const cmds = rawCmds.map((c) => ({
    n: c[0],
    d: c[1] || '',
    subs: c[2] ? parseSubs(c[2]) : null,
  }));
  const count = cmds.reduce((acc, c) => acc + (c.subs ? c.subs.length : 1), 0);
  const preview = [];
  cmds.forEach((c) => preview.push(c.n));
  if (cmds.length < 6) {
    cmds.forEach((c) => {
      if (c.subs) c.subs.forEach((s) => preview.push(`${c.n} ${s.n}`));
    });
  }
  return {
    i: idx,
    ord: String(idx + 1).padStart(2, '0'),
    id,
    name,
    tagline,
    group,
    cmds,
    count,
    preview: preview.slice(0, 8),
    theme: id === 'antinuke' || id === 'security' || id === 'tempvoice'
      ? 'crimson'
      : idx % 2 === 0
        ? 'obsidian'
        : 'porcelain',
  };
});

// Span tiers (largest modules get flagship 2x2 or wide 2x1 plates)
const sortedByCount = [...MODULES].sort((a, b) => b.count - a.count);
sortedByCount.forEach((m, rank) => {
  m.span = rank < 2 ? 'big' : rank < 6 ? 'wide' : 'sm';
});

export const MODULES_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
export const TOTAL_COMMANDS = MODULES.reduce((acc, m) => acc + m.count, 0);

export const CATEGORY_TABS = [
  { id: 'all', label: 'All Modules', count: MODULES.length },
  { id: 'security', label: 'Security & Mod', count: MODULES.filter((m) => m.group === 'security').length },
  { id: 'voice', label: 'Voice & Audio', count: MODULES.filter((m) => m.group === 'voice').length },
  { id: 'utility', label: 'AI & Utility', count: MODULES.filter((m) => m.group === 'utility').length },
  { id: 'community', label: 'Community & Fun', count: MODULES.filter((m) => m.group === 'community').length },
];

// Flat searchable index for slash / prefix live picker
export const FLAT_INDEX = [];
MODULES.forEach((m) => {
  m.cmds.forEach((c) => {
    FLAT_INDEX.push({ m, c, sub: null, name: c.n, desc: c.d });
    if (c.subs) {
      c.subs.forEach((s) => {
        FLAT_INDEX.push({ m, c, sub: s, name: `${c.n} ${s.n}`, desc: s.d || c.d });
      });
    }
  });
});

export function tokenizeQuery(q) {
  return q.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

export function matchesTokens(haystack, tokens) {
  if (!tokens.length) return true;
  const low = haystack.toLowerCase();
  return tokens.every((tk) => low.includes(tk));
}

export function searchFlatCommands(q, limit = 6) {
  const tk = tokenizeQuery(q);
  if (!tk.length) {
    const defaults = ['help', 'antinuke', 'tempvoice', 'play', 'askai', 'ban'];
    return {
      total: 0,
      items: defaults
        .map((name) => FLAT_INDEX.find((f) => !f.sub && f.name === name))
        .filter(Boolean),
    };
  }

  const whole = q.trim().toLowerCase();
  const scored = [];
  FLAT_INDEX.forEach((f, idx) => {
    const hay = `${f.name} ${f.desc} ${f.m.name}`;
    if (!matchesTokens(hay, tk)) return;
    const lowName = f.name.toLowerCase();
    let score = 0;
    if (lowName === whole) score += 100;
    if (lowName.startsWith(tk[0])) score += 50;
    else if (lowName.includes(tk[0])) score += 25;
    if (f.sub) score -= 3;
    score -= lowName.length * 0.1;
    scored.push({ f, score, idx });
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return {
    total: scored.length,
    items: scored.slice(0, limit).map((entry) => entry.f),
  };
}
