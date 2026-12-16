import { notFound } from 'next/navigation';
import { getCompetitionData } from '@/lib/sportsdb';
import { leagueById } from '@/lib/leagues';
import CompetitionClient from '@/components/CompetitionClient';

export const revalidate = 900;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const league = leagueById(id);
  return league ? {
    title: `${league.name} · fixtures, table and stats`,
    description: `${league.name} full season fixtures, results, standings and competition statistics.`,
  } : { title: 'Competition not found' };
}

export default async function CompetitionPage({ params, searchParams }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const data = await getCompetitionData(id, query?.season);
  if (!data) notFound();
  return <CompetitionClient data={data} />;
}
