// "Where to watch" links shown on live and upcoming match pages, by TheSportsDB league ID.
// Kiwanja does not stream matches itself. Add the official, licensed broadcasters for your
// audience here (rights differ by country and season, so check before adding).
//
// Example:
// '4328': [{ name: 'Official broadcaster name', url: 'https://broadcaster.example/premier-league' }],
export const BROADCASTERS = {};

export const whereToWatch = (leagueId) => BROADCASTERS[String(leagueId)] || [];
