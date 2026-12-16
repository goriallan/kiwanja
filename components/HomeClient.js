'use client';
import Link from 'next/link';
import { useState } from 'react';
import { LEAGUES, REGIONS, regionForLeague, sportById } from '@/lib/leagues';
import { useTimeZone, useNow, useLiveEvents, timeOf, dayLabel } from '@/lib/time';
import { MatchCard, RegionPills, LiveTag, Pitch, PlayIcon, Badge, StatusText, AddToCalendar } from './ui';

const FEATURED = new Set(LEAGUES.filter((l) => l.featured).map((l) => l.id));
const DAY = 864e5;

function pickHero(events, now) {
  const live = events.filter((e) => e.state === 'live');
  const soon = events.filter((e) => e.state === 'up' && new Date(e.start) - now < 3 * DAY);
  return live.find((e) => FEATURED.has(e.leagueId)) || live[0]
    || soon.find((e) => FEATURED.has(e.leagueId)) || soon[0]
    || [...events].reverse().find((e) => e.video) || null;
}

export default function HomeClient({ initial, liveAvailable }) {
  const events = useLiveEvents(initial);
  const tz = useTimeZone();
  const now = useNow();
  const [region, setRegion] = useState('all');
  const keep = (e) => region === 'all' || regionForLeague(e.leagueId) === region;
  const live = events.filter((e) => e.state === 'live');

  const hero = pickHero(events.filter(keep), now) || pickHero(events, now);
  const liveNow = live.filter(keep);
  const soon = events.filter((e) => keep(e) && e.state === 'up').slice(0, 8);
  const results = events.filter((e) => keep(e) && e.state === 'ft' && now - new Date(e.start) < 4 * DAY).reverse().slice(0, 8);
  const highlights = events.filter((e) => keep(e) && e.video).reverse().slice(0, 8);
  const regionName = REGIONS.find((item) => item.id === region)?.label || 'African football';

  if (!events.length) {
    return (
      <div className="empty"><strong>Scores are taking a breather</strong>We couldn’t reach the sports data service just now. Please refresh in a minute.</div>
    );
  }

  return (
    <>
      {hero ? <Hero e={hero} tz={tz} now={now} /> : null}

      <div className="section-head"><div><p className="eyebrow">From local leagues to the continental stage</p><h2 className="h2">African football, closer to home</h2></div></div>
      <RegionPills value={region} onChange={setRegion} />

      <section className="section" aria-labelledby="competitions-h">
        <div className="section-head"><h2 id="competitions-h" className="h2">Explore competitions</h2><Link href="/schedule">All fixtures →</Link></div>
        <div className="grid-cards competition-grid">
          {LEAGUES.filter((league) => region === 'all' || league.region === region).map((league) => (
            <Link key={league.id} href={`/competition/${league.id}`} className="card competition-card">
              <div className="card-body"><span className="eyebrow">{league.country} · {REGIONS.find((item) => item.id === league.region)?.label}</span><strong>{league.name}</strong><span className="muted small">Fixtures · standings · season stats →</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="live-h">
        <div className="section-head">
          <h2 id="live-h" className="h2">Live across Africa</h2>
          <Link href="/schedule">All scores →</Link>
        </div>
        {liveNow.length
          ? <div className="grid-cards">{liveNow.map((e) => <MatchCard key={e.id} e={e} tz={tz} now={now} />)}</div>
          : <p className="empty">{liveAvailable ? `No verified ${regionName} matches are live right now.` : 'Verified live scores are unavailable on the current data plan.'} {soon[0] ? <>Next up: <Link href={`/match/${soon[0].id}`}>{soon[0].home} v {soon[0].away}</Link>, {dayLabel(soon[0].start, tz, now).toLowerCase()} at {timeOf(soon[0].start, tz)}.</> : null}</p>}
      </section>

      {soon.length ? (
        <section className="section" aria-labelledby="soon-h">
          <div className="section-head">
            <h2 id="soon-h" className="h2">Next in African football</h2>
            <Link href="/schedule">Full schedule →</Link>
          </div>
          <div className="panel">
            {soon.map((e) => (
              <div key={e.id} className="row">
                <div className="row-status"><StatusText e={e} tz={tz} now={now} /></div>
                <span className="sport-dot" style={{ background: sportById(e.sport).color }} aria-hidden="true" />
                <Link href={`/match/${e.id}`} className="row-teams" style={{ color: 'inherit', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="strong">{e.home} v {e.away}</span>
                  <span className="muted small">{sportById(e.sport).label} · {e.league}</span>
                </Link>
                <AddToCalendar e={e} className="btn ghost sm row-cta" />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {results.length ? (
        <section className="section" aria-labelledby="res-h">
          <div className="section-head">
            <h2 id="res-h" className="h2">Latest African results</h2>
            <Link href="/schedule">More results →</Link>
          </div>
          <div className="grid-cards">{results.map((e) => <MatchCard key={e.id} e={e} tz={tz} now={now} />)}</div>
        </section>
      ) : null}

      {highlights.length ? (
        <section className="section" aria-labelledby="hl-h">
          <div className="section-head">
            <h2 id="hl-h" className="h2">African football highlights</h2>
            <Link href="/highlights">All highlights →</Link>
          </div>
          <div className="grid-cards">{highlights.slice(0, 4).map((e) => <HighlightCard key={e.id} e={e} tz={tz} now={now} />)}</div>
        </section>
      ) : null}
    </>
  );
}

function Hero({ e, tz, now }) {
  const sport = sportById(e.sport);
  const showScore = e.hs !== null && e.state !== 'up';
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-text">
        <div className="hero-meta">
          {e.state === 'live' ? <LiveTag /> : <span className="chip" style={{ background: '#262C35' }}>{e.state === 'up' ? 'Up next' : 'Highlights'}</span>}
          <span>{e.league}{e.round ? ` · Round ${e.round}` : ''}</span>
        </div>
        <h1 id="hero-h" className="hero-title">{e.home} <span className="v">v</span> {e.away}</h1>
        <div className="hero-score">
          {showScore ? <span className="big">{e.hs} – {e.as}</span> : <span className="big">{timeOf(e.start, tz)}</span>}
          <span style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="strong" style={{ fontSize: 18 }}>{e.state === 'up' ? dayLabel(e.start, tz, now) : e.statusText}</span>
            {e.venue ? <span className="muted small">{e.venue}</span> : null}
          </span>
        </div>
        <div className="actions">
          <Link href={`/match/${e.id}`} className="btn primary"><PlayIcon size={16} color="#0B0D10" />{e.video ? 'Watch highlights' : 'Match centre'}</Link>
          {e.state === 'up' ? <AddToCalendar e={e} /> : <Link href="/schedule" className="btn ghost">All scores</Link>}
        </div>
      </div>
      <Link href={`/match/${e.id}`} className="hero-art" style={{ background: sport.color }} aria-label={`Open ${e.home} v ${e.away}`}>
        {e.video
          ? <img src={`https://i.ytimg.com/vi/${e.video}/hqdefault.jpg`} alt="" className="card-img" />
          : e.thumb ? <img src={e.thumb} alt="" className="card-img" /> : <Pitch opacity={0.32} />}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
          <Badge src={e.homeBadge?.replace('/tiny', '/small')} name={e.home} size={88} />
          <span className="big-play" style={{ position: 'static', transform: 'none' }}><PlayIcon size={30} color="#C6F432" /></span>
          <Badge src={e.awayBadge?.replace('/tiny', '/small')} name={e.away} size={88} />
        </div>
      </Link>
    </section>
  );
}

export function HighlightCard({ e, tz, now }) {
  return (
    <Link href={`/match/${e.id}`} className="card hl-card" aria-label={`Highlights: ${e.home} v ${e.away}`}>
      <div className="card-art" style={{ background: sportById(e.sport).color }}>
        <img src={`https://i.ytimg.com/vi/${e.video}/mqdefault.jpg`} alt="" loading="lazy" className="card-img" />
        <span className="big-play"><PlayIcon size={22} color="#fff" /></span>
        {e.hs !== null ? <span className="chip chip-bottom">{e.hs} – {e.as}</span> : null}
      </div>
      <div className="card-body">
        <span className="hl-title">{e.home} v {e.away}</span>
        <span className="muted small">{e.league} · {dayLabel(e.start, tz, now)}</span>
      </div>
    </Link>
  );
}
