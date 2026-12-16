import { notFound } from 'next/navigation';
import { getEvent, getAllEvents } from '@/lib/sportsdb';
import { whereToWatch } from '@/lib/broadcasters';
import MatchClient from '@/components/MatchClient';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const [lookedUp, all] = await Promise.all([getEvent(id), getAllEvents()]);
  const e = lookedUp || all.find((event) => String(event.id) === String(id));
  if (!e) return { title: 'Match not found' };
  const score = e.hs !== null ? ` ${e.hs}–${e.as}` : '';
  return {
    title: `${e.home} v ${e.away}${score}`,
    description: `${e.league}: ${e.home} v ${e.away}. Live score, kick-off time${e.video ? ' and official highlights' : ''}.`,
    openGraph: e.video ? { images: [`https://i.ytimg.com/vi/${e.video}/hqdefault.jpg`] } : undefined,
  };
}

export default async function MatchPage({ params }) {
  const { id } = await params;
  const [lookedUp, all] = await Promise.all([getEvent(id), getAllEvents()]);
  const scheduled = all.find((match) => String(match.id) === String(id));
  const event = lookedUp && scheduled ? {
    ...scheduled,
    ...lookedUp,
    goals: lookedUp.goals?.length ? lookedUp.goals : scheduled.goals,
    lineup: lookedUp.lineup?.length ? lookedUp.lineup : scheduled.lineup,
  } : lookedUp || scheduled;
  if (!event) notFound();
  const related = all.filter((e) => e.leagueId === event.leagueId && e.id !== event.id)
    .sort((a, b) => Math.abs(new Date(a.start) - new Date(event.start)) - Math.abs(new Date(b.start) - new Date(event.start)))
    .slice(0, 6);
  return <MatchClient initial={event} related={related} broadcasters={whereToWatch(event.leagueId)} />;
}
