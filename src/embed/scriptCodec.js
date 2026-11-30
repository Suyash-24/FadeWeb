import { DISCORD_LIMITS } from './data.js';

let uidCounter = 1;
export function makeId(prefix = 'id') {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function createDefaultState() {
  return {
    mode: 'embed',
    content: '',
    color: '#e11d48',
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
  };
}

export function normalizeHexColor(raw, fallback = '#e11d48') {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const hex = Math.max(0, Math.min(0xffffff, Math.round(raw)))
      .toString(16)
      .padStart(6, '0');
    return `#${hex}`;
  }
  if (typeof raw !== 'string') return fallback;
  const clean = raw.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return `#${clean
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toLowerCase()}`;
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) return `#${clean.toLowerCase()}`;
  return fallback;
}

/**
 * Validates HTTP(S) URLs and safe Fade template image variables (`{user.avatar}`, etc.).
 */
export function sanitizeEmbedUrlOrVar(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\{[a-z0-9_.]+\}$/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function encodeValue(str) {
  return String(str ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\n/g, '\\n');
}

/**
 * Serializes editor state cleanly into Fade's `{embed}$v...` or `{card}$v...` format,
 * matching Fade bot's `src/utils/scriptMessages.ts` and `src/utils/welcomecard.ts`.
 */
export function serializeToFadeScript(state) {
  const mode = state.mode === 'card' ? 'card' : 'embed';
  const parts = [`{${mode}}`];

  const color = normalizeHexColor(state.color, '');
  if (color) parts.push(`{color: ${color}}`);

  if (mode === 'card') {
    if (state.title?.trim()) parts.push(`{header: ${encodeValue(state.title.trim())}}`);
    if (state.description?.trim()) parts.push(`{body: ${encodeValue(state.description.trim())}}`);
    if (state.thumbnail?.trim()) parts.push(`{thumbnail: ${state.thumbnail.trim()}}`);
    if (state.image?.trim()) parts.push(`{image: ${state.image.trim()}}`);
    if (state.footerText?.trim()) parts.push(`{footer: ${encodeValue(state.footerText.trim())}}`);
  } else {
    if (state.content?.trim()) parts.push(`{content: ${encodeValue(state.content.trim())}}`);
    if (state.url?.trim()) parts.push(`{url: ${state.url.trim()}}`);

    if (state.authorName?.trim()) {
      const chunks = [encodeValue(state.authorName.trim())];
      if (state.authorIcon?.trim()) chunks.push(state.authorIcon.trim());
      if (state.authorUrl?.trim()) chunks.push(state.authorUrl.trim());
      parts.push(`{author: ${chunks.join(' && ')}}`);
    }

    if (state.title?.trim()) parts.push(`{title: ${encodeValue(state.title.trim())}}`);
    if (state.description?.trim()) parts.push(`{description: ${encodeValue(state.description.trim())}}`);
    if (state.thumbnail?.trim()) parts.push(`{thumbnail: ${state.thumbnail.trim()}}`);
    if (state.image?.trim()) parts.push(`{image: ${state.image.trim()}}`);

    if (Array.isArray(state.fields)) {
      for (const f of state.fields.slice(0, DISCORD_LIMITS.fieldsMax)) {
        const n = f?.name?.trim();
        const v = f?.value?.trim();
        if (!n || !v) continue;
        parts.push(
          f.inline
            ? `{field: ${encodeValue(n)} && ${encodeValue(v)} && inline}`
            : `{field: ${encodeValue(n)} && ${encodeValue(v)}}`
        );
      }
    }

    if (state.footerText?.trim()) {
      const icon = state.footerIcon?.trim();
      parts.push(
        icon
          ? `{footer: ${encodeValue(state.footerText.trim())} && ${icon}}`
          : `{footer: ${encodeValue(state.footerText.trim())}}`
      );
    } else if (state.footerIcon?.trim()) {
      parts.push(`{footer_icon: ${state.footerIcon.trim()}}`);
    }

    if (state.timestamp) {
      parts.push('{timestamp}');
    }
  }

  if (Array.isArray(state.buttons)) {
    for (const b of state.buttons.slice(0, DISCORD_LIMITS.buttonsMax)) {
      const label = b?.label?.trim();
      const url = b?.url?.trim();
      if (!label || !url) continue;
      parts.push(`{button: ${encodeValue(label)} && ${url}}`);
    }
  }

  return parts.join('$v');
}

export function buildBotCommand(state, target = 'ce', { channel = '#general', webhookName = 'announcements' } = {}) {
  const fullScript = serializeToFadeScript(state);
  const taglessScript = fullScript.replace(/^\{(embed|card)\}\$v/i, '');

  switch (target) {
    case 'slash':
      return `/utility ce post script:${fullScript}`;
    case 'welcome':
      return `/welcome script script:${taglessScript}`;
    case 'goodbye':
      return `/goodbye script script:${taglessScript}`;
    case 'webhook':
      return `f!webhook send ${webhookName.trim() || 'announcements'} ${fullScript}`;
    case 'ce':
    default:
      return channel?.trim() ? `f!ce ${channel.trim()} ${fullScript}` : `f!ce ${fullScript}`;
  }
}

export function buildDiscordJson(state) {
  const isCard = state.mode === 'card';
  const colorInt = Number.parseInt(normalizeHexColor(state.color).slice(1), 16);

  const embed = {};
  if (Number.isFinite(colorInt)) embed.color = colorInt;
  if (!isCard && state.authorName?.trim()) {
    embed.author = {
      name: state.authorName.trim(),
      ...(sanitizeEmbedUrlOrVar(state.authorIcon) ? { icon_url: state.authorIcon.trim() } : {}),
      ...(sanitizeEmbedUrlOrVar(state.authorUrl) ? { url: state.authorUrl.trim() } : {}),
    };
  }
  if (state.title?.trim()) embed.title = state.title.trim();
  if (!isCard && sanitizeEmbedUrlOrVar(state.url)) embed.url = state.url.trim();
  if (state.description?.trim()) embed.description = state.description.trim();
  if (!isCard && Array.isArray(state.fields) && state.fields.length) {
    embed.fields = state.fields
      .filter((f) => f?.name?.trim() && f?.value?.trim())
      .slice(0, DISCORD_LIMITS.fieldsMax)
      .map((f) => ({
        name: f.name.trim(),
        value: f.value.trim(),
        ...(f.inline ? { inline: true } : {}),
      }));
  }
  if (sanitizeEmbedUrlOrVar(state.thumbnail)) {
    embed.thumbnail = { url: state.thumbnail.trim() };
  }
  if (sanitizeEmbedUrlOrVar(state.image)) {
    embed.image = { url: state.image.trim() };
  }
  if (state.footerText?.trim()) {
    embed.footer = {
      text: state.footerText.trim(),
      ...(!isCard && sanitizeEmbedUrlOrVar(state.footerIcon) ? { icon_url: state.footerIcon.trim() } : {}),
    };
  }
  if (!isCard && state.timestamp) {
    embed.timestamp = new Date().toISOString();
  }

  const btns = (state.buttons || [])
    .filter((b) => b?.label?.trim() && sanitizeEmbedUrlOrVar(b?.url))
    .slice(0, DISCORD_LIMITS.buttonsMax)
    .map((b) => ({
      type: 2,
      style: 5,
      label: b.label.trim(),
      url: b.url.trim(),
    }));

  const payload = {};
  if (!isCard && state.content?.trim()) payload.content = state.content.trim();
  if (Object.keys(embed).length > 1 || embed.title || embed.description || embed.footer || embed.fields || embed.image || embed.thumbnail || embed.author) {
    payload.embeds = [embed];
  }
  if (btns.length) {
    payload.components = [{ type: 1, components: btns }];
  }

  return JSON.stringify(payload, null, 2);
}

/** Parses balanced top-level `{key: value}` segments inside a `$v` token cleanly. */
function parseSingleSegment(segment) {
  const trimmed = segment.trim().replace(/^\{(?:embed|card)\}\s*/i, '');
  if (!trimmed) return [];

  const scanned = [];
  let depth = 0;
  let blockStart = -1;
  let invalidGap = false;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === '{') {
      if (depth === 0) blockStart = i;
      depth += 1;
    } else if (ch === '}') {
      if (depth === 0) {
        invalidGap = true;
        break;
      }
      depth -= 1;
      if (depth === 0 && blockStart !== -1) {
        const inner = trimmed.slice(blockStart + 1, i);
        const colonIdx = inner.indexOf(':');
        if (colonIdx > 0) {
          const key = inner.slice(0, colonIdx).trim().toLowerCase();
          if (/^\w+$/.test(key)) {
            let value = inner.slice(colonIdx + 1);
            if (value.startsWith(' ')) value = value.slice(1);
            value = value.replace(/\\n/g, '\n').replace(/\s+$/, '');
            scanned.push({ key, value });
          }
        } else if (inner.trim().toLowerCase() === 'timestamp') {
          scanned.push({ key: 'timestamp', value: '' });
        }
        blockStart = -1;
      }
    } else if (depth === 0 && !/\s/.test(ch)) {
      invalidGap = true;
      break;
    }
  }

  if (depth === 0 && !invalidGap && scanned.length > 0) return scanned;

  const match = trimmed.match(/^\{(\w+):([\s\S]*)\}$/);
  if (!match) return [];
  let value = match[2];
  if (value.startsWith(' ')) value = value.slice(1);
  return [{ key: match[1].toLowerCase(), value: value.replace(/\\n/g, '\n').replace(/\s+$/, '') }];
}

