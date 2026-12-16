import { getAllEvents, IS_PREMIUM } from '@/lib/sportsdb';
import ScheduleClient from '@/components/ScheduleClient';

export const revalidate = 60;
export const metadata = { title: 'African football scores', description: 'African league fixtures, live scores and recent results, organized by date and region.' };

export default async function SchedulePage() {
  const events = await getAllEvents();
  return <ScheduleClient initial={events} liveAvailable={IS_PREMIUM} />;
}
