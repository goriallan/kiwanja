'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Badge, StatusText } from './ui';
import { useNow, useTimeZone, tzName } from '@/lib/time';

const asNumber = (value) => Number.parseInt(value, 10) || 0;

export default function CompetitionClient({ data }) {
  const { league, seasons, season, events, table, scheduleLimited } = data;
  const [view, setView] = useState('all');
  const now = useNow();
  const tz = useTimeZone();
  const finished = events.filter((event) => event.state === 'ft' && event.hs !== null && event.as !== null);
  const goals = finished.reduce((total, event) => total + asNumber(event.hs) + asNumber(event.as), 0);
  const teamsInSchedule = new Set(events.flatMap((event) => [event.home, event.away]));
  const expectedTeams = league.expectedTeamsBySeason?.[season] || (league.standingsFormat === 'groups' ? table.length : teamsInSchedule.size);
  const fixtureTeamCountMismatch = league.expectedTeamsBySeason?.[season]
    && league.standingsFormat !== 'groups'
    && teamsInSchedule.size > league.expectedTeamsBySeason[season];
  const groupsPresent = table.length > 0 && table.every((team) => team.strGroup);
  const completeTable = table.length > 0 && table.length >= expectedTeams && (league.standingsFormat !== 'groups' || groupsPresent);
  const tableGroups = league.standingsFormat === 'groups' && groupsPresent
    ? [...table.reduce((groups, team) => groups.set(team.strGroup, [...(groups.get(team.strGroup) || []), team]), new Map()).entries()]
    : [[null, table]];
  const goalLeaders = completeTable && league.standingsFormat !== 'groups' ? [...table].sort((a, b) => asNumber(b.intGoalsFor) - asNumber(a.intGoalsFor)) : [];
  const pointsLeader = completeTable && league.standingsFormat !== 'groups' ? [...table].sort((a, b) => asNumber(b.intPoints) - asNumber(a.intPoints))[0] : null;
  const filtered = events.filter((event) => view === 'all'
    || (view === 'results' && ['ft', 'off'].includes(event.state))
    || (view === 'upcoming' && event.state === 'up'));

  return (
    <>
      <p className="muted small"><Link href="/schedule">Scores</Link> / {league.name}</p>
      <div className="section-head">
        <div><p className="eyebrow">{league.country} · African football</p><h1 className="h1">{league.name}</h1></div>
        <span className="muted small">Times shown in your time zone ({tzName(tz)})</span>
      </div>

      <form className="toolbar season-toolbar" action={`/competition/${league.id}`}>
        <label className="muted" htmlFor="season-select">Season</label>
        <select id="season-select" className="pill season-select" name="season" defaultValue={season || ''}>
          {seasons.map((item) => <option key={item} value={item}>{item}</option>)}
          {!seasons.length ? <option value="">Season data unavailable</option> : null}
        </select>
        <button type="submit" className="btn ghost sm">View season</button>
        <Link className="btn ghost sm" href="#standings">Standings &amp; stats</Link>
      </form>
      {fixtureTeamCountMismatch ? <p className="data-notice">Data mismatch: this feed names {teamsInSchedule.size} clubs in a season expected to have {league.expectedTeamsBySeason[season]}. Treat these fixtures as unverified.</p> : null}

      <section className="section" aria-labelledby="stats-title">
        <div className="section-head"><h2 id="stats-title" className="h2">{scheduleLimited ? 'Season snapshot · partial feed' : 'Season snapshot'}</h2><span className="muted small">{season || 'Season unavailable'}</span></div>
        {scheduleLimited ? <p className="data-notice">The current free feed returns at most 15 season events, 5 table rows, and 5 available seasons. This schedule and its statistics are partial; we won’t present them as complete.</p> : null}
        <div className="grid-cards stats-grid">
          <Stat label="Matches in feed" value={events.length} />
          <Stat label="Completed in feed" value={finished.length} />
          <Stat label="Goals in feed" value={goals} />
          <Stat label="Goals per listed match" value={finished.length ? (goals / finished.length).toFixed(2) : '—'} />
        </div>
      </section>

      <section id="standings" className="section" aria-labelledby="table-title">
        <div className="section-head"><h2 id="table-title" className="h2">League table &amp; team stats</h2><span className="muted small">{table.length ? `${table.length} teams` : 'Table data depends on provider coverage'}</span></div>
        {completeTable ? (
          <div className="panel table-scroll">
            {tableGroups.map(([group, teams]) => <div key={group || 'overall'}>
              {group ? <h3 className="standings-group-title">{group}</h3> : null}
              <table className="standings-table">
                <thead><tr><th scope="col">Pos</th><th scope="col">Club</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GF</th><th scope="col">GA</th><th scope="col">GD</th><th scope="col">Pts</th><th scope="col">Form</th></tr></thead>
                <tbody>{teams.map((team, index) => (
                  <tr key={team.idStanding || team.idTeam}>
                    <td>{team.intRank || index + 1}</td>
                    <th scope="row"><span className="table-team"><Badge src={team.strBadge} name={team.strTeam} size={24} />{team.strTeam}</span></th>
                    <td>{team.intPlayed ?? '—'}</td><td>{team.intWin ?? '—'}</td><td>{team.intDraw ?? '—'}</td><td>{team.intLoss ?? '—'}</td>
                    <td>{team.intGoalsFor ?? '—'}</td><td>{team.intGoalsAgainst ?? '—'}</td><td>{team.intGoalDifference ?? '—'}</td><td className="strong">{team.intPoints ?? '—'}</td><td>{team.strForm || '—'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>)}
          </div>
        ) : <div className="empty"><strong>Standings are incomplete</strong>{league.standingsFormat === 'groups' && table.length >= expectedTeams && !groupsPresent
          ? 'The provider did not identify each team’s group, so Kiwanja is withholding the combined table.'
          : `The provider returned ${table.length} of at least ${expectedTeams} expected teams for this season, so Kiwanja is withholding the partial table.`}{league.officialTable ? <> Check the <a href={league.officialTable} target="_blank" rel="noreferrer">official league table</a> for the full standings.</> : null}</div>}
        {completeTable && league.standingsFormat !== 'groups' ? (
          <div className="grid-cards stats-grid">
            <Stat label="Points leader" value={pointsLeader?.strTeam || '—'} detail={pointsLeader ? `${pointsLeader.intPoints} points` : null} />
            <Stat label="Most goals scored" value={goalLeaders[0]?.strTeam || '—'} detail={goalLeaders[0] ? `${goalLeaders[0].intGoalsFor} goals` : null} />
            <Stat label="Best defense" value={[...table].sort((a, b) => asNumber(a.intGoalsAgainst) - asNumber(b.intGoalsAgainst))[0]?.strTeam || '—'} detail="Fewest goals conceded" />
          </div>
        ) : null}
      </section>

      <section className="section" aria-labelledby="fixtures-title">
        <div className="section-head"><h2 id="fixtures-title" className="h2">{scheduleLimited ? 'Available fixtures & results' : 'Full season fixtures & results'}</h2><span className="muted small">{filtered.length} matches</span></div>
        <div className="toolbar" role="group" aria-label="Filter season matches">
          {['all', 'results', 'upcoming'].map((item) => <button key={item} type="button" className={`pill${view === item ? ' on' : ''}`} aria-pressed={view === item} onClick={() => setView(item)}>{item === 'all' ? 'All matches' : item === 'results' ? 'Results' : 'Upcoming'}</button>)}
        </div>
        {filtered.length ? <div className="panel">
          {filtered.map((event) => <Fixture key={event.id} event={event} tz={tz} now={now} />)}
        </div> : <p className="empty">No {view === 'all' ? '' : `${view} `}matches are listed for this season yet.</p>}
      </section>
    </>
  );
}

function Stat({ label, value, detail }) {
  return <div className="panel stat-box"><span className="muted small">{label}</span><strong>{value}</strong>{detail ? <span className="muted small">{detail}</span> : null}</div>;
}

function Fixture({ event, tz, now }) {
  return <div className="row competition-fixture">
    <div className="row-status"><StatusText e={event} tz={tz} now={now} /></div>
    <Link href={`/match/${event.id}`} className="row-teams" aria-label={`${event.home} v ${event.away}`}>
      <span className="t"><Badge src={event.homeBadge} name={event.home} size={22} /><span>{event.home}</span></span><span className="s">{event.hs ?? '—'}</span>
      <span className="t"><Badge src={event.awayBadge} name={event.away} size={22} /><span>{event.away}</span></span><span className="s">{event.as ?? '—'}</span>
    </Link>
    <span className="row-note">{[event.round ? `Round ${event.round}` : null, event.venue].filter(Boolean).join(' · ')}</span>
    <span className="row-cta"><Link href={`/match/${event.id}`} className="btn ghost sm">Match centre</Link></span>
  </div>;
}
