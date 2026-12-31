import React, { useMemo, useState } from 'react';
import { Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { SCRIPT_PRESETS } from './data';

const SAMPLE_CTX = {
  '{user}': '@luck',
  '{user.mention}': '@luck',
  '{user.username}': 'luck',
  '{user.name}': 'Luck',
  '{username}': 'luck',
  '{server}': 'Fade Headquarters',
  '{count}': '1,402',
  '{ordinal}': '1,402nd',
  '{id}': '1209481029384',
  '{created}': '2 years ago',
  '{user.avatar}': 'logo-dark.png',
  '{user.icon}': 'logo-dark.png',
  '{usericon}': 'logo-dark.png',
  '{avatar}': 'logo-dark.png',
  '{servericon}': 'logo-dark.png',
  '{author}': '@luck',
  '{author.mention}': '@luck',
  '{author.username}': 'luck',
  '{author.name}': 'Luck',
  '{author.avatar}': 'logo-dark.png',
  '{author.icon}': 'logo-dark.png',
  '{authoricon}': 'logo-dark.png',
};

function resolveDemoVars(str) {
  let out = str;
  for (const [k, v] of Object.entries(SAMPLE_CTX)) {
    out = out.split(k).join(v);
  }
  return out;
}

function parseScriptDemo(raw, forcedMode = 'auto') {
  const tokens = raw
    .split('$v')
    .map((p) => p.trim())
    .filter(Boolean);

  let mode = forcedMode === 'auto' ? 'embed' : forcedMode;
  const data = {
    content: '',
    color: '#e11d48',
    author: '',
    authorIcon: '',
    title: '',
    header: '',
    description: '',
    body: '',
    thumbnail: '',
    image: '',
    footer: '',
    footerIcon: '',
    timestamp: false,
    fields: [],
    buttons: [],
  };

  for (const part of tokens) {
    const lowerPart = part.toLowerCase();
    if (lowerPart === '{card}') {
      mode = 'card';
      continue;
    }
    if (lowerPart === '{embed}') {
      mode = 'embed';
      continue;
    }

    const m = part.match(/^\{(\w+):([\s\S]*)\}$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    let val = m[2];
    if (val.startsWith(' ')) val = val.slice(1);
    val = resolveDemoVars(val.replace(/\\n/g, '\n').trimEnd());

    if (key === 'header' || key === 'body') {
      if (forcedMode === 'auto') mode = 'card';
    }

    switch (key) {
      case 'content':
        data.content = val;
        break;
      case 'color':
        if (/^#?[0-9a-f]{3,6}$/i.test(val)) {
          data.color = val.startsWith('#') ? val : `#${val}`;
        }
        break;
      case 'author': {
        const [n, i] = val.split('&&').map((s) => s.trim());
        if (n) data.author = n;
        if (i) data.authorIcon = i;
        break;
      }
      case 'author_name':
        data.author = val;
        break;
      case 'author_icon':
        data.authorIcon = val;
        break;
      case 'title':
        data.title = val;
        break;
      case 'header':
        data.header = val;
        break;
      case 'description':
        data.description = val;
        break;
      case 'body':
        data.body = val;
        break;
      case 'thumbnail':
        data.thumbnail = val;
        break;
      case 'image':
        data.image = val;
        break;
      case 'footer': {
        const [t, i] = val.split('&&').map((s) => s.trim());
        if (t) data.footer = t;
        if (i) data.footerIcon = i;
        break;
      }
      case 'footer_icon':
        data.footerIcon = val;
        break;
      case 'timestamp':
        data.timestamp = true;
        break;
      case 'field': {
        const [n, v, inl] = val.split('&&').map((s) => s.trim());
        if (n && v) data.fields.push({ name: n, value: v, inline: inl === 'true' || inl === 'inline' });
        break;
      }
      case 'button': {
        const [label, url] = val.split('&&').map((s) => s.trim());
        if (label && url && data.buttons.length < 3) {
          data.buttons.push({ label, url });
        }
        break;
      }
      default:
        break;
    }
  }

  return { mode, data };
}

function FormatDiscordText({ text }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, li) => {
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|@\w+)/g);
        return (
          <div key={li} className="min-h-[1.2em] break-words">
            {parts.map((part, pi) => {
              if (!part) return null;
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={pi} className="font-semibold text-white">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('`') && part.endsWith('`')) {
                return (
                  <code
                    key={pi}
                    className="rounded bg-[#1e1f26] px-1 py-0.5 font-mono-tech text-[11px] text-zinc-200"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              if (part.startsWith('@')) {
                return (
                  <span
                    key={pi}
                    className="rounded bg-[#5865f2]/25 px-1 py-0.2 font-medium text-[#c9cdfb]"
                  >
                    {part}
                  </span>
                );
              }
              return <React.Fragment key={pi}>{part}</React.Fragment>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function ScriptPlayground({ onCopy, defaultPresetId = 'welcome-embed' }) {
  const initialPreset =
    SCRIPT_PRESETS.find((p) => p.id === defaultPresetId) || SCRIPT_PRESETS[0];

  const [activePreset, setActivePreset] = useState(initialPreset.id);
  const [script, setScript] = useState(initialPreset.script);

  const parsed = useMemo(() => parseScriptDemo(script), [script]);
  const { mode, data } = parsed;

  const headline = mode === 'card' ? data.header || data.title : data.title;
  const copyTextBody = mode === 'card' ? data.body || data.description : data.description || data.body;

  const insertSnippet = (snippet) => {
    setScript((prev) => (prev.trim() ? `${prev.trim()}$v${snippet}` : snippet));
  };

  const fullCeCommand = `f!ce {${mode}}$v${script.replace(/^\{(embed|card)\}\$v/i, '')}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b0b10] text-white">
      {/* Presets Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e0e15] px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {SCRIPT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setActivePreset(preset.id);
                setScript(preset.script);
              }}
              className={`rounded-full px-2.5 py-1 font-mono-tech text-[10.5px] transition-colors cursor-pointer ${
                activePreset === preset.id
                  ? 'bg-white text-zinc-950 font-semibold'
                  : 'border border-white/12 bg-white/[0.03] text-zinc-400 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            const found = SCRIPT_PRESETS.find((p) => p.id === activePreset) || initialPreset;
            setScript(found.script);
          }}
          title="Reset preset"
          className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] text-zinc-400 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Top: Authentic Discord Preview */}
      <div className="border-b border-white/[0.08] bg-[#101116] p-4">
        <div className="mb-2.5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.12em] text-zinc-500">
          <span>Live Discord Render ({mode})</span>
          <span className="text-[#fda4af]">Preview</span>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-[#16171d] p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <div className="grid h-6 w-6 place-items-center rounded-full bg-[#1a0a0f] border border-white/15">
              <img src="logo-dark.png" alt="" className="h-3 w-3 object-contain" />
            </div>
            <span className="text-[13px] font-semibold text-white">Fade</span>
            <span className="rounded bg-[#5865f2] px-1 py-0.2 font-mono-tech text-[9px] font-bold uppercase text-white">
              APP
            </span>
          </div>

          {data.content && mode === 'embed' && (
            <div className="mb-2 text-[13px] text-zinc-200">
              <FormatDiscordText text={data.content} />
            </div>
          )}

          <div
            className={`relative overflow-hidden border border-white/[0.08] bg-[#1e1f26] p-3 ${
              mode === 'card' ? 'rounded-xl' : 'rounded-lg'
            }`}
            style={{ borderLeft: `4px solid ${data.color || '#e11d48'}` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                {data.author && mode === 'embed' && (
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white">
                    {data.authorIcon && (
                      <img
                        src={data.authorIcon}
                        alt=""
                        className="h-4 w-4 rounded-full object-cover"
                      />
                    )}
                    <span className="truncate">{data.author}</span>
                  </div>
                )}

                {headline && (
                  <div
                    className={
                      mode === 'card'
                        ? 'text-[15px] font-bold tracking-tight text-white border-b border-white/[0.08] pb-1.5'
                        : 'text-[13.5px] font-bold text-white'
                    }
                  >
                    {headline}
                  </div>
                )}

                {copyTextBody ? (
                  <div className="text-[12.5px] leading-[1.5] text-zinc-300">
                    <FormatDiscordText text={copyTextBody} />
                  </div>
                ) : !headline ? (
                  <div className="text-[12px] italic text-zinc-500">
                    Add {'{description: ...}'} or {'{body: ...}'}.
                  </div>
                ) : null}

                {data.fields.length > 0 && mode === 'embed' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {data.fields.map((f, fi) => (
                      <div key={fi} className={f.inline ? '' : 'col-span-2'}>
                        <div className="text-[11.5px] font-semibold text-white">{f.name}</div>
                        <div className="text-[11.5px] text-zinc-300">{f.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {(data.footer || (data.timestamp && mode === 'embed')) && (
                  <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-1.5 text-[10.5px] text-zinc-400">
                    {data.footer && <span>{data.footer}</span>}
                    {data.footer && data.timestamp && mode === 'embed' && <span>•</span>}
                    {data.timestamp && mode === 'embed' && <span>Today</span>}
                  </div>
                )}
              </div>

              {data.thumbnail && (
                <img
                  src={data.thumbnail}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg border border-white/10 bg-[#0d0d13] object-cover p-1"
                />
              )}
            </div>
          </div>

          {data.buttons.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.buttons.map((b, bi) => (
                <a
                  key={bi}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded bg-[#2b2d37] px-2.5 py-1 text-[11px] font-medium text-white"
                >
                  <span>{b.label}</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-65" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Compact Live Script Markup Editor */}
      <div className="p-4">
        <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.12em] text-zinc-500">
          <span>Editable $v Script</span>
          <span>Live compiled</span>
        </div>

        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={4}
          spellCheck={false}
          aria-label="Fade script markup editor"
          className="w-full resize-y rounded-xl border border-white/[0.1] bg-[#060609] p-3 font-mono-tech text-[11.5px] leading-[1.55] text-zinc-200 outline-none focus:border-[#fb7185]/60"
        />

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {[
            { label: '+ field', code: '{field: Status && Verified && true}' },
            { label: '+ button', code: '{button: Invite && https://discord.gg/SmdUGNXjYv}' },
            { label: '+ timestamp', code: '{timestamp:}' },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => insertSnippet(chip.code)}
              className="rounded border border-white/[0.1] bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10.5px] text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3">
          <button
            type="button"
            onClick={() => onCopy?.(script)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono-tech text-[11px] text-white hover:bg-white/[0.1] cursor-pointer"
          >
            <Copy className="h-3 w-3" />
            <span>Copy Script</span>
          </button>
          <button
            type="button"
            onClick={() => onCopy?.(fullCeCommand)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-zinc-950 hover:scale-[1.02] transition-transform cursor-pointer"
          >
            <Copy className="h-3 w-3" />
            <span>Copy f!ce</span>
          </button>
          <a
            href="builder"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#e11d48]/40 bg-[#e11d48]/15 px-3 py-1.5 font-mono-tech text-[11px] text-[#fecdd3] hover:bg-[#e11d48]/25 hover:text-white transition-colors"
          >
            <span>Open Full /builder Studio</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
