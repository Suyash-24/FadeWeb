import { useEffect, useState } from 'react';

const GITHUB_RAW_API =
  'https://api.github.com/repos/Suyash-24/FadeWeb/contents/stats.json?ref=main';

export const DEFAULT_STATS = {
  servers: 105,
  members: 27245,
  commands: 803,
  commandsBase: 187,
  subcommands: 616,
  modules: 24,
  latencyMs: null,
  uptimeSec: 0,
  featuredServers: [],
  liveUrl: null,
  updatedAt: '2026-11-29T20:29:47.989Z',
};

function sanitizeHttpsLiveUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('169.254.') ||
      host.startsWith('192.168.') ||
      host === '[::1]'
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function clampNonNegativeInt(value, fallback) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return fallback;
  return Math.round(value);
}

function normalizePayload(raw, prev) {
  if (!raw || typeof raw !== 'object') return prev;
  const list =
    raw.featured_servers || raw.top_servers || raw.guilds || raw.real_servers;

  const safeLiveUrl = sanitizeHttpsLiveUrl(raw.live_url);

  return {
    servers: clampNonNegativeInt(raw.servers, prev.servers),
    members: clampNonNegativeInt(raw.members, prev.members),
    commands: clampNonNegativeInt(raw.commands, prev.commands),
    commandsBase: clampNonNegativeInt(raw.commands_base, prev.commandsBase),
    subcommands: clampNonNegativeInt(raw.subcommands, prev.subcommands),
    modules: clampNonNegativeInt(raw.modules, prev.modules),
    latencyMs:
      typeof raw.latency_ms === 'number' && Number.isFinite(raw.latency_ms) && raw.latency_ms >= 0 && raw.latency_ms < 60_000
        ? Math.round(raw.latency_ms)
        : prev.latencyMs,
    uptimeSec: clampNonNegativeInt(raw.uptime_sec, prev.uptimeSec),
    featuredServers: Array.isArray(list) ? list.slice(0, 16) : prev.featuredServers,
    liveUrl: safeLiveUrl ?? prev.liveUrl,
    updatedAt: typeof raw.updated_at === 'string' ? raw.updated_at : prev.updatedAt,
  };
}

function isNewerOrFresh(incoming, current) {
  if (!incoming) return false;
  if (!current?.updatedAt) return true;
  if (!incoming.updated_at) return false;
  return Date.parse(incoming.updated_at) >= Date.parse(current.updatedAt);
}

/**
 * Hydrates Fade telemetry in real time:
 * 1) Reads same-origin /stats.json immediately on mount.
 * 2) Reads fresh GitHub stats.json via public API (instant post-bot-commit, bypasses Pages rebuild wait).
 * 3) If live_url (bot Heroku endpoint) is published, polls it every pollMs for sub-second latency & server updates.
 */
export function useLiveStats({ pollMs = 20000 } = {}) {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    let cancelled = false;
    let currentRef = DEFAULT_STATS;
    let activeLiveUrl = null;

    const apply = (raw) => {
      if (cancelled || !raw) return;
      if (!isNewerOrFresh(raw, currentRef)) return;
      const next = normalizePayload(raw, currentRef);
      currentRef = next;
      if (next.liveUrl) activeLiveUrl = next.liveUrl;
      setStats(next);
    };

    const fetchJson = async (url, extraHeaders = {}) => {
      try {
        const res = await fetch(url, {
          cache: 'no-store',
          headers: extraHeaders,
          signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout
            ? AbortSignal.timeout(6000)
            : undefined,
        });
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    };

    const bootstrap = async () => {
      const local = await fetchJson(`stats.json?_=${Date.now()}`);
      apply(local);

      if (activeLiveUrl) {
        const direct = await fetchJson(`${activeLiveUrl}?_=${Date.now()}`);
        if (direct && typeof direct.servers === 'number') {
          apply(direct);
          return;
        }
      }

      const gh = await fetchJson(`${GITHUB_RAW_API}&_=${Date.now()}`, {
        Accept: 'application/vnd.github.v3.raw',
      });
      apply(gh);

      if (activeLiveUrl) {
        const direct = await fetchJson(`${activeLiveUrl}?_=${Date.now()}`);
        if (direct && typeof direct.servers === 'number') apply(direct);
      }
    };

    bootstrap();

    const timer = setInterval(async () => {
      if (cancelled) return;
      if (activeLiveUrl) {
        const direct = await fetchJson(`${activeLiveUrl}?_=${Date.now()}`);
        if (direct && typeof direct.servers === 'number') {
          apply(direct);
          return;
        }
      }
      const gh = await fetchJson(`${GITHUB_RAW_API}&_=${Date.now()}`, {
        Accept: 'application/vnd.github.v3.raw',
      });
      if (gh) apply(gh);
    }, pollMs);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [pollMs]);

  return stats;
}

