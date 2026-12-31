import React, { useMemo, useState } from 'react';
import { ExternalLink, Moon, ShieldAlert, Sun } from 'lucide-react';
import {
  countV2Components,
  detectUnsafeMentions,
  normalizeHexColor,
  sanitizeEmbedUrlOrVar,
} from './scriptCodec';

function buildOrdinal(numStr) {
  const n = Number.parseInt(String(numStr).replace(/[^0-9]/g, ''), 10);
  if (!Number.isFinite(n)) return '1st';
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n.toLocaleString()}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

export function resolvePreviewVariables(text, sample, enabled) {
  if (!text || !enabled) return text;
  const countFmt = Number.parseInt(sample.count, 10)
    ? Number.parseInt(sample.count, 10).toLocaleString()
    : sample.count;
  const ordFmt = buildOrdinal(sample.count);
  const avatarUrl = 'logo-dark.png';

  return text
    .replace(/\{user\}/g, `@${sample.username}`)
    .replace(/\{user\.mention\}/g, `@${sample.username}`)
    .replace(/\{user\.username\}/g, sample.username)
    .replace(/\{user\.name\}/g, sample.displayName)
    .replace(/\{user\.avatar\}/g, avatarUrl)
    .replace(/\{user\.icon\}/g, avatarUrl)
    .replace(/\{usericon\}/g, avatarUrl)
    .replace(/\{username\}/g, sample.username)
    .replace(/\{server\}/g, sample.server)
    .replace(/\{count\}/g, countFmt)
    .replace(/\{ordinal\}/g, ordFmt)
    .replace(/\{id\}/g, sample.userId)
    .replace(/\{avatar\}/g, avatarUrl)
    .replace(/\{servericon\}/g, avatarUrl)
    .replace(/\{channel\}/g, `#${sample.channel}`)
    .replace(/\{created\}/g, '1678492800')
    .replace(/\{author\}/g, `@${sample.username}`)
    .replace(/\{author\.mention\}/g, `@${sample.username}`)
    .replace(/\{author\.username\}/g, sample.username)
    .replace(/\{author\.name\}/g, sample.displayName)
    .replace(/\{author\.avatar\}/g, avatarUrl)
    .replace(/\{author\.icon\}/g, avatarUrl)
    .replace(/\{authoricon\}/g, avatarUrl);
}

function resolveImgSrc(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (/^\{(user\.avatar|user\.icon|usericon|avatar|servericon|author\.avatar|author\.icon|authoricon)\}$/i.test(trimmed)) {
    return 'logo-dark.png';
  }
  const safe = sanitizeEmbedUrlOrVar(trimmed);
  if (!safe || safe.startsWith('{')) return null;
  return safe;
}

const TOKEN_RE =
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\|\|[^|\n]+\|\||\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|<t:\d+(?::[a-zA-Z])?>|@[a-zA-Z0-9_.-]+|#[a-zA-Z0-9_-]+)/g;

