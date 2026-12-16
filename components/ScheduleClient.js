'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { LEAGUES, REGIONS, regionForLeague, sportById } from '@/lib/leagues';
import { useTimeZone, useNow, useLiveEvents, dayKey, tzName } from '@/lib/time';
import { RegionPills, StatusText, Badge, AddToCalendar, PlayIcon } from './ui';

const STATUSES = [['all', 'All'], ['live', 'Live'], ['ft', 'Results'], ['up', 'Upcoming']];
const DAY = 864e5;

export default function ScheduleClient({ initial, liveAvailable }) {
  const events = useLiveEvents(initial);
  const tz = useTimeZone();
  const now = useNow();
  const [offset, setOffset] = useState(0); // days from today
  const [region, setRegion] = useState('all');
  const [status, setStatus] = useState('all');

  const days = useMemo(() => Array.from({ length: 9 }, (_, i) => i - 4).map((o) => {
    const d = new Date(now + o * DAY).toISOString();
    const key = dayKey(d, tz);
    const fmt = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...opts }).format(new Date(d));
    return { o, key, dow: o === 0 ? 'Today' : fmt({ weekday: 'short' }), num: fmt({ day: 'numeric', month: 'short' }), count: events.filter((e) => dayKey(e.start, tz) === key && (region === 'all' || regionForLeague(e.leagueId) === region)).length };
  }), [now, tz, events, region]);

  const selectedKey = days.find((d) => d.o === offset)?.key;
  const rows = events.filter((e) => dayKey(e.start, tz) === selectedKey
    && (region === 'all' || regionForLeague(e.leagueId) === region)
    && (status === 'all' || e.state === status || (status === 'ft' && e.state === 'pending')));

  const order = { live: 0, ft: 1, pending: 1, up: 2, off: 3 };
  const groups = [];
  [...rows].sort((a, b) => order[a.state] - order[b.state] || a.start.localeCompare(b.start)).forEach((e) => {
    let g = groups.find((x) => x.league === e.league);
    if (!g) { g = { league: e.league, sport: e.sport, rows: [] }; groups.push(g); }
    g.rows.push(e);
  });

  return (
    <>
      <div className="section-head">
        <h1 className="h1">African football scores</h1>
        <span className="muted small">Times shown in your time zone ({tzName(tz)})</span>
      </div>

      <details className="panel archive-links">
        <summary>Browse full-season fixtures, results &amp; league tables</summary>
        <div className="archive-link-list">{LEAGUES.map((league) => <Link key={league.id} className="pill" href={`/competition/${league.id}`}>{league.name}</Link>)}</div>
      </details>

      <nav className="days" aria-label="Choose a date">
        {days.map((d) => (
          <button key={d.o} type="button" className={`day${d.o === offset ? ' on' : ''}`} aria-pressed={d.o === offset} onClick={() => setOffset(d.o)}>
            <span className="dow">{d.dow}</span><span className="dnum">{d.num}</span><span className="dcount">{d.count ? `${d.count} ${d.count === 1 ? 'match' : 'matches'}` : '—'}</span>
          </button>
        ))}
      </nav>

      <div className="toolbar">
        <RegionPills value={region} onChange={setRegion} />
        <div className="segmented" role="group" aria-label="Match status">
          {STATUSES.map(([id, label]) => (
            <button key={id} type="button" className={status === id ? 'on' : ''} aria-pressed={status === id} onClick={() => setStatus(id)}>{label}</button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="empty"><strong>No matches for these filters</strong>Try another date, region, or status.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {groups.map((g) => (
            <section key={g.league} className="panel" aria-label={g.league}>
              <div className="panel-head">
                <span className="sport-dot" style={{ background: sportById(g.sport).color }} aria-hidden="true" />
                <h2><Link href={`/competition/${g.rows[0]?.leagueId}`}>{g.league}</Link></h2><span className="muted small">{REGIONS.find((item) => item.id === regionForLeague(g.rows[0]?.leagueId))?.label || 'African football'}</span>
              </div>
              {g.rows.map((e) => <FixtureRow key={e.id} e={e} tz={tz} now={now} />)}
            </section>
          ))}
        </div>
      )}
      <p className="notice">{liveAvailable ? 'Live status uses the provider’s live feed; fixture and result coverage varies by competition.' : 'Fixture and result data can be delayed. Verified live status requires a live-score data plan.'}</p>
    </>
  );
}

function FixtureRow({ e, tz, now }) {
  const num = (x) => parseFloat(String(x).split('/')[0]);
  const done = e.state === 'ft' && e.hs !== null;
  const homeWin = done && num(e.hs) > num(e.as);
  const awayWin = done && num(e.as) > num(e.hs);
  return (
    <div className="row">
      <div className="row-status"><StatusText e={e} tz={tz} now={now} /></div>
      <Link href={`/match/${e.id}`} className="row-teams" style={{ color: 'inherit' }} aria-label={`${e.home} v ${e.away}`}>
        <span className={`t${homeWin ? ' win' : ''}`}><Badge src={e.homeBadge} name={e.home} size={22} /><span>{e.home}</span></span>
        <span className="s">{e.hs ?? ''}</span>
        <span className={`t${awayWin ? ' win' : ''}`}><Badge src={e.awayBadge} name={e.away} size={22} /><span>{e.away}</span></span>
        <span className="s">{e.as ?? ''}</span>
      </Link>
      <span className="row-note">{[e.round ? `Round ${e.round}` : null, e.venue].filter(Boolean).join(' · ')}</span>
      <span className="row-cta">
        {e.video ? <Link href={`/match/${e.id}`} className="btn primary sm"><PlayIcon size={14} color="#0B0D10" />Highlights</Link>
          : e.state === 'up' ? <AddToCalendar e={e} className="btn ghost sm" />
          : <Link href={`/match/${e.id}`} className="btn ghost sm">Match centre</Link>}
      </span>
    </div>
  );
}
