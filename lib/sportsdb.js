// Server-side client for TheSportsDB (https://www.thesportsdb.com).
// Results are cached by Next.js (fetch revalidate) so the free key's rate limit is respected.
import 'server-only';
import { LEAGUES, SPORTS, sportFromApi, leagueById } from './leagues';

const KEY = process.env.THESPORTSDB_KEY || '123';
export const IS_PREMIUM = KEY !== '123';
const V1 = `https://www.thesportsdb.com/api/v1/json/${KEY}`;

const FINISHED = new Set(['FT', 'AET', 'AOT', 'PEN', 'FT_PEN', 'AP', 'MATCH FINISHED', 'FINISHED', 'FULL TIME', 'AFTER OVER TIME', 'AFTER PENALTIES', 'ENDED']);
const OFF = new Set(['POSTPONED', 'PST', 'CANCELLED', 'CANCELED', 'CANC', 'ABANDONED', 'ABD', 'SUSPENDED', 'SUSP', 'AWARDED', 'AWD', 'NOT PLAYED', 'WO']);
const LIVE_STATUS = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'IN PLAY', 'FIRST HALF', 'HALF TIME', 'SECOND HALF', 'EXTRA TIME', 'PENALTIES']);
const NOT_STARTED = new Set(['NS', 'TBD', 'NOT STARTED', 'SCHEDULED', 'MATCH SCHEDULED', '']);

async function get(url, revalidate, init = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { ...init, next: { revalidate } });
      if (res.status === 429 && attempt === 0) { await new Promise((r) => setTimeout(r, 2500)); continue; }
      if (!res.ok) return null;
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    } catch {
      if (attempt === 1) return null;
    }
  }
  return null;
}