function renderInlineMarkdown(line, isLight) {
  const parts = line.split(TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className={isLight ? 'font-semibold text-zinc-950' : 'font-semibold text-white'}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('__') && part.endsWith('__')) {
      return (
        <span key={idx} className="underline underline-offset-2">
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('~~') && part.endsWith('~~')) {
      return (
        <span key={idx} className="line-through opacity-75">
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('||') && part.endsWith('||')) {
      return (
        <span
          key={idx}
          className={`rounded px-1 py-0.2 transition-colors ${
            isLight ? 'bg-zinc-300 text-zinc-300 hover:text-zinc-900' : 'bg-[#1e1f22] text-[#1e1f22] hover:text-zinc-100'
          }`}
        >
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className={`rounded px-1.5 py-0.5 font-mono-tech text-[11.5px] ${
            isLight ? 'bg-zinc-200/80 text-zinc-900' : 'bg-[#1e1f22] text-zinc-200'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^<t:\d+(?::[a-zA-Z])?>$/.test(part)) {
      return (
        <span
          key={idx}
          className={`rounded px-1.5 py-0.5 text-[12px] ${
            isLight ? 'bg-zinc-200/80 text-zinc-800' : 'bg-white/10 text-zinc-200'
          }`}
        >
          2 years ago
        </span>
      );
    }
    const linkMatch = part.match(/^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#00a8fc] hover:underline"
        >
          {linkMatch[1]}
        </a>
      );
    }
    if (part.startsWith('@') || part.startsWith('#')) {
      return (
        <span
          key={idx}
          className={`rounded px-1 py-0.2 font-medium ${
            isLight ? 'bg-[#5865f2]/15 text-[#4752c4]' : 'bg-[#5865f2]/30 text-[#c9cdfb]'
          }`}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function DiscordMarkdown({ text, isLight }) {
  if (!text) return null;
  const lines = text.split('\n');
  const blocks = [];
  let inCode = false;
  let codeLines = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      if (inCode) {
        blocks.push({ type: 'code', lines: codeLines, key: `c-${i}` });
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    blocks.push({ type: 'line', text: line, key: `l-${i}` });
  }
  if (inCode && codeLines.length) {
    blocks.push({ type: 'code', lines: codeLines, key: 'c-tail' });
  }

  return (
    <div className="space-y-1">
      {blocks.map((blk) => {
        if (blk.type === 'code') {
          return (
            <pre
              key={blk.key}
              className={`overflow-x-auto rounded-md border p-2.5 font-mono-tech text-[11.5px] leading-[1.45] ${
                isLight
                  ? 'border-zinc-300 bg-zinc-100 text-zinc-900'
                  : 'border-[#1e1f22] bg-[#1e1f22] text-zinc-200'
              }`}
            >
              {blk.lines.join('\n')}
            </pre>
          );
        }

        const line = blk.text;
        if (!line.trim()) return <div key={blk.key} className="h-2" />;
        if (line.startsWith('-# ')) {
          return (
            <div key={blk.key} className={`text-[11px] leading-[1.35] ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {renderInlineMarkdown(line.slice(3), isLight)}
            </div>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <div
              key={blk.key}
              className={`border-l-[3px] pl-2.5 ${
                isLight ? 'border-zinc-400 text-zinc-700' : 'border-[#4e5058] text-zinc-200'
              }`}
            >
              {renderInlineMarkdown(line.slice(2), isLight)}
            </div>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <div
              key={blk.key}
              className={`text-[15.5px] font-bold tracking-tight ${isLight ? 'text-zinc-950' : 'text-white'}`}
            >
              {renderInlineMarkdown(line.slice(3), isLight)}
            </div>
          );
        }
        if (line.startsWith('# ')) {
          return (
            <div
              key={blk.key}
              className={`text-[17px] font-bold tracking-tight ${isLight ? 'text-zinc-950' : 'text-white'}`}
            >
              {renderInlineMarkdown(line.slice(2), isLight)}
            </div>
          );
        }
        return (
          <div key={blk.key} className="break-words leading-[1.42]">
            {renderInlineMarkdown(line, isLight)}
          </div>
        );
      })}
    </div>
  );
}

function buildFieldRows(fields) {
  const rows = [];
  let current = [];
  for (const f of fields) {
    if (!f?.name?.trim() && !f?.value?.trim()) continue;
    if (!f.inline) {
      if (current.length) {
        rows.push(current);
        current = [];
      }
      rows.push([f]);
    } else {
      current.push(f);
      if (current.length === 3) {
        rows.push(current);
        current = [];
      }
    }
  }
  if (current.length) rows.push(current);
  return rows;
}

