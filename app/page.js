import { getAllEvents, IS_PREMIUM } from '@/lib/sportsdb';
import HomeClient from '@/components/HomeClient';

export const revalidate = 60;
export const metadata = { title: 'African football', description: 'Follow African football with local league fixtures, scores, results and official highlights.' };

export default async function HomePage() {
  const events = await getAllEvents();
  return <HomeClient initial={events} liveAvailable={IS_PREMIUM} />;
}
