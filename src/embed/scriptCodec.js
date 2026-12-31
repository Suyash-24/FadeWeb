import { DISCORD_LIMITS } from './data.js';

let uidCounter = 1;
export function makeId(prefix = 'id') {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function createV2Block(type = 'text', seed = {}) {
  const id = seed.id || makeId('blk');
  switch (type) {
    case 'heading':
      return { id, type: 'heading', text: seed.text ?? 'Section Heading' };
    case 'section':
      return {
        id,
        type: 'section',
        text: seed.text ?? 'Add structured copy beside a thumbnail or link button.',
        accessoryType: seed.accessoryType || 'thumb',
        thumbUrl: seed.thumbUrl ?? '{servericon}',
        btnLabel: seed.btnLabel ?? 'Open Link',
        btnUrl: seed.btnUrl ?? 'https://fadebot.me',
      };
    case 'separator':
      return {
        id,
        type: 'separator',
        divider: seed.divider !== false,
        spacing: seed.spacing === 'lg' ? 'lg' : 'sm',
      };
    case 'gallery':
      return {
        id,
        type: 'gallery',
        items: Array.isArray(seed.items) && seed.items.length ? seed.items : [''],
      };
    case 'row':
      return {
        id,
        type: 'row',
        buttons:
          Array.isArray(seed.buttons) && seed.buttons.length
            ? seed.buttons
            : [{ id: makeId('rbtn'), label: 'Learn More', url: 'https://fadebot.me' }],
      };
    case 'text':
    default:
      return { id, type: 'text', text: seed.text ?? 'Write cleanly using **Discord Markdown**.' };
  }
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
    blocks: [
      createV2Block('heading', { text: '{server}' }),
      createV2Block('separator', { divider: true, spacing: 'sm' }),
      createV2Block('section', {
        text: 'Welcome **{user}** — you are member **{ordinal}**.',
        accessoryType: 'thumb',
        thumbUrl: '{user.avatar}',
      }),
    ],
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
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === 'none' || trimmed === 'clean') return 'none';
  const clean = trimmed.replace(/^#/, '');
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
  const trimmed = raw.trim().replace(/[\x00-\x1f\x7f]/g, '');
  if (!trimmed || trimmed.length > 512) return '';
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

export function countV2Components(state) {
  if (state?.mode !== 'card') return 0;
  let total = 1; // Container root
  for (const blk of state.blocks || []) {
    if (!blk) continue;
    switch (blk.type) {
      case 'heading':
      case 'text':
      case 'separator':
        total += 1;
        break;
      case 'section': {
        const hasAcc =
          (blk.accessoryType === 'thumb' && Boolean(sanitizeEmbedUrlOrVar(blk.thumbUrl))) ||
          (blk.accessoryType === 'button' && Boolean(blk.btnLabel?.trim() && sanitizeEmbedUrlOrVar(blk.btnUrl)));
        total += 2 + (hasAcc ? 1 : 0);
        break;
      }
      case 'gallery': {
        const valid = (blk.items || []).filter((u) => sanitizeEmbedUrlOrVar(u)).slice(0, 10);
        if (valid.length > 0) total += 1 + valid.length;
        break;
      }
      case 'row': {
        const valid = (blk.buttons || [])
          .filter((b) => b?.label?.trim() && sanitizeEmbedUrlOrVar(b?.url))
          .slice(0, 5);
        if (valid.length > 0) total += 1 + valid.length;
        break;
      }
      default:
        break;
    }
  }
  return total;
}

export function detectUnsafeMentions(state) {
  const texts = [];
  if (state.content) texts.push(state.content);
  if (state.title) texts.push(state.title);
  if (state.description) texts.push(state.description);
  for (const f of state.fields || []) {
    if (f?.name) texts.push(f.name);
    if (f?.value) texts.push(f.value);
  }
  for (const b of state.blocks || []) {
    if (b?.text) texts.push(b.text);
  }

  const found = new Set();
  const combined = texts.join('\n');
  if (/@everyone/i.test(combined)) found.add('@everyone');
  if (/@here/i.test(combined)) found.add('@here');
  if (/<@&\d{15,22}>/.test(combined)) found.add('@role');
  return {
    hasMention: found.size > 0,
    tags: [...found],
  };
}

/**
 * Serializes editor state cleanly into Fade's `{embed}$v...` or multi-block `{card}$v...` syntax.
 */
export function serializeToFadeScript(state) {
  const mode = state.mode === 'card' ? 'card' : 'embed';
  const parts = [`{${mode}}`];

  const color = normalizeHexColor(state.color, '');
  if (color) parts.push(`{color: ${color}}`);

  if (mode === 'card') {
    const blocks = Array.isArray(state.blocks) ? state.blocks : [];
    for (const blk of blocks) {
      if (!blk) continue;
      if (blk.type === 'heading' && blk.text?.trim()) {
        parts.push(`{heading: ${encodeValue(blk.text.trim())}}`);
      } else if (blk.type === 'text' && blk.text?.trim()) {
        parts.push(`{text: ${encodeValue(blk.text.trim())}}`);
      } else if (blk.type === 'separator') {
        const div = blk.divider !== false ? 'divider' : 'clean';
        const sp = blk.spacing === 'lg' ? 'lg' : 'sm';
        parts.push(`{separator: ${div} && ${sp}}`);
      } else if (blk.type === 'section') {
        const txt = encodeValue((blk.text || '').trim() || '\u200b');
        if (blk.accessoryType === 'button' && blk.btnLabel?.trim() && sanitizeEmbedUrlOrVar(blk.btnUrl)) {
          parts.push(`{section: ${txt} && btn:${encodeValue(blk.btnLabel.trim())} && ${blk.btnUrl.trim()}}`);
        } else if (blk.accessoryType === 'thumb' && sanitizeEmbedUrlOrVar(blk.thumbUrl)) {
          parts.push(`{section: ${txt} && thumb:${blk.thumbUrl.trim()}}`);
        } else {
          parts.push(`{section: ${txt}}`);
        }
      } else if (blk.type === 'gallery') {
        const valid = (blk.items || []).map((u) => sanitizeEmbedUrlOrVar(u)).filter(Boolean).slice(0, 10);
        if (valid.length) parts.push(`{gallery: ${valid.join(' && ')}}`);
      } else if (blk.type === 'row') {
        const valid = (blk.buttons || [])
          .filter((b) => b?.label?.trim() && sanitizeEmbedUrlOrVar(b?.url))
          .slice(0, 5)
          .map((b) => `${encodeValue(b.label.trim())} && ${b.url.trim()}`);
        if (valid.length) parts.push(`{row: ${valid.join(' | ')}}`);
      }
    }
    return parts.join('$v');
  }

  // Classic Embed mode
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

  if (state.timestamp) parts.push('{timestamp}');

  if (Array.isArray(state.buttons)) {
    for (const b of state.buttons.slice(0, DISCORD_LIMITS.buttonsMax)) {
      const label = b?.label?.trim();
      const url = sanitizeEmbedUrlOrVar(b?.url);
      if (!label || !url) continue;
      parts.push(`{button: ${encodeValue(label)} && ${url}}`);
    }
  }

  return parts.join('$v');
}

export function buildBotCommand(state, target = 'ce', { channel = '#general', webhookName = 'announcements' } = {}) {
  const fullScript = serializeToFadeScript(state);
  const taglessScript = fullScript.replace(/^\{(embed|card|v2)\}\$v/i, '');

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
  if (state.mode === 'card') {
    const accentHex = normalizeHexColor(state.color, '#e11d48');
    const accentInt = accentHex === 'none' ? undefined : Number.parseInt(accentHex.slice(1), 16);
    const children = [];

    for (const blk of state.blocks || []) {
      if (!blk) continue;
      if (blk.type === 'heading' && blk.text?.trim()) {
        children.push({ type: 10, content: /^#{1,3}\s/.test(blk.text.trim()) ? blk.text.trim() : `## ${blk.text.trim()}` });
      } else if (blk.type === 'text' && blk.text?.trim()) {
        children.push({ type: 10, content: blk.text.trim() });
      } else if (blk.type === 'separator') {
        children.push({ type: 14, divider: blk.divider !== false, spacing: blk.spacing === 'lg' ? 2 : 1 });
      } else if (blk.type === 'section') {
        const sec = { type: 9, components: [{ type: 10, content: (blk.text || '').trim() || '\u200b' }] };
        if (blk.accessoryType === 'button' && blk.btnLabel?.trim() && sanitizeEmbedUrlOrVar(blk.btnUrl)) {
          sec.accessory = { type: 2, style: 5, label: blk.btnLabel.trim(), url: blk.btnUrl.trim() };
        } else if (blk.accessoryType === 'thumb' && sanitizeEmbedUrlOrVar(blk.thumbUrl)) {
          sec.accessory = { type: 11, media: { url: blk.thumbUrl.trim() } };
        }
        children.push(sec);
      } else if (blk.type === 'gallery') {
        const items = (blk.items || [])
          .map((u) => sanitizeEmbedUrlOrVar(u))
          .filter(Boolean)
          .slice(0, 10)
          .map((url) => ({ media: { url } }));
        if (items.length) children.push({ type: 12, items });
      } else if (blk.type === 'row') {
        const btns = (blk.buttons || [])
          .filter((b) => b?.label?.trim() && sanitizeEmbedUrlOrVar(b?.url))
          .slice(0, 5)
          .map((b) => ({ type: 2, style: 5, label: b.label.trim(), url: b.url.trim() }));
        if (btns.length) children.push({ type: 1, components: btns });
      }
    }

    const payload = {
      flags: 32768,
      components: [
        {
          type: 17,
          ...(Number.isFinite(accentInt) ? { accent_color: accentInt } : {}),
          components: children,
        },
      ],
    };
    return JSON.stringify(payload, null, 2);
  }

  const colorInt = Number.parseInt(normalizeHexColor(state.color, '#e11d48').slice(1), 16);
  const embed = {};
  if (Number.isFinite(colorInt)) embed.color = colorInt;
  if (state.authorName?.trim()) {
    embed.author = {
      name: state.authorName.trim(),
      ...(sanitizeEmbedUrlOrVar(state.authorIcon) ? { icon_url: state.authorIcon.trim() } : {}),
      ...(sanitizeEmbedUrlOrVar(state.authorUrl) ? { url: state.authorUrl.trim() } : {}),
    };
  }
  if (state.title?.trim()) embed.title = state.title.trim();
  if (sanitizeEmbedUrlOrVar(state.url)) embed.url = state.url.trim();
  if (state.description?.trim()) embed.description = state.description.trim();
  if (Array.isArray(state.fields) && state.fields.length) {
    embed.fields = state.fields
      .filter((f) => f?.name?.trim() && f?.value?.trim())
      .slice(0, DISCORD_LIMITS.fieldsMax)
      .map((f) => ({
        name: f.name.trim(),
        value: f.value.trim(),
        ...(f.inline ? { inline: true } : {}),
      }));
  }
  if (sanitizeEmbedUrlOrVar(state.thumbnail)) embed.thumbnail = { url: state.thumbnail.trim() };
  if (sanitizeEmbedUrlOrVar(state.image)) embed.image = { url: state.image.trim() };
  if (state.footerText?.trim()) {
    embed.footer = {
      text: state.footerText.trim(),
      ...(sanitizeEmbedUrlOrVar(state.footerIcon) ? { icon_url: state.footerIcon.trim() } : {}),
    };
  }
  if (state.timestamp) embed.timestamp = new Date().toISOString();

  const btns = (state.buttons || [])
    .filter((b) => b?.label?.trim() && sanitizeEmbedUrlOrVar(b?.url))
    .slice(0, DISCORD_LIMITS.buttonsMax)
    .map((b) => ({ type: 2, style: 5, label: b.label.trim(), url: b.url.trim() }));

  const payload = {};
  if (state.content?.trim()) payload.content = state.content.trim();
  if (Object.keys(embed).length > 1 || embed.title || embed.description || embed.footer || embed.fields || embed.image || embed.thumbnail || embed.author) {
    payload.embeds = [embed];
  }
  if (btns.length) payload.components = [{ type: 1, components: btns }];
  return JSON.stringify(payload, null, 2);
}

function parseSingleSegment(segment) {
  const trimmed = segment.trim().replace(/^\{(?:embed|card|v2)\}\s*/i, '');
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

function sanitizeRowButtonsFromStr(raw) {
  return String(raw || '')
    .split(/\s*\|\s*/)
    .slice(0, 5)
    .map((entry) => {
      const parts = entry.split('&&').map((s) => s.trim());
      const url = parts.find((p) => sanitizeEmbedUrlOrVar(p));
      const label = parts.find(
        (p) => p !== url && !['link', 'blurple', 'green', 'grey', 'red', 'btn', 'button'].includes(p.toLowerCase())
      );
      return url && label ? { id: makeId('rbtn'), label: label.slice(0, 80), url } : null;
    })
    .filter(Boolean);
}

/** Strict property-whitelisted normalizer preventing prototype pollution and invalid URLs. */
export function sanitizeImportedState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const base = createDefaultState();
  const mode = raw.mode === 'card' || raw.mode === 'v2' ? 'card' : 'embed';

  const sanitizeBlock = (blk) => {
    if (!blk || typeof blk !== 'object') return null;
    const type = ['heading', 'text', 'section', 'separator', 'gallery', 'row'].includes(blk.type)
      ? blk.type
      : 'text';
    return createV2Block(type, {
      id: blk.id || makeId('blk'),
      text: typeof blk.text === 'string' ? blk.text.slice(0, 2000) : '',
      accessoryType: blk.accessoryType === 'button' || blk.accessoryType === 'thumb' ? blk.accessoryType : 'none',
      thumbUrl: sanitizeEmbedUrlOrVar(blk.thumbUrl),
      btnLabel: typeof blk.btnLabel === 'string' ? blk.btnLabel.slice(0, 80) : '',
      btnUrl: sanitizeEmbedUrlOrVar(blk.btnUrl),
      divider: blk.divider !== false,
      spacing: blk.spacing === 'lg' ? 'lg' : 'sm',
      items: Array.isArray(blk.items) ? blk.items.slice(0, 10).map(sanitizeEmbedUrlOrVar).filter(Boolean) : [],
      buttons: Array.isArray(blk.buttons)
        ? blk.buttons
            .slice(0, 5)
            .map((b) =>
              b?.label && sanitizeEmbedUrlOrVar(b?.url)
                ? { id: makeId('rbtn'), label: String(b.label).slice(0, 80), url: sanitizeEmbedUrlOrVar(b.url) }
                : null
            )
            .filter(Boolean)
        : [],
    });
  };

  return {
    ...base,
    mode,
    content: typeof raw.content === 'string' ? raw.content.slice(0, DISCORD_LIMITS.content) : '',
    color: normalizeHexColor(raw.color, '#e11d48'),
    url: sanitizeEmbedUrlOrVar(raw.url),
    authorName: typeof raw.authorName === 'string' ? raw.authorName.slice(0, DISCORD_LIMITS.authorName) : '',
    authorIcon: sanitizeEmbedUrlOrVar(raw.authorIcon),
    authorUrl: sanitizeEmbedUrlOrVar(raw.authorUrl),
    title: typeof raw.title === 'string' ? raw.title.slice(0, DISCORD_LIMITS.title) : '',
    description: typeof raw.description === 'string' ? raw.description.slice(0, DISCORD_LIMITS.description) : '',
    thumbnail: sanitizeEmbedUrlOrVar(raw.thumbnail),
    image: sanitizeEmbedUrlOrVar(raw.image),
    footerText: typeof raw.footerText === 'string' ? raw.footerText.slice(0, DISCORD_LIMITS.footerText) : '',
    footerIcon: sanitizeEmbedUrlOrVar(raw.footerIcon),
    timestamp: Boolean(raw.timestamp),
    fields: Array.isArray(raw.fields)
      ? raw.fields.slice(0, DISCORD_LIMITS.fieldsMax).map((f) => ({
          id: makeId('fld'),
          name: typeof f?.name === 'string' ? f.name.slice(0, DISCORD_LIMITS.fieldName) : '',
          value: typeof f?.value === 'string' ? f.value.slice(0, DISCORD_LIMITS.fieldValue) : '',
          inline: Boolean(f?.inline),
        }))
      : [],
    buttons: Array.isArray(raw.buttons)
      ? raw.buttons
          .slice(0, DISCORD_LIMITS.buttonsMax)
          .map((b) =>
            b?.label && sanitizeEmbedUrlOrVar(b?.url)
              ? { id: makeId('btn'), label: String(b.label).slice(0, 80), url: sanitizeEmbedUrlOrVar(b.url) }
              : null
          )
          .filter(Boolean)
      : [],
    blocks: Array.isArray(raw.blocks)
      ? raw.blocks.slice(0, 30).map(sanitizeBlock).filter(Boolean)
      : base.blocks,
  };
}

export function parseAnyInputToState(rawInput) {
  const input = String(rawInput ?? '').trim();
  if (!input || input.length > 24000) return null;

  // 1) Try Discord JSON format (classic embed OR V2 Container)
  if (input.startsWith('{') && input.endsWith('}') && input.includes('"')) {
    try {
      const json = JSON.parse(input);
      if (json && typeof json === 'object') {
        const container = Array.isArray(json.components)
          ? json.components.find((c) => c?.type === 17)
          : null;
        if (container) {
          const blocks = [];
          for (const child of container.components || []) {
            if (child?.type === 10 && typeof child.content === 'string') {
              if (child.content.startsWith('## ')) {
                blocks.push(createV2Block('heading', { text: child.content.slice(3) }));
              } else {
                blocks.push(createV2Block('text', { text: child.content }));
              }
            } else if (child?.type === 14) {
              blocks.push(
                createV2Block('separator', {
                  divider: child.divider !== false,
                  spacing: child.spacing === 2 ? 'lg' : 'sm',
                })
              );
            } else if (child?.type === 9) {
              const txt = (child.components || []).map((t) => t?.content || '').filter(Boolean).join('\n');
              const acc = child.accessory;
              blocks.push(
                createV2Block('section', {
                  text: txt,
                  accessoryType: acc?.type === 2 ? 'button' : acc?.type === 11 ? 'thumb' : 'none',
                  thumbUrl: acc?.type === 11 ? sanitizeEmbedUrlOrVar(acc.media?.url) : '',
                  btnLabel: acc?.type === 2 ? acc.label : '',
                  btnUrl: acc?.type === 2 ? sanitizeEmbedUrlOrVar(acc.url) : '',
                })
              );
            } else if (child?.type === 12) {
              blocks.push(
                createV2Block('gallery', {
                  items: (child.items || []).map((it) => sanitizeEmbedUrlOrVar(it?.media?.url)).filter(Boolean),
                })
              );
            } else if (child?.type === 1) {
              blocks.push(
                createV2Block('row', {
                  buttons: (child.components || [])
                    .map((b) =>
                      b?.label && sanitizeEmbedUrlOrVar(b?.url)
                        ? { id: makeId('rbtn'), label: b.label, url: b.url }
                        : null
                    )
                    .filter(Boolean),
                })
              );
            }
          }
          return sanitizeImportedState({
            mode: 'card',
            color: container.accent_color !== undefined ? normalizeHexColor(container.accent_color) : 'none',
            blocks,
          });
        }

        const next = createDefaultState();
        const e = Array.isArray(json.embeds) ? json.embeds[0] : json.embed || json;
        if (typeof json.content === 'string') next.content = json.content;
        if (e && typeof e === 'object') {
          if (e.color !== undefined) next.color = normalizeHexColor(e.color);
          if (typeof e.title === 'string') next.title = e.title;
          if (typeof e.url === 'string') next.url = sanitizeEmbedUrlOrVar(e.url);
          if (typeof e.description === 'string') next.description = e.description;
          if (e.author && typeof e.author === 'object') {
            if (typeof e.author.name === 'string') next.authorName = e.author.name;
            if (typeof (e.author.icon_url || e.author.iconURL) === 'string') {
              next.authorIcon = sanitizeEmbedUrlOrVar(e.author.icon_url || e.author.iconURL);
            }
            if (typeof e.author.url === 'string') next.authorUrl = sanitizeEmbedUrlOrVar(e.author.url);
          }
          if (e.thumbnail?.url) next.thumbnail = sanitizeEmbedUrlOrVar(e.thumbnail.url);
          if (e.image?.url) next.image = sanitizeEmbedUrlOrVar(e.image.url);
          if (e.footer && typeof e.footer === 'object') {
            if (typeof e.footer.text === 'string') next.footerText = e.footer.text;
            if (e.footer.icon_url || e.footer.iconURL) {
              next.footerIcon = sanitizeEmbedUrlOrVar(e.footer.icon_url || e.footer.iconURL);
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
              if (c?.label && sanitizeEmbedUrlOrVar(c?.url) && btns.length < DISCORD_LIMITS.buttonsMax) {
                btns.push({ id: makeId('btn'), label: String(c.label), url: sanitizeEmbedUrlOrVar(c.url) });
              }
            }
          }
          next.buttons = btns;
        }
        return sanitizeImportedState(next);
      }
    } catch {
      // fall through
    }
  }

  // 2) Fade script format (`{embed}$v...`, `{card}$v...`, `{v2}$v...`)
  const cleaned = input
    .replace(/^f!ce\s+(?:<#\d+>\s+|#\S+\s+)?/i, '')
    .replace(/^f!webhook\s+send\s+\S+\s+/i, '')
    .replace(/^\/(?:utility\s+ce\s+post|welcome\s+script|goodbye\s+script)\s+(?:script:)?/i, '')
    .trim();

  const segments = cleaned.split(/\$v/i);
  const next = createDefaultState();
  next.blocks = [];
  let explicitMode = null;
  let hasMultiV2 = false;
  const legacyCard = { header: '', body: '', thumb: '', image: '', footer: '', buttons: [] };

  for (const seg of segments) {
    const low = seg.trim().toLowerCase();
    if (low === '{card}' || low === '{v2}') {
      explicitMode = 'card';
      continue;
    }
    if (low === '{embed}') {
      explicitMode = 'embed';
      continue;
    }
    if (/^\{(card|v2)\}/i.test(seg.trim())) explicitMode = 'card';
    if (/^\{embed\}/i.test(seg.trim())) explicitMode = 'embed';

    for (const { key, value } of parseSingleSegment(seg)) {
      if (['heading', 'text', 'section', 'separator', 'sep', 'gallery', 'row'].includes(key)) {
        explicitMode = 'card';
        hasMultiV2 = true;
      } else if ((key === 'header' || key === 'body') && !explicitMode) {
        explicitMode = 'card';
      }

      switch (key) {
        case 'color':
          next.color = normalizeHexColor(value, next.color);
          break;
        case 'heading':
          next.blocks.push(createV2Block('heading', { text: value }));
          break;
        case 'text':
          next.blocks.push(createV2Block('text', { text: value }));
          break;
        case 'section': {
          const chunks = value.split('&&').map((s) => s.trim()).filter(Boolean);
          let thumbUrl = '';
          let btnLabel = '';
          let btnUrl = '';
          const txtParts = [];
          for (const ch of chunks) {
            if (/^(?:thumb|thumbnail):/i.test(ch)) {
              thumbUrl = sanitizeEmbedUrlOrVar(ch.replace(/^(?:thumb|thumbnail):/i, '').trim());
            } else if (/^(?:btn|button):/i.test(ch)) {
              btnLabel = ch.replace(/^(?:btn|button):/i, '').trim();
            } else if (btnLabel && !btnUrl && /^https?:\/\//i.test(ch)) {
              btnUrl = sanitizeEmbedUrlOrVar(ch);
            } else {
              txtParts.push(ch);
            }
          }
          next.blocks.push(
            createV2Block('section', {
              text: txtParts.join('\n'),
              accessoryType: btnLabel && btnUrl ? 'button' : thumbUrl ? 'thumb' : 'none',
              thumbUrl,
              btnLabel,
              btnUrl,
            })
          );
          break;
        }
        case 'separator':
        case 'sep': {
          const pts = value.toLowerCase().split('&&').map((s) => s.trim());
          next.blocks.push(
            createV2Block('separator', {
              divider: !pts.includes('clean') && !pts.includes('false'),
              spacing: pts.includes('lg') || pts.includes('large') ? 'lg' : 'sm',
            })
          );
          break;
        }
        case 'gallery':
          next.blocks.push(
            createV2Block('gallery', {
              items: value.split('&&').map((s) => sanitizeEmbedUrlOrVar(s)).filter(Boolean).slice(0, 10),
            })
          );
          break;
        case 'row': {
          const rbs = sanitizeRowButtonsFromStr(value);
          if (rbs.length) next.blocks.push(createV2Block('row', { buttons: rbs }));
          break;
        }
        case 'content':
          next.content = value;
          break;
        case 'url':
          next.url = sanitizeEmbedUrlOrVar(value);
          break;
        case 'author_name':
          next.authorName = value;
          break;
        case 'author_icon':
          next.authorIcon = sanitizeEmbedUrlOrVar(value);
          break;
        case 'author': {
          const [n, i, u] = value.split('&&').map((s) => s.trim());
          if (n) next.authorName = n;
          if (i) next.authorIcon = sanitizeEmbedUrlOrVar(i);
          if (u) next.authorUrl = sanitizeEmbedUrlOrVar(u);
          break;
        }
        case 'title':
          next.title = value;
          legacyCard.header = value;
          break;
        case 'header':
          next.title = value;
          legacyCard.header = value;
          break;
        case 'description':
        case 'body':
        case 'desc':
        case 'message':
          next.description = value;
          legacyCard.body = value;
          break;
        case 'thumbnail':
        case 'thumb':
          next.thumbnail = sanitizeEmbedUrlOrVar(value);
          legacyCard.thumb = next.thumbnail;
          break;
        case 'image':
          next.image = sanitizeEmbedUrlOrVar(value);
          legacyCard.image = next.image;
          break;
        case 'footer': {
          const [t, i] = value.split('&&').map((s) => s.trim());
          if (t) {
            next.footerText = t;
            legacyCard.footer = t;
          }
          if (i) next.footerIcon = sanitizeEmbedUrlOrVar(i);
          break;
        }
        case 'footer_icon':
          next.footerIcon = sanitizeEmbedUrlOrVar(value);
          break;
        case 'timestamp':
          next.timestamp = true;
          break;
        case 'field': {
          const [n, fv, inl] = value.split('&&').map((s) => s.trim());
          if (n && fv && next.fields.length < DISCORD_LIMITS.fieldsMax) {
            next.fields.push({ id: makeId('fld'), name: n, value: fv, inline: inl === 'inline' || inl === 'true' });
          }
          break;
        }
        case 'button': {
          const rbs = sanitizeRowButtonsFromStr(value);
          for (const rb of rbs) {
            if (next.buttons.length < DISCORD_LIMITS.buttonsMax) {
              next.buttons.push({ id: makeId('btn'), label: rb.label, url: rb.url });
              legacyCard.buttons.push(rb);
            }
          }
          break;
        }
        default:
          break;
      }
    }
  }

  next.mode = explicitMode || 'embed';
  if (next.mode === 'card' && !hasMultiV2) {
    const converted = [];
    if (legacyCard.header) converted.push(createV2Block('heading', { text: legacyCard.header }));
    if (legacyCard.header && (legacyCard.body || legacyCard.thumb)) {
      converted.push(createV2Block('separator', { divider: true, spacing: 'sm' }));
    }
    if (legacyCard.body && legacyCard.thumb) {
      converted.push(
        createV2Block('section', { text: legacyCard.body, accessoryType: 'thumb', thumbUrl: legacyCard.thumb })
      );
    } else if (legacyCard.body) {
      converted.push(createV2Block('text', { text: legacyCard.body }));
    } else if (legacyCard.thumb) {
      converted.push(
        createV2Block('section', { text: '\u200b', accessoryType: 'thumb', thumbUrl: legacyCard.thumb })
      );
    }
    if (legacyCard.image) converted.push(createV2Block('gallery', { items: [legacyCard.image] }));
    if (legacyCard.footer) {
      converted.push(createV2Block('separator', { divider: true, spacing: 'sm' }));
      converted.push(createV2Block('text', { text: `-# ${legacyCard.footer}` }));
    }
    if (legacyCard.buttons.length) {
      converted.push(createV2Block('row', { buttons: legacyCard.buttons }));
    }
    next.blocks = converted.length ? converted : createDefaultState().blocks;
  } else if (!next.blocks.length) {
    next.blocks = createDefaultState().blocks;
  }

  return sanitizeImportedState(next);
}

export function countEmbedTotalChars(state) {
  if (state.mode === 'card') {
    let total = 0;
    for (const blk of state.blocks || []) {
      if (blk?.text) total += blk.text.length;
    }
    return total;
  }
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
  if (typeof hashStr !== 'string' || hashStr.length > 32000) return null;
  const clean = hashStr.replace(/^#/, '').replace(/^s=/, '');
  if (!clean) return null;
  try {
    const b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return sanitizeImportedState(parsed);
  } catch {
    return null;
  }
}
