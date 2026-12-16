import { getAllEvents, IS_PREMIUM } from '@/lib/sportsdb';
import ScheduleClient from '@/components/ScheduleClient';

export const revalidate = 60;
export const metadata = { title: 'African football scores', description: 'African league fixtures and results, organized by date and region. Live-score availability depends on the data feed.' };

export default async function SchedulePage() {
  const events = await getAllEvents();
  return <ScheduleClient initial={events} liveAvailable={IS_PREMIUM} />;
}
