// African football competitions shown on Kiwanja. IDs are TheSportsDB league IDs.
// Keep this list focused to respect the free API key's request limit.
export const LEAGUES = [
  { id: '4745', name: 'Kenyan Premier League', short: 'KPL', sport: 'football', region: 'east', country: 'Kenya', featured: true, expectedTeamsBySeason: { '2026-2027': 18 }, officialTable: 'https://www.kenyapremierleague.com/league-table' },
  { id: '5259', name: 'Ugandan Premier League', short: 'UPL', sport: 'football', region: 'east', country: 'Uganda', featured: true, expectedTeamsBySeason: { '2026-2027': 18 }, officialTable: 'https://upl.co.ug/table/' },
  { id: '4974', name: 'Ghanaian Premier League', short: 'GPL', sport: 'football', region: 'west', country: 'Ghana', featured: true, expectedTeamsBySeason: { '2026-2027': 18 }, officialTable: 'https://gpl.com.gh/' },
  { id: '4829', name: 'Egyptian Premier League', short: 'EPL', sport: 'football', region: 'north', country: 'Egypt', featured: true, expectedTeamsBySeason: { '2026-2027': 20 } },
  { id: '4520', name: 'Moroccan Championship', short: 'Botola', sport: 'football', region: 'north', country: 'Morocco', expectedTeamsBySeason: { '2026-2027': 16 } },
  { id: '4802', name: 'South African Premier Soccer League', short: 'PSL', sport: 'football', region: 'south', country: 'South Africa', featured: true, expectedTeamsBySeason: { '2026-2027': 16 } },
  { id: '4720', name: 'CAF Champions League', short: 'CAF CL', sport: 'football', region: 'continental', country: 'Africa', featured: true, expectedTeamsBySeason: { '2026-2027': 16 }, standingsFormat: 'groups' },
];

export const SPORTS = [
  { id: 'football', label: 'Football', apiName: 'Soccer', color: '#1F7A3A', hours: 2.2 },
];
export const sportById = (id) => SPORTS.find((sport) => sport.id === id) || SPORTS[0];
export const sportFromApi = () => 'football';

export const REGIONS = [
  { id: 'all', label: 'All Africa' },
  { id: 'east', label: 'East Africa' },
  { id: 'west', label: 'West Africa' },
  { id: 'north', label: 'North Africa' },
  { id: 'south', label: 'Southern Africa' },
  { id: 'continental', label: 'Continental' },
];

export const regionForLeague = (id) => LEAGUES.find((league) => league.id === String(id))?.region;
export const leagueById = (id) => LEAGUES.find((league) => league.id === String(id));