/**
 * Parses either Fade `$v` scripts (`f!ce ...`, `{embed}$v...`, `{card}$v...`)
 * or raw Discord Embed JSON into clean editor state.
 */
export function parseAnyInputToState(rawInput) {
  const input = String(rawInput ?? '').trim();
  if (!input) return null;

  // 1) Try Discord JSON format
  if (input.startsWith('{') && input.endsWith('}') && input.includes('"')) {
    try {
      const json = JSON.parse(input);
      if (json && typeof json === 'object') {
        const next = createDefaultState();
        const e = Array.isArray(json.embeds) ? json.embeds[0] : json.embed || json;
        if (typeof json.content === 'string') next.content = json.content;
        if (e && typeof e === 'object') {
          if (e.color !== undefined) next.color = normalizeHexColor(e.color);
          if (typeof e.title === 'string') next.title = e.title;
          if (typeof e.url === 'string') next.url = e.url;
          if (typeof e.description === 'string') next.description = e.description;
          if (e.author && typeof e.author === 'object') {
            if (typeof e.author.name === 'string') next.authorName = e.author.name;
            if (typeof (e.author.icon_url || e.author.iconURL) === 'string') {
              next.authorIcon = e.author.icon_url || e.author.iconURL;
            }
            if (typeof e.author.url === 'string') next.authorUrl = e.author.url;
          }
          if (e.thumbnail && typeof e.thumbnail === 'object' && typeof e.thumbnail.url === 'string') {
            next.thumbnail = e.thumbnail.url;
          }
          if (e.image && typeof e.image === 'object' && typeof e.image.url === 'string') {
            next.image = e.image.url;
          }
          if (e.footer && typeof e.footer === 'object') {
            if (typeof e.footer.text === 'string') next.footerText = e.footer.text;
            if (typeof (e.footer.icon_url || e.footer.iconURL) === 'string') {
              next.footerIcon = e.footer.icon_url || e.footer.iconURL;
            }
          }
          if (e.timestamp) next.timestamp = true;
          if (Array.isArray(e.fields)) {
            next.fields = e.fields
              .filter((f) => f && f.name && f.value)
              .slice(0, DISCORD_LIMITS.fieldsMax)
              .map((f) => ({
                id: makeId('fld'),
                name: String(f.name),
                value: String(f.value),
                inline: Boolean(f.inline),
              }));
          }
        }
        if (Array.isArray(json.components)) {
          const btns = [];
          for (const row of json.components) {
            for (const c of row?.components || []) {
              if (c?.label && c?.url && btns.length < DISCORD_LIMITS.buttonsMax) {
                btns.push({ id: makeId('btn'), label: String(c.label), url: String(c.url) });
              }
            }
          }
          next.buttons = btns;
        }
        return next;
      }
    } catch {
      // fall through to Fade `$v` script parser
    }
  }

  // 2) Strip optional bot command prefixes like `f!ce #channel` or `/utility ce post script:`
  let cleaned = input
    .replace(/^f!ce\s+(?:<#\d+>\s+|#\S+\s+)?/i, '')
    .replace(/^\/(?:utility\s+ce\s+post|welcome\s+script|goodbye\s+script)\s+(?:script:)?/i, '')
    .trim();

  const segments = cleaned.split(/\$v/i);
  const next = createDefaultState();
  let explicitMode = null;

  for (const seg of segments) {
    const low = seg.trim().toLowerCase();
    if (low === '{card}') {
      explicitMode = 'card';
      continue;
    }
    if (low === '{embed}') {
      explicitMode = 'embed';
      continue;
    }
    if (/^\{card\}/i.test(seg.trim())) explicitMode = 'card';
    if (/^\{embed\}/i.test(seg.trim())) explicitMode = 'embed';

    for (const { key, value } of parseSingleSegment(seg)) {
      if ((key === 'header' || key === 'body') && !explicitMode) {
        explicitMode = 'card';
      }
      switch (key) {
        case 'content':
          next.content = value;
          break;
        case 'color':
          next.color = normalizeHexColor(value, next.color);
          break;
        case 'url':
          next.url = value;
          break;
        case 'author_name':
          next.authorName = value;
          break;
        case 'author_icon':
          next.authorIcon = value;
          break;
        case 'author': {
          const [n, i, u] = value.split('&&').map((s) => s.trim());
          if (n) next.authorName = n;
          if (i) next.authorIcon = i;
          if (u) next.authorUrl = u;
          break;
        }
        case 'title':
        case 'header':
          next.title = value;
          break;
        case 'description':
        case 'body':
        case 'desc':
        case 'message':
          next.description = value;
          break;
        case 'thumbnail':
        case 'thumb':
          next.thumbnail = value;
          break;
        case 'image':
          next.image = value;
          break;
        case 'footer': {
          const [t, i] = value.split('&&').map((s) => s.trim());
          if (t) next.footerText = t;
          if (i) next.footerIcon = i;
          break;
        }
        case 'footer_icon':
          next.footerIcon = value;
          break;
        case 'timestamp':
          next.timestamp = true;
          break;
        case 'field': {
          const [n, fv, inl] = value.split('&&').map((s) => s.trim());
          if (n && fv && next.fields.length < DISCORD_LIMITS.fieldsMax) {
            next.fields.push({
              id: makeId('fld'),
              name: n,
              value: fv,
              inline: inl === 'inline' || inl === 'true',
            });
          }
          break;
        }
        case 'button': {
          const parts = value.split('&&').map((s) => s.trim());
          const url = parts.find((p) => /^https?:\/\//i.test(p));
          const label = parts.find(
            (p) => !/^https?:\/\//i.test(p) && !['link', 'blurple', 'green', 'grey', 'red'].includes(p.toLowerCase())
          );
          if (label && url && next.buttons.length < DISCORD_LIMITS.buttonsMax) {
            next.buttons.push({ id: makeId('btn'), label, url });
          }
          break;
        }
        default:
          break;
      }
    }
  }

  next.mode = explicitMode || 'embed';
  return next;
}

export function countEmbedTotalChars(state) {
  let total = 0;
  total += (state.title || '').length;
  total += (state.description || '').length;
  total += (state.authorName || '').length;
  total += (state.footerText || '').length;
  for (const f of state.fields || []) {
    total += (f.name || '').length + (f.value || '').length;
  }
  return total;
}

export function encodeStateToHash(state) {
  try {
    const raw = JSON.stringify(state);
    const bytes = new TextEncoder().encode(raw);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeStateFromHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length > 16000) return null;
  const clean = hashStr.replace(/^#/, '').replace(/^s=/, '');
  if (!clean) return null;
  try {
    const b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object') return null;
    const next = createDefaultState();
    return {
      ...next,
      mode: parsed.mode === 'card' ? 'card' : 'embed',
      content: typeof parsed.content === 'string' ? parsed.content.slice(0, DISCORD_LIMITS.content) : '',
      color: normalizeHexColor(parsed.color, '#e11d48'),
      url: typeof parsed.url === 'string' ? parsed.url.slice(0, 512) : '',
      authorName: typeof parsed.authorName === 'string' ? parsed.authorName.slice(0, DISCORD_LIMITS.authorName) : '',
      authorIcon: typeof parsed.authorIcon === 'string' ? parsed.authorIcon.slice(0, 512) : '',
      authorUrl: typeof parsed.authorUrl === 'string' ? parsed.authorUrl.slice(0, 512) : '',
      title: typeof parsed.title === 'string' ? parsed.title.slice(0, DISCORD_LIMITS.title) : '',
      description: typeof parsed.description === 'string' ? parsed.description.slice(0, DISCORD_LIMITS.description) : '',
      thumbnail: typeof parsed.thumbnail === 'string' ? parsed.thumbnail.slice(0, 512) : '',
      image: typeof parsed.image === 'string' ? parsed.image.slice(0, 512) : '',
      footerText: typeof parsed.footerText === 'string' ? parsed.footerText.slice(0, DISCORD_LIMITS.footerText) : '',
      footerIcon: typeof parsed.footerIcon === 'string' ? parsed.footerIcon.slice(0, 512) : '',
      timestamp: Boolean(parsed.timestamp),
      fields: Array.isArray(parsed.fields)
        ? parsed.fields.slice(0, DISCORD_LIMITS.fieldsMax).map((f) => ({
            id: makeId('fld'),
            name: typeof f?.name === 'string' ? f.name.slice(0, DISCORD_LIMITS.fieldName) : '',
            value: typeof f?.value === 'string' ? f.value.slice(0, DISCORD_LIMITS.fieldValue) : '',
            inline: Boolean(f?.inline),
          }))
        : [],
      buttons: Array.isArray(parsed.buttons)
        ? parsed.buttons.slice(0, DISCORD_LIMITS.buttonsMax).map((b) => ({
            id: makeId('btn'),
            label: typeof b?.label === 'string' ? b.label.slice(0, 80) : '',
            url: typeof b?.url === 'string' ? b.url.slice(0, 512) : '',
          }))
        : [],
    };
  } catch {
    return null;
  }
}