export default function DiscordPreview({
  state,
  sample,
  resolveVars,
  onToggleResolveVars,
}) {
  const [surface, setSurface] = useState('ash'); // 'ash' | 'onyx' | 'light'
  const [brokenUrls, setBrokenUrls] = useState({});

  const isLight = surface === 'light';
  const isCard = state.mode === 'card';
  const accent = normalizeHexColor(state.color, '#e11d48');
  const hasAccentStripe = accent !== 'none';

  const res = (v) => resolvePreviewVariables(v, sample, resolveVars);

  const mentionCheck = useMemo(() => detectUnsafeMentions(state), [state]);
  const v2ComponentCount = useMemo(() => countV2Components(state), [state]);

  const content = isCard ? '' : res(state.content);
  const authorName = isCard ? '' : res(state.authorName);
  const authorIcon = isCard ? null : resolveImgSrc(state.authorIcon);
  const title = isCard ? '' : res(state.title);
  const titleUrl = !isCard ? sanitizeEmbedUrlOrVar(state.url) : '';
  const description = isCard ? '' : res(state.description);
  const thumbSrc = isCard ? null : resolveImgSrc(state.thumbnail);
  const imageSrc = isCard ? null : resolveImgSrc(state.image);
  const footerText = isCard ? '' : res(state.footerText);
  const footerIcon = isCard ? null : resolveImgSrc(state.footerIcon);

  const fieldRows = useMemo(
    () => (isCard ? [] : buildFieldRows(state.fields || [])),
    [isCard, state.fields]
  );

  const hasVisibleEmbed = Boolean(
    authorName ||
      title ||
      description ||
      thumbSrc ||
      imageSrc ||
      footerText ||
      (!isCard && (fieldRows.length > 0 || state.timestamp))
  );

  const canvasBg =
    surface === 'light'
      ? 'bg-[#ffffff] text-zinc-900'
      : surface === 'onyx'
        ? 'bg-[#1a1b20] text-zinc-100'
        : 'bg-[#313338] text-[#dbdee1]';

  const cardSurface = isLight
    ? 'bg-[#f2f3f5] border-zinc-200/90 text-zinc-800'
    : surface === 'onyx'
      ? 'bg-[#22242c] border-white/[0.08] text-[#dbdee1]'
      : 'bg-[#2b2d31] border-[#1f2023] text-[#dbdee1]';

  const markBroken = (key, src) => setBrokenUrls((prev) => ({ ...prev, [key]: src }));
  const safeShowImg = (key, src) => Boolean(src && brokenUrls[key] !== src);
  const nowLabel = useMemo(
    () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    []
  );

  return (
    <div className="flex flex-col">
      {/* Stage Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#22232a] px-5 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 mr-1">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span className="text-[13px] font-medium text-white/90">
            #{sample.channel || 'welcome'}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
            {isCard ? `Components v2 · ${v2ComponentCount}/40` : 'Classic Embed'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleResolveVars}
            className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
              resolveVars
                ? 'bg-white/14 text-white'
                : 'bg-white/[0.04] text-zinc-400 hover:text-white'
            }`}
          >
            {resolveVars ? `Preview: ${sample.displayName}` : 'Raw {vars}'}
          </button>

          <div
            className="inline-flex items-center rounded-full bg-[#17181d] p-0.5"
            role="group"
            aria-label="Preview Discord theme"
          >
            {[
              { id: 'ash', label: 'Discord' },
              { id: 'onyx', label: 'Dark' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSurface(t.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  surface === t.id ? 'bg-white text-[#111111]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSurface(isLight ? 'ash' : 'light')}
              aria-label="Toggle light theme"
              className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                isLight ? 'bg-white text-[#111111]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isLight ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Security Guard Notice if mass/role pings exist */}
      {mentionCheck.hasMention && (
        <div className="flex items-center gap-2 border-b border-amber-500/20 bg-amber-500/10 px-5 py-2 text-[11.5px] text-amber-200">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>
            Contains <strong>{mentionCheck.tags.join(', ')}</strong> — Fade blocks mass/role pings unless executor holds Mention Everyone + Antinuke trust.
          </span>
        </div>
      )}

      {/* Discord Message Surface */}
      <div className={`px-5 py-6 sm:px-6 transition-colors duration-200 ${canvasBg}`}>
        <div className="flex items-start gap-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-[#111115] shadow-sm">
            <img src="logo-dark.png" alt="Fade" className="h-5 w-5 object-contain" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[14.5px] font-semibold leading-none ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                Fade
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-[4px] bg-[#5865f2] px-1.5 py-[2px] text-[9.5px] font-bold uppercase tracking-[0.04em] text-white">
                <span aria-hidden="true">✓</span> APP
              </span>
              <span className={`text-[11.5px] ${isLight ? 'text-zinc-500' : 'text-[#949ba4]'}`}>
                Today at {nowLabel}
              </span>
            </div>

            {/* COMPONENTS V2 CONTAINER PREVIEW */}
            {isCard ? (
              state.blocks?.length > 0 ? (
                <div
                  className={`mt-2 max-w-[540px] rounded-xl border p-4 shadow-sm space-y-3 ${cardSurface}`}
                  style={
                    hasAccentStripe
                      ? {
                          borderLeftWidth: '4px',
                          borderLeftStyle: 'solid',
                          borderLeftColor: accent,
                        }
                      : undefined
                  }
                >
                  {state.blocks.map((blk, bIdx) => {
                    if (!blk) return null;

                    if (blk.type === 'heading') {
                      const headingTxt = res(blk.text);
                      if (!headingTxt?.trim()) return null;
                      return (
                        <div key={blk.id || bIdx} className={`text-[15.5px] font-bold leading-snug ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                          {renderInlineMarkdown(headingTxt.replace(/^#{1,3}\s+/, ''), isLight)}
                        </div>
                      );
                    }

                    if (blk.type === 'text') {
                      const bodyTxt = res(blk.text);
                      if (!bodyTxt?.trim()) return null;
                      return (
                        <div key={blk.id || bIdx} className="text-[13.5px]">
                          <DiscordMarkdown text={bodyTxt} isLight={isLight} />
                        </div>
                      );
                    }

                    if (blk.type === 'separator') {
                      return (
                        <div key={blk.id || bIdx} className={blk.spacing === 'lg' ? 'py-2' : 'py-0.5'}>
                          {blk.divider !== false && (
                            <div className={`h-px w-full ${isLight ? 'bg-zinc-300/80' : 'bg-white/[0.10]'}`} />
                          )}
                        </div>
                      );
                    }

                    if (blk.type === 'section') {
                      const secTxt = res(blk.text);
                      const secThumb = blk.accessoryType === 'thumb' ? resolveImgSrc(blk.thumbUrl) : null;
                      const safeBtnUrl = blk.accessoryType === 'button' ? sanitizeEmbedUrlOrVar(blk.btnUrl) : '';
                      const isSafeHref = safeBtnUrl && !safeBtnUrl.startsWith('{');
                      return (
                        <div key={blk.id || bIdx} className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1 text-[13.5px]">
                            <DiscordMarkdown text={secTxt || '\u200b'} isLight={isLight} />
                          </div>
                          {blk.accessoryType === 'thumb' && safeShowImg(`sec-${blk.id}`, secThumb) && (
                            <img
                              src={secThumb}
                              alt=""
                              onError={() => markBroken(`sec-${blk.id}`, secThumb)}
                              className="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-black/20 object-cover"
                            />
                          )}
                          {blk.accessoryType === 'button' && blk.btnLabel?.trim() && (
                            <a
                              href={isSafeHref ? safeBtnUrl : '#'}
                              onClick={(ev) => {
                                if (!isSafeHref) ev.preventDefault();
                              }}
                              target={isSafeHref ? '_blank' : undefined}
                              rel="noopener noreferrer"
                              className={`shrink-0 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                                isLight
                                  ? 'bg-[#e3e5e8] text-zinc-900 hover:bg-[#d1d5db]'
                                  : 'bg-[#4e5058] text-white hover:bg-[#6d6f78]'
                              }`}
                            >
                              <span>{res(blk.btnLabel)}</span>
                              <ExternalLink className="h-3 w-3 opacity-80" />
                            </a>
                          )}
                        </div>
                      );
                    }

                    if (blk.type === 'gallery') {
                      const imgs = (blk.items || []).map((u, idx) => ({
                        key: `gal-${blk.id}-${idx}`,
                        src: resolveImgSrc(u),
                      })).filter((x) => safeShowImg(x.key, x.src));
                      if (!imgs.length) return null;
                      return (
                        <div
                          key={blk.id || bIdx}
                          className={`grid gap-1.5 ${
                            imgs.length === 1 ? 'grid-cols-1' : imgs.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
                          }`}
                        >
                          {imgs.map((im) => (
                            <img
                              key={im.key}
                              src={im.src}
                              alt="Media item"
                              onError={() => markBroken(im.key, im.src)}
                              className="max-h-56 w-full rounded-lg border border-black/15 object-cover"
                            />
                          ))}
                        </div>
                      );
                    }

                    if (blk.type === 'row') {
                      const rowBtns = (blk.buttons || []).filter((b) => b?.label?.trim());
                      if (!rowBtns.length) return null;
                      return (
                        <div key={blk.id || bIdx} className="flex flex-wrap gap-2 pt-0.5">
                          {rowBtns.map((b) => {
                            const safeUrl = sanitizeEmbedUrlOrVar(b.url);
                            const isSafeHref = safeUrl && !safeUrl.startsWith('{');
                            return (
                              <a
                                key={b.id}
                                href={isSafeHref ? safeUrl : '#'}
                                onClick={(ev) => {
                                  if (!isSafeHref) ev.preventDefault();
                                }}
                                target={isSafeHref ? '_blank' : undefined}
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                                  isLight
                                    ? 'bg-[#e3e5e8] text-zinc-900 hover:bg-[#d1d5db]'
                                    : 'bg-[#4e5058] text-white hover:bg-[#6d6f78]'
                                }`}
                              >
                                <span>{res(b.label) || 'Button'}</span>
                                <ExternalLink className="h-3 w-3 opacity-80" />
                              </a>
                            );
                          })}
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              ) : (
                <div
                  className={`mt-2 max-w-[520px] rounded-xl border border-dashed px-4 py-8 text-center text-[13px] ${
                    isLight ? 'border-zinc-300 text-zinc-500' : 'border-white/15 text-zinc-400'
                  }`}
                >
                  Add a Components v2 block on the left to watch your card build live.
                </div>
              )
            ) : (
              /* CLASSIC DISCORD EMBED PREVIEW */
              <>
                {content && (
                  <div className="mt-1.5 text-[14px]">
                    <DiscordMarkdown text={content} isLight={isLight} />
                  </div>
                )}

                {hasVisibleEmbed ? (
                  <div
                    className={`mt-2 max-w-[520px] rounded-[6px] border p-4 shadow-sm ${cardSurface}`}
                    style={
                      hasAccentStripe
                        ? {
                            borderLeftWidth: '4px',
                            borderLeftStyle: 'solid',
                            borderLeftColor: accent,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-2">
                        {authorName && (
                          <div className="flex items-center gap-2">
                            {safeShowImg('author', authorIcon) && (
                              <img
                                src={authorIcon}
                                alt=""
                                onError={() => markBroken('author', authorIcon)}
                                className="h-6 w-6 rounded-full object-cover"
                              />
                            )}
                            <span className={`truncate text-[13px] font-semibold ${isLight ? 'text-zinc-950' : 'text-white'}`}>
                              {authorName}
                            </span>
                          </div>
                        )}

                        {title && (
                          <div>
                            {titleUrl ? (
                              <a
                                href={titleUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[15.5px] font-bold leading-snug text-[#00a8fc] hover:underline"
                              >
                                {title}
                              </a>
                            ) : (
                              <div
                                className={`text-[15.5px] font-bold leading-snug ${
                                  isLight ? 'text-zinc-950' : 'text-white'
                                }`}
                              >
                                {title}
                              </div>
                            )}
                          </div>
                        )}

                        {description && (
                          <div className="text-[13.5px]">
                            <DiscordMarkdown text={description} isLight={isLight} />
                          </div>
                        )}

                        {fieldRows.length > 0 && (
                          <div className="space-y-2.5 pt-1">
                            {fieldRows.map((row, ri) => (
                              <div
                                key={ri}
                                className="grid gap-3"
                                style={{
                                  gridTemplateColumns:
                                    row.length === 1
                                      ? 'minmax(0, 1fr)'
                                      : `repeat(${row.length}, minmax(0, 1fr))`,
                                }}
                              >
                                {row.map((f) => (
                                  <div key={f.id} className="min-w-0">
                                    <div
                                      className={`mb-0.5 truncate text-[13px] font-semibold ${
                                        isLight ? 'text-zinc-950' : 'text-white'
                                      }`}
                                    >
                                      {res(f.name)}
                                    </div>
                                    <div className="text-[13px]">
                                      <DiscordMarkdown text={res(f.value)} isLight={isLight} />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        )}

                        {safeShowImg('image', imageSrc) && (
                          <div className="pt-1.5">
                            <img
                              src={imageSrc}
                              alt="Embed visual"
                              onError={() => markBroken('image', imageSrc)}
                              className="max-h-[260px] w-full rounded-lg border border-black/15 object-cover"
                            />
                          </div>
                        )}

                        {(footerText || state.timestamp) && (
                          <div
                            className={`flex items-center gap-2 pt-1.5 text-[11.5px] ${
                              isLight ? 'text-zinc-500' : 'text-[#949ba4]'
                            }`}
                          >
                            {safeShowImg('footer', footerIcon) && (
                              <img
                                src={footerIcon}
                                alt=""
                                onError={() => markBroken('footer', footerIcon)}
                                className="h-5 w-5 rounded-full object-cover"
                              />
                            )}
                            {footerText && <span>{footerText}</span>}
                            {footerText && state.timestamp && <span>•</span>}
                            {state.timestamp && <span>Today at {nowLabel}</span>}
                          </div>
                        )}
                      </div>

                      {safeShowImg('thumb', thumbSrc) && (
                        <img
                          src={thumbSrc}
                          alt=""
                          onError={() => markBroken('thumb', thumbSrc)}
                          className="h-[72px] w-[72px] shrink-0 rounded-xl border border-white/10 bg-black/20 object-cover p-1"
                        />
                      )}
                    </div>
                  </div>
                ) : !content ? (
                  <div
                    className={`mt-2 max-w-[520px] rounded-xl border border-dashed px-4 py-8 text-center text-[13px] ${
                      isLight ? 'border-zinc-300 text-zinc-500' : 'border-white/15 text-zinc-400'
                    }`}
                  >
                    Start typing on the left to watch your message come alive here.
                  </div>
                ) : null}

                {state.buttons?.length > 0 && (
                  <div className="mt-2.5 flex max-w-[520px] flex-wrap gap-2">
                    {state.buttons.map((b) => {
                      const safeUrl = sanitizeEmbedUrlOrVar(b.url);
                      const isSafeHref = safeUrl && !safeUrl.startsWith('{');
                      return (
                        <a
                          key={b.id}
                          href={isSafeHref ? safeUrl : '#'}
                          onClick={(ev) => {
                            if (!isSafeHref) ev.preventDefault();
                          }}
                          target={isSafeHref ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                            isLight
                              ? 'bg-[#e3e5e8] text-zinc-900 hover:bg-[#d1d5db]'
                              : 'bg-[#4e5058] text-white hover:bg-[#6d6f78]'
                          }`}
                        >
                          <span>{res(b.label) || 'Button'}</span>
                          <ExternalLink className="h-3 w-3 opacity-80" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