async function getHtml(url, revalidate) {
  try {
    const res = await fetch(url, { next: { revalidate } });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

const htmlText = (value) => String(value || '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;|&#160;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&quot;/gi, '"')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/\s+/g, ' ')
  .trim();

function parseEventPage(html) {
  if (!html) return { lineup: [], timeline: [] };
  const lineup = [];
  const sides = [
    { label: 'Home', home: 'Yes', next: 'Away' },
    { label: 'Away', home: 'No', next: 'Event Statistics' },
  ];
  for (const side of sides) {
    const start = html.indexOf(`<b>${side.label} Team Lineup</b>`);
    if (start < 0) continue;
    const end = html.indexOf(`<b>${side.next}`, start + 1);
    const section = html.slice(start, end < 0 ? undefined : end);
    for (const [, cell] of section.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)) {
      const player = cell.match(/<a\s+href=['"]\/player\/(\d+)[^'"]*['"][^>]*>([\s\S]*?)<\/a>/i);
      if (!player) continue;
      const name = htmlText(player[2]);
      if (!name) continue;
      lineup.push({
        idPlayer: player[1],
        strPlayer: name,
        strHome: side.home,
        strSubstitute: /alt=['"]substitute icon/i.test(cell) ? 'Yes' : 'No',
        intSquadNumber: null,
        strPosition: null,
      });
    }
  }

  const timeline = [];
  const scoreBlocks = [...html.matchAll(/<div\s+class=['"]spoiler-main-timeline['"][^>]*>([\s\S]*?)<\/div>/gi)];
  scoreBlocks.slice(0, 2).forEach(([, block], sideIndex) => {
    for (const [, row] of block.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      if (!/goal-soccer\.svg|alt=['"][^'"]*goal/i.test(row)) continue;
      const player = row.match(/<a\s+href=['"]\/player\/(\d+)[^'"]*['"][^>]*>([\s\S]*?)<\/a>/i);
      const time = row.match(/\((\d+(?:\+\d+)?)(?:')?\)/);
      const name = htmlText(player?.[2]);
      if (!name || !time) continue;
      timeline.push({
        idPlayer: player[1],
        strTimeline: 'Goal',
        strTimelineDetail: 'Goal',
        strHome: sideIndex === 0 ? 'Yes' : 'No',
        strPlayer: name,
        strAssist: '',
        intTime: time[1],
      });
    }
  });
  return { lineup, timeline };
}

export function youtubeId(url) {
  if (!url) return null;
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

// TheSportsDB names national sides e.g. "Kenya Rugby", "India Cricket Women": drop the sport word
const cleanName = (n) => String(n || '').replace(/ (Cricket|Rugby|Basketball|Rugby Union|Rugby League)(?= Women$|$)/, '').trim();

const img = (url, size = 'small') => (url ? `${url}/${size}` : null);

// Turn TheSportsDB's event into the shape the site uses
export function normalise(e, now = Date.now(), details = {}) {
  const sport = sportFromApi(e.strSport);
  const start = e.strTimestamp
    ? new Date(e.strTimestamp.endsWith('Z') ? e.strTimestamp : e.strTimestamp + 'Z')
    : new Date(`${e.dateEvent}T${e.strTime || '00:00:00'}Z`);
  const status = (e.strStatus || '').trim();
  const hs = e.intHomeScore ?? null;
  const as = e.intAwayScore ?? null;
  const hasScore = hs !== null && hs !== '' && as !== null && as !== '';
  const t = start.getTime();

  const normalStatus = status.toUpperCase();
  const kickoffAge = now - t;
  const confirmedLive = IS_PREMIUM && LIVE_STATUS.has(normalStatus) && kickoffAge >= 0 && kickoffAge <= 4 * 3600e3;

  let state;
  if (OFF.has(normalStatus)) state = 'off';
  else if (FINISHED.has(normalStatus)) state = 'ft';
  else if (confirmedLive) state = 'live';
  else if (t > now) state = 'up';
  else state = hasScore ? 'ft' : 'pending';

  let statusText;
  if (state === 'live') statusText = e.strProgress ? `${e.strProgress}′` : (status && !NOT_STARTED.has(normalStatus) ? status : 'In play');
  else if (state === 'ft') statusText = 'Full time';
  else if (state === 'off') statusText = status;
  else if (state === 'pending') statusText = 'Status unverified';
  else statusText = '';

  const lineup = (details.lineup || []).map((p) => ({
    name: p.strPlayer,
    playerId: p.idPlayer || null,
    number: p.intSquadNumber || null,
    position: p.strPosition || null,
    home: p.strHome === 'Yes',
    substitute: p.strSubstitute === 'Yes',
  })).filter((p) => p.name);
  const lineupFallback = [];
  for (const side of [{ prefix: 'Home', home: true }, { prefix: 'Away', home: false }]) {
    const positions = [
      ['Goalkeeper', 'Goalkeeper'], ['Defense', 'Defender'], ['Midfield', 'Midfielder'], ['Forward', 'Forward'],
    ];
    for (const [field, label] of positions) {
      String(e[`str${side.prefix}Lineup${field}`] || '').split(';').map((name) => name.trim()).filter(Boolean)
        .forEach((name) => lineupFallback.push({ name, number: null, position: label, home: side.home, substitute: false }));
    }
    String(e[`str${side.prefix}LineupSubstitutes`] || '').split(';').map((name) => name.trim()).filter(Boolean)
      .forEach((name) => lineupFallback.push({ name, number: null, position: null, home: side.home, substitute: true }));
  }
  const lineupKeys = new Set(lineup.map((p) => `${p.home}:${p.substitute}:${p.playerId || p.name.trim().toLowerCase()}`));
  for (const player of lineupFallback) {
    const key = `${player.home}:${player.substitute}:${player.playerId || player.name.trim().toLowerCase()}`;
    if (!lineupKeys.has(key)) { lineup.push(player); lineupKeys.add(key); }
  }
  const timelineGoals = [...(details.timeline || []), ...(details.pageTimeline || [])].filter((event) => {
    const type = `${event.strTimeline || ''} ${event.strTimelineDetail || ''}`.toLowerCase();
    return /goal|penalt/.test(type);
  }).map((event) => ({
    minute: event.intTime ? `${event.intTime}${event.strPeriod ? ` ${event.strPeriod}` : ''}` : null,
    scorer: event.strPlayer || 'Unknown scorer',
    assist: event.strAssist || null,
    detail: event.strTimelineDetail || event.strTimeline || 'Goal',
    home: event.strHome === 'Yes',
  }));
  const eventGoals = [
    { field: 'strHomeGoalDetails', home: true }, { field: 'strAwayGoalDetails', home: false },
  ].flatMap(({ field, home }) => {
    const value = e[field];
    if (typeof value !== 'string') return [];
    const parsed = [];
    const pattern = /(?:^|;)\s*(\d+(?:\+\d+)?\s*'?):\s*([^;]+)/g;
    for (const match of value.matchAll(pattern)) {
      parsed.push({ minute: match[1].replace(/\s/g, '').replace(/'?$/, "'"), scorer: match[2].trim(), assist: null, detail: 'Goal', home });
    }
    return parsed;
  });
  const goalKeys = new Set();
  const goals = [...timelineGoals, ...eventGoals].filter((goal) => {
    const key = `${goal.home}:${parseInt(goal.minute, 10) || 0}`;
    if (goalKeys.has(key)) return false;
    goalKeys.add(key);
    return true;
  }).sort((a, b) => (parseInt(a.minute, 10) || 0) - (parseInt(b.minute, 10) || 0));

  return {
    id: e.idEvent,
    sport,
    leagueId: e.idLeague,
    league: leagueById(e.idLeague)?.name || e.strLeague,
    round: e.intRound && e.intRound !== '0' ? e.intRound : null,
    season: e.strSeason,
    home: cleanName(e.strHomeTeam),
    away: cleanName(e.strAwayTeam),
    homeBadge: img(e.strHomeTeamBadge, 'tiny'),
    awayBadge: img(e.strAwayTeamBadge, 'tiny'),
    hs: hasScore ? String(hs) : null,
    as: hasScore ? String(as) : null,
    state,
    statusText,
    start: start.toISOString(),
    venue: e.strVenue || null,
    city: e.strCity || null,
    video: youtubeId(e.strVideo),
    thumb: img(e.strThumb, 'medium'),
    lineup,
    goals,
  };
}

// Resolve the current season and request the whole season schedule, rather than only two rounds.
async function currentSeason(league) {
  const next = await get(`${V1}/eventsnextleague.php?id=${league.id}`, 1800);
  let ref = next?.events?.[0];
  if (!ref) {
    const past = await get(`${V1}/eventspastleague.php?id=${league.id}`, 1800);
    ref = past?.events?.[0];
  }
  return ref?.strSeason || null;
}

async function leagueWindow(league) {
  const seasonName = await currentSeason(league);
  if (!seasonName) return [];
  const seasonData = await get(`${V1}/eventsseason.php?id=${league.id}&s=${encodeURIComponent(seasonName)}`, 300);
  if (Array.isArray(seasonData?.events) && seasonData.events.length) return seasonData.events;

  // If a season schedule is unavailable, fall back to nearby rounds.
  const ref = (await get(`${V1}/eventsnextleague.php?id=${league.id}`, 1800))?.events?.[0]
    || (await get(`${V1}/eventspastleague.php?id=${league.id}`, 1800))?.events?.[0];
  if (!ref) return [];
  const round = Number(ref.intRound || 0);
  const season = encodeURIComponent(seasonName);
  const urls = [[`${V1}/eventsround.php?id=${league.id}&r=${round}&s=${season}`, 120]];
  if (round > 0) urls.push([`${V1}/eventsround.php?id=${league.id}&r=${round - 1}&s=${season}`, 900]);
  const results = await Promise.all(urls.map(([u, r]) => get(u, r)));
  const events = results.flatMap((r) => r?.events || []);
  return events.length ? events : [ref];
}

export async function getCompetitionData(id, requestedSeason) {
  const league = leagueById(id);
  if (!league) return null;

  const [seasonsData, activeSeason] = await Promise.all([
    get(`${V1}/search_all_seasons.php?id=${league.id}`, 86400),
    currentSeason(league),
  ]);
  const seasons = [...new Set((Array.isArray(seasonsData?.seasons) ? seasonsData.seasons : []).map((item) => item.strSeason).filter(Boolean))]
    .sort((a, b) => (Number(b.match(/\d{4}/)?.[0]) || 0) - (Number(a.match(/\d{4}/)?.[0]) || 0));
  if (activeSeason && !seasons.includes(activeSeason)) seasons.unshift(activeSeason);
  const season = seasons.includes(requestedSeason) ? requestedSeason : activeSeason || seasons[0] || null;
  if (!season) return { league, seasons, season: null, events: [], table: [], scheduleLimited: !IS_PREMIUM };

  const [scheduleData, tableData] = await Promise.all([
    get(`${V1}/eventsseason.php?id=${league.id}&s=${encodeURIComponent(season)}`, season === activeSeason ? 300 : 86400),
    get(`${V1}/lookuptable.php?l=${league.id}&s=${encodeURIComponent(season)}`, season === activeSeason ? 600 : 86400),
  ]);
  const now = Date.now();
  const events = (Array.isArray(scheduleData?.events) ? scheduleData.events : [])
    .filter((event) => event.strHomeTeam && event.strAwayTeam && (event.strTimestamp || event.dateEvent))
    .map((event) => normalise(event, now))
    .sort((a, b) => a.start.localeCompare(b.start));
  return { league, seasons, season, events, table: Array.isArray(tableData?.table) ? tableData.table : [], scheduleLimited: !IS_PREMIUM };
}

// Premium only: live-score feed with minute-by-minute scores
async function liveFeed() {
  if (!IS_PREMIUM) return [];
  const lists = await Promise.all(SPORTS.map((s) =>
    get(`https://www.thesportsdb.com/api/v2/json/livescore/${s.apiName.toLowerCase()}`, 30, { headers: { 'X-API-KEY': KEY } })));
  return lists.flatMap((l) => l?.livescore || l?.events || []);
}

export async function getAllEvents() {
  const [perLeague, live] = await Promise.all([Promise.all(LEAGUES.map(leagueWindow)), liveFeed()]);
  const byId = new Map();
  for (const e of perLeague.flat()) if (e?.idEvent) byId.set(e.idEvent, e);
  for (const l of live) {
    const base = byId.get(l.idEvent);
    if (base) byId.set(l.idEvent, { ...base, intHomeScore: l.intHomeScore ?? base.intHomeScore, intAwayScore: l.intAwayScore ?? base.intAwayScore, strStatus: l.strStatus || base.strStatus, strProgress: l.strProgress });
  }
  const now = Date.now();
  return [...byId.values()]
    .filter((e) => e.strHomeTeam && e.strAwayTeam && (e.strTimestamp || e.dateEvent))
    .map((e) => normalise(e, now))
    .sort((a, b) => a.start.localeCompare(b.start));
}

export async function getEvent(id) {
  if (!/^\d+$/.test(String(id))) return null;
  const data = await get(`${V1}/lookupevent.php?id=${id}`, 60);
  const e = data?.events?.[0];
  if (!e) return null;
  const [lineup, timeline] = await Promise.all([
    get(`${V1}/lookuplineup.php?id=${id}`, 300),
    get(`${V1}/lookuptimeline.php?id=${id}`, 120),
  ]);
  let event = normalise(e, Date.now(), { lineup: lineup?.lineup, timeline: timeline?.timeline });
  const scoreGoals = (Number(e.intHomeScore) || 0) + (Number(e.intAwayScore) || 0);
  if (event.sport === 'football' && event.state !== 'up' && (event.lineup.length < 22 || event.goals.length < scoreGoals)) {
    const page = await getHtml(`https://www.thesportsdb.com/event/${id}`, 1800);
    const pageDetails = parseEventPage(page);
    if (pageDetails.lineup.length || pageDetails.timeline.length) {
      event = normalise(e, Date.now(), {
        lineup: [...(lineup?.lineup || []), ...pageDetails.lineup],
        timeline: [...(timeline?.timeline || []), ...pageDetails.timeline],
      });
    }
  }
  return event;
}
