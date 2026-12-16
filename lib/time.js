'use client';
// Times are stored in UTC. The first render uses the site's default time zone, then switches
// to the visitor's own time zone once the page is running in their browser.
import { useEffect, useState } from 'react';

export const DEFAULT_TZ = process.env.NEXT_PUBLIC_DEFAULT_TZ || 'Africa/Nairobi';

export function useTimeZone() {
  const [tz, setTz] = useState(DEFAULT_TZ);
  useEffect(() => {
    try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TZ); } catch {}
  }, []);
  return tz;
}

export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

const fmt = (iso, tz, opts) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...opts }).format(new Date(iso));
export const timeOf = (iso, tz) => fmt(iso, tz, { hour: '2-digit', minute: '2-digit', hour12: false });
export const dayKey = (iso, tz) => fmt(iso, tz, { year: 'numeric', month: '2-digit', day: '2-digit' }); // dd/mm/yyyy
export const longDate = (iso, tz) => fmt(iso, tz, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function dayLabel(iso, tz, now = Date.now()) {
  const k = dayKey(iso, tz);
  if (k === dayKey(new Date(now).toISOString(), tz)) return 'Today';
  if (k === dayKey(new Date(now + 864e5).toISOString(), tz)) return 'Tomorrow';
  if (k === dayKey(new Date(now - 864e5).toISOString(), tz)) return 'Yesterday';
  return fmt(iso, tz, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function tzName(tz) {
  try {
    const part = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName');
    return part ? part.value : tz;
  } catch { return tz; }
}

// Keep events fresh on the client while something is live
export function useLiveEvents(initial, { url = '/api/events', everyMs = 60000 } = {}) {
  const [events, setEvents] = useState(initial);
  const hasLive = events.some((e) => e.state === 'live');
  useEffect(() => {
    if (!hasLive) return;
    const t = setInterval(async () => {
      try {
        const r = await fetch(url, { cache: 'no-store' });
        if (r.ok) { const j = await r.json(); if (Array.isArray(j.events)) setEvents(j.events); }
      } catch {}
    }, everyMs);
    return () => clearInterval(t);
  }, [hasLive, url, everyMs]);
  return events;
}
