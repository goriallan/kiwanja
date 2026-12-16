'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { SPORTS, sportById } from '@/lib/leagues';
import { timeOf, dayLabel } from '@/lib/time';

/* ---------- Icons (inline, stroke) ---------- */
export const PlayIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
);
export const CalendarIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

/* ---------- Header ---------- */
const NAV = [
  { href: '/', label: 'Home' },
  { href: '/schedule', label: 'Schedule & scores' },
  { href: '/highlights', label: 'Highlights' },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="Kiwanja home">
          <span className="brand-mark"><PlayIcon size={18} color="#0B0D10" /></span>
          <span className="brand-name">KIWANJA</span>
        </Link>
        <nav aria-label="Main" className="main-nav">
          {NAV.map((n) => {
            const active = n.href === '/' ? path === '/' : path.startsWith(n.href);
            return <Link key={n.href} href={n.href} className={`navlink${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>{n.label}</Link>;
          })}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span>© {new Date().getFullYear()} Kiwanja. Scores and fixtures from <a href="https://www.thesportsdb.com" target="_blank" rel="noopener noreferrer">TheSportsDB</a>. Highlights are official videos played from YouTube.</span>
        <span>Kiwanja does not stream matches. Check your local licensed broadcaster for live coverage.</span>
      </div>
    </footer>
  );
}

/* ---------- Team badge (falls back to initials) ---------- */
export function Badge({ src, name, size = 28 }) {
  const [broken, setBroken] = useState(false);
  const initials = (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  if (!src || broken) {
    return <span className="badge-fallback" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{initials}</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} loading="lazy" onError={() => setBroken(true)} style={{ width: size, height: size, objectFit: 'contain' }} />;
}

export function LiveTag({ small }) {
  return <span className={`live-tag${small ? ' small' : ''}`}><span className="dot" />LIVE</span>;
}

/* ---------- Sport filter ---------- */
export function SportPills({ value, onChange, counts = {} }) {
  const items = [{ id: 'all', label: 'All sports' }, ...SPORTS];
  return (
    <div className="pills" role="group" aria-label="Filter by sport">
      {items.map((s) => (
        <button key={s.id} type="button" className={`pill${value === s.id ? ' on' : ''}`} aria-pressed={value === s.id} onClick={() => onChange(s.id)}>
          {s.label}{counts[s.id] ? <span className="pill-count">{counts[s.id]} live</span> : null}
        </button>
      ))}
    </div>
  );
}

/* ---------- Pitch art (decorative) ---------- */
export function Pitch({ opacity = 0.28 }) {
  return (
    <svg className="pitch" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeOpacity={opacity} strokeWidth="1.6">
        <rect x="12" y="12" width="296" height="156" /><line x1="160" y1="12" x2="160" y2="168" /><circle cx="160" cy="90" r="26" />
        <rect x="12" y="52" width="38" height="76" /><rect x="270" y="52" width="38" height="76" />
      </g>
    </svg>
  );
}

/* ---------- Score / time cell ---------- */
export function StatusText({ e, tz, now }) {
  if (e.state === 'live') return <span className="st-live"><span className="dot" />{e.statusText}</span>;
  if (e.state === 'up') return <span className="st-up">{timeOf(e.start, tz)}<small>{dayLabel(e.start, tz, now)}</small></span>;
  return <span className="st-done">{e.statusText}</span>;
}

/* ---------- Match card (rails) ---------- */
export function MatchCard({ e, tz, now }) {
  const sport = sportById(e.sport);
  return (
    <Link href={`/match/${e.id}`} className="card match-card" aria-label={`${e.home} v ${e.away}`}>
      <div className="card-art" style={{ background: sport.color }}>
        {e.thumb ? <img src={e.thumb} alt="" loading="lazy" className="card-img" /> : <Pitch />}
        <div className="card-art-top">
          {e.state === 'live' ? <LiveTag small /> : <span className="chip">{e.state === 'up' ? `${dayLabel(e.start, tz, now)} · ${timeOf(e.start, tz)}` : e.statusText}</span>}
          {e.video ? <span className="chip"><PlayIcon size={11} /> Highlights</span> : null}
        </div>
        <span className="chip chip-bottom">{sport.label}</span>
      </div>
      <div className="card-body">
        <span className="muted small">{e.league}</span>
        <div className="team-line"><Badge src={e.homeBadge} name={e.home} size={22} /><span className="team">{e.home}</span><span className="score">{e.hs ?? ''}</span></div>
        <div className="team-line"><Badge src={e.awayBadge} name={e.away} size={22} /><span className="team">{e.away}</span><span className="score">{e.as ?? ''}</span></div>
        {e.state === 'live' ? <span className="accent small strong">{e.statusText}</span> : null}
      </div>
    </Link>
  );
}

/* ---------- Add to calendar (.ics download) ---------- */
export function AddToCalendar({ e, className = 'btn ghost' }) {
  const download = () => {
    const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const hours = sportById(e.sport).hours;
    const end = new Date(new Date(e.start).getTime() + hours * 3600e3);
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const esc = (s) => String(s || '').replace(/([,;\\])/g, '\\$1');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kiwanja//EN', 'BEGIN:VEVENT',
      `UID:${e.id}@kiwanja`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`${e.home} v ${e.away}`)}`, `DESCRIPTION:${esc(`${e.league}. Scores and highlights: ${site}/match/${e.id}`)}`,
      e.venue ? `LOCATION:${esc(e.venue)}` : null,
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Kick-off in 15 minutes', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].filter(Boolean).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${e.home}-v-${e.away}.ics`.replace(/[^\w.-]+/g, '-');
    document.body.appendChild(a); a.click(); a.remove();
  };
  return <button type="button" className={className} onClick={download}><CalendarIcon /> Add to calendar</button>;
}

/* ---------- YouTube player (loads only when clicked) ---------- */
export function YouTubePlayer({ id, title, embed = true }) {
  const [on, setOn] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${id}`;
  const fallback = (
    <p className="small muted" style={{ margin: '8px 2px 0' }}>
      Video not playing? Some leagues limit where their videos can be shown. <a href={watchUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
    </p>
  );
  const facadeInner = (
    <>
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" />
      <span className="big-play"><PlayIcon size={34} color="#C6F432" /></span>
      <span className="chip chip-bottom">{embed ? 'Official highlights · YouTube' : 'Official highlights · opens on YouTube ↗'}</span>
    </>
  );
  if (!embed) {
    return (
      <div>
        <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="player player-facade" aria-label={`Watch highlights on YouTube: ${title}`}>{facadeInner}</a>
        <p className="small muted" style={{ margin: '8px 2px 0' }}>This league only allows its highlights to be played on YouTube.</p>
      </div>
    );
  }
  return (
    <div>
      {on ? (
        <div className="player">
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      ) : (
        <button type="button" className="player player-facade" onClick={() => setOn(true)} aria-label={`Play highlights: ${title}`}>{facadeInner}</button>
      )}
      {fallback}
    </div>
  );
}
