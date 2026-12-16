'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sportById, leagueById } from '@/lib/leagues';
import { useTimeZone, useNow, timeOf, longDate, tzName } from '@/lib/time';
import { YouTubePlayer, LiveTag, Badge, Pitch, AddToCalendar, MatchCard } from './ui';

function useLiveEvent(initial) {
  const [e, setE] = useState(initial);
  const watch = e.state === 'live' || (e.state === 'up' && new Date(e.start) - Date.now() < 15 * 60e3);
  useEffect(() => {
    if (!watch) return;
    const t = setInterval(async () => {
      try {
        const r = await fetch(`/api/event/${e.id}`, { cache: 'no-store' });
        if (r.ok) setE((await r.json()).event);
      } catch {}
    }, 45000);
    return () => clearInterval(t);
  }, [watch, e.id]);
  return e;
}

function countdown(ms) {
  if (ms <= 0) return 'Starting now';
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
  return d ? `${d}d ${h}h ${m}m` : h ? `${h}h ${m}m` : `${m} min`;
}

export default function MatchClient({ initial, related, broadcasters }) {
  const e = useLiveEvent(initial);
  const tz = useTimeZone();
  const now = useNow(e.state === 'up' ? 30000 : 60000);
  const sport = sportById(e.sport);
  const hasScore = e.hs !== null && e.state !== 'up';
  const goals = e.goals || [];
  const lineup = e.lineup || [];
  const homePlayers = lineup.filter((player) => player.home);
  const awayPlayers = lineup.filter((player) => !player.home);

  return (
    <>
      <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: -24 }}>
        <Link href="/schedule">Schedule</Link> / {e.league}
      </nav>

      <div className="match-layout">
        <div className="match-main">
          {e.video ? (
            <YouTubePlayer id={e.video} title={`${e.home} v ${e.away} highlights`} embed={leagueById(e.leagueId)?.embed !== false} />
          ) : (
            <div className="stage" style={{ background: sport.color }}>
              {e.thumb ? <img src={e.thumb} alt="" className="card-img" style={{ opacity: 0.35 }} /> : <Pitch opacity={0.3} />}
              <div className="stage-inner">
                {e.state === 'live' ? (
                  <>
                    <LiveTag />
                    <strong style={{ fontSize: 20 }}>This match is live now</strong>
                    <span className="muted" style={{ color: '#D0D5DD' }}>Kiwanja shows the live score here. Watch the match on a licensed broadcaster{broadcasters.length ? ' below' : ''}. Official highlights appear after the final whistle.</span>
                  </>
                ) : e.state === 'up' ? (
                  <>
                    <span className="chip" style={{ background: '#262C35' }}>Kick-off in</span>
                    <strong style={{ fontFamily: 'var(--display)', fontSize: 52, lineHeight: 1 }}>{countdown(new Date(e.start) - now)}</strong>
                    <span style={{ color: '#D0D5DD' }}>{longDate(e.start, tz)}, {timeOf(e.start, tz)} ({tzName(tz)})</span>
                    <AddToCalendar e={e} className="btn primary" />
                  </>
                ) : (
                  <>
                    <strong style={{ fontSize: 20 }}>Highlights not available yet</strong>
                    <span style={{ color: '#D0D5DD' }}>Official highlights usually appear within a day of the match. Check back soon.</span>
                  </>
                )}
              </div>
            </div>
          )}

          <div>
            <span className="muted small">{e.league}{e.round ? ` · Round ${e.round}` : ''}{e.venue ? ` · ${e.venue}` : ''}</span>
            <h1 className="h1" style={{ fontSize: 'clamp(32px, 4.5vw, 44px)' }}>{e.home} v {e.away}</h1>
          </div>
        </div>

        <aside className="match-side" aria-label="Match centre">
          <section className="panel" aria-label="Score">
            <div className="scoreboard">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {e.state === 'live' ? <span className="st-live"><span className="dot" />LIVE · {e.statusText}</span>
                  : <span className="muted strong small">{e.state === 'up' ? `${timeOf(e.start, tz)} · ${longDate(e.start, tz)}` : e.statusText}</span>}
                <span className="muted small">{sport.label}</span>
              </div>
              <div className="sb-grid">
                <div className="sb-team"><Badge src={e.homeBadge?.replace('/tiny', '/small')} name={e.home} size={56} />{e.home}</div>
                {hasScore ? <span className="sb-score">{e.hs} – {e.as}</span> : <span className="sb-score vs">v</span>}
                <div className="sb-team"><Badge src={e.awayBadge?.replace('/tiny', '/small')} name={e.away} size={56} />{e.away}</div>
              </div>
            </div>
            <dl className="facts">
              <dt>Date</dt><dd>{longDate(e.start, tz)}</dd>
              <dt>Kick-off</dt><dd>{timeOf(e.start, tz)} ({tzName(tz)})</dd>
              {e.venue ? <><dt>Venue</dt><dd>{e.venue}{e.city ? `, ${e.city}` : ''}</dd></> : null}
              {e.season ? <><dt>Season</dt><dd>{e.season}</dd></> : null}
            </dl>
          </section>

          {e.state === 'live' || e.state === 'up' ? (
            <section className="panel" aria-labelledby="wtw">
              <div className="panel-head"><h2 id="wtw">Where to watch</h2></div>
              {broadcasters.length ? (
                <ul className="watch-list">
                  {broadcasters.map((b) => <li key={b.url}><a href={b.url} target="_blank" rel="noopener noreferrer" className="btn ghost sm" style={{ width: '100%', justifyContent: 'space-between' }}>{b.name}<span aria-hidden="true">↗</span></a></li>)}
                </ul>
              ) : (
                <p style={{ margin: 0, padding: '12px 20px 18px' }} className="muted small">Check your local TV listings or the league’s official website for licensed broadcasters in your country.</p>
              )}
            </section>
          ) : null}
        </aside>
      </div>

      <section className="section match-details" aria-label="Match information">
        <h2 className="h2">Match information</h2>

        <section className="panel" aria-labelledby="goals-heading">
          <div className="panel-head"><h3 id="goals-heading">Goals</h3></div>
          {goals.length ? (
            <ol className="goal-list">
              {goals.map((goal, index) => (
                <li key={`${goal.minute}-${goal.scorer}-${index}`}>
                  <span className="goal-minute">{goal.minute || 'Goal'}</span>
                  <span className="goal-scorer">{goal.scorer}</span>
                  <span className="muted small">{goal.home ? e.home : e.away}{goal.assist ? ` · Assist: ${goal.assist}` : ''}{/own goal/i.test(goal.detail) ? ' · Own goal' : ''}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="match-details-empty">
              {e.state === 'up' ? 'Scorers will appear here after the match.' : 'Goal details are not available for this match yet.'}
            </p>
          )}
        </section>

        <section className="panel" aria-labelledby="lineups-heading">
          <div className="panel-head"><h3 id="lineups-heading">Lineups</h3></div>
          {lineup.length ? (
            <div className="lineups-grid">
              {[{ name: e.home, players: homePlayers }, { name: e.away, players: awayPlayers }].map((team) => (
                <section className="lineup-team" key={team.name} aria-label={`${team.name} lineup`}>
                  <h4>{team.name}</h4>
                  {['Starting lineup', 'Substitutes'].map((group) => {
                    const substitutes = group === 'Substitutes';
                    const players = team.players.filter((player) => player.substitute === substitutes);
                    if (!players.length) return null;
                    return (
                      <div className="lineup-group" key={group}>
                        <h5>{group}</h5>
                        <ul>
                          {players.map((player, index) => (
                            <li key={`${player.number}-${player.name}-${index}`}>
                              <span className="lineup-number">{player.number || '—'}</span>
                              <span>{player.name}</span>
                              {player.position ? <span className="muted small">{player.position}</span> : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </section>
              ))}
            </div>
          ) : (
            <p className="match-details-empty">
              {e.state === 'up' ? 'Lineups are usually published closer to kick-off.' : 'Lineup details are not available for this match yet.'}
            </p>
          )}
        </section>
      </section>

      {related.length ? (
        <section className="section" aria-labelledby="rel-h">
          <h2 id="rel-h" className="h2">More from {e.league}</h2>
          <div className="grid-cards">{related.map((r) => <MatchCard key={r.id} e={r} tz={tz} now={now} />)}</div>
        </section>
      ) : null}
    </>
  );
}
