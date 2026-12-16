// Leagues shown on the site. IDs are TheSportsDB league IDs (search at thesportsdb.com).
// featured: preferred for the big match at the top of the home page.
// embed: false → the league blocks its videos on other sites, so highlights open on YouTube instead.
// Keep the list to about 12 leagues on the free key: each league costs 2–3 API calls per refresh.
export const LEAGUES = [
  { id: '4745', name: 'Kenyan Premier League', short: 'KPL', sport: 'football', featured: true },
  { id: '4328', name: 'English Premier League', short: 'EPL', sport: 'football', featured: true },
  { id: '4480', name: 'UEFA Champions League', short: 'UCL', sport: 'football', featured: true },
  { id: '4335', name: 'Spanish La Liga', short: 'La Liga', sport: 'football', embed: false },
  { id: '5259', name: 'Ugandan Premier League', short: 'UPL', sport: 'football' },
  { id: '4802', name: 'South African Premier Soccer League', short: 'PSL', sport: 'football' },
  { id: '4387', name: 'NBA', short: 'NBA', sport: 'basketball', featured: true },
  { id: '4446', name: 'United Rugby Championship', short: 'URC', sport: 'rugby' },
  { id: '4414', name: 'English Premiership Rugby', short: 'Prem Rugby', sport: 'rugby' },
  { id: '4801', name: 'One Day International Series', short: 'ODI', sport: 'cricket' },
  { id: '4460', name: 'Indian Premier League', short: 'IPL', sport: 'cricket' },
];

export const SPORTS = [
  { id: 'football', label: 'Football', apiName: 'Soccer', color: '#1F7A3A', hours: 2.2 },
  { id: 'basketball', label: 'Basketball', apiName: 'Basketball', color: '#B4501C', hours: 2.8 },
  { id: 'rugby', label: 'Rugby', apiName: 'Rugby', color: '#1E4FB8', hours: 2.2 },
  { id: 'cricket', label: 'Cricket', apiName: 'Cricket', color: '#6A3FC4', hours: 8 },
];

export const sportById = (id) => SPORTS.find((s) => s.id === id) || SPORTS[0];
export const sportFromApi = (name) => (SPORTS.find((s) => s.apiName === name) || SPORTS[0]).id;
export const leagueById = (id) => LEAGUES.find((l) => l.id === String(id));
