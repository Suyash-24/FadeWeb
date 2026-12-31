import React from 'react';
import { normalizeHexColor } from './scriptCodec';

function miniText(raw) {
  return String(raw || '')
    .replace(/\{user(\.name|\.username)?\}/gi, '@billy')
    .replace(/\{server\}/gi, 'Fade HQ')
    .replace(/\{ordinal\}/gi, '1,402nd')
    .replace(/\{count\}/gi, '1,402')
    .replace(/\{id\}/gi, '115794102')
    .replace(/\{author(\.name)?\}/gi, 'Suyash')
    .replace(/\{channel\}/gi, '#welcome')
    .replace(/<t:\{created\}:R>/gi, '2y ago')
    .replace(/[*_`>#~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function TemplateMiniPreview({ template }) {
  const st = template.state || {};
  const isCard = st.mode === 'card';
  const rawHex = normalizeHexColor(st.color, '#e11d48');
  const hasStripe = rawHex !== 'none';
  const accent = hasStripe ? rawHex : '#3f3f46';

  if (isCard) {
    const blocks = (st.blocks || []).slice(0, 5);
    return (
      <div className="relative h-[128px] min-h-[128px] w-full shrink-0 overflow-hidden rounded-t-[15px] bg-[#1b1c22] p-3 text-left">
        <div
          className="rounded-lg border border-white/[0.08] bg-[#252730] p-2.5 shadow-sm space-y-1.5"
          style={
            hasStripe
              ? { borderLeftWidth: '3px', borderLeftStyle: 'solid', borderLeftColor: accent }
              : undefined
          }
        >
          {blocks.map((blk, i) => {
            if (!blk) return null;
            if (blk.type === 'heading') {
              return (
                <div key={i} className="truncate text-[11px] font-bold leading-tight text-white">
                  {miniText(blk.text)}
                </div>
              );
            }
            if (blk.type === 'separator') {
              return blk.divider !== false ? (
                <div key={i} className="h-px w-full bg-white/10" />
              ) : (
                <div key={i} className="h-1" />
              );
            }
            if (blk.type === 'section') {
              return (
                <div key={i} className="flex items-start justify-between gap-2">
                  <div className="line-clamp-2 flex-1 text-[9.5px] leading-[1.35] text-zinc-300">
                    {miniText(blk.text)}
                  </div>
                  {blk.accessoryType === 'thumb' && (
                    <span className="h-6 w-6 shrink-0 rounded-md border border-white/15 bg-white/10" />
                  )}
                  {blk.accessoryType === 'button' && (
                    <span className="shrink-0 rounded bg-[#4e5058] px-1.5 py-0.5 text-[8.5px] font-medium text-white">
                      {miniText(blk.btnLabel) || 'Open'}
                    </span>
                  )}
                </div>
              );
            }
            if (blk.type === 'gallery') {
              const count = Math.min(3, Math.max(1, (blk.items || []).length));
              const colsCls = count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : 'grid-cols-3';
              return (
                <div key={i} className={`grid gap-1 ${colsCls}`}>
                  {Array.from({ length: count }).map((_, gIdx) => (
                    <div key={gIdx} className="h-7 rounded border border-white/10 bg-white/[0.06]" />
                  ))}
                </div>
              );
            }
            if (blk.type === 'row') {
              return (
                <div key={i} className="flex flex-wrap gap-1 pt-0.5">
                  {(blk.buttons || []).slice(0, 3).map((b, bIdx) => (
                    <span
                      key={bIdx}
                      className="rounded bg-[#4e5058] px-1.5 py-0.5 text-[8.5px] font-medium text-white"
                    >
                      {miniText(b.label)}
                    </span>
                  ))}
                </div>
              );
            }
            return (
              <div key={i} className="line-clamp-2 text-[9.5px] leading-[1.35] text-zinc-300">
                {miniText(blk.text)}
              </div>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#1b1c22] to-transparent" />
      </div>
    );
  }

  // Classic Embed Mini Preview
  return (
    <div className="relative h-[128px] min-h-[128px] w-full shrink-0 overflow-hidden rounded-t-[15px] bg-[#1b1c22] p-3 text-left">
      {st.content && (
        <div className="mb-1 truncate text-[9px] text-zinc-300">{miniText(st.content)}</div>
      )}
      <div
        className="rounded-[5px] border border-white/[0.08] bg-[#252730] p-2.5 shadow-sm"
        style={{ borderLeftWidth: '3px', borderLeftStyle: 'solid', borderLeftColor: accent }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            {st.authorName && (
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="truncate text-[8.5px] font-semibold text-zinc-200">
                  {miniText(st.authorName)}
                </span>
              </div>
            )}
            {st.title && (
              <div className="truncate text-[11px] font-bold leading-tight text-white">
                {miniText(st.title)}
              </div>
            )}
            {st.description && (
              <div className="line-clamp-2 text-[9.5px] leading-[1.35] text-zinc-300">
                {miniText(st.description)}
              </div>
            )}
            {Array.isArray(st.fields) && st.fields.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                {st.fields.slice(0, 2).map((f, fIdx) => (
                  <div key={fIdx} className="min-w-0">
                    <div className="truncate text-[8.5px] font-semibold text-white">
                      {miniText(f.name)}
                    </div>
                    <div className="truncate text-[8px] text-zinc-400">{miniText(f.value)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {st.thumbnail && (
            <span className="h-7 w-7 shrink-0 rounded-md border border-white/15 bg-white/10" />
          )}
        </div>
        {st.image && (
          <div className="mt-1.5 h-6 w-full rounded border border-white/10 bg-white/[0.06]" />
        )}
      </div>
      {Array.isArray(st.buttons) && st.buttons.length > 0 && (
        <div className="mt-1 flex gap-1">
          {st.buttons.slice(0, 3).map((b, bIdx) => (
            <span
              key={bIdx}
              className="rounded bg-[#4e5058] px-1.5 py-0.5 text-[8.5px] font-medium text-white"
            >
              {miniText(b.label)}
            </span>
          ))}
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#1b1c22] to-transparent" />
    </div>
  );
}
