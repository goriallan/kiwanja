import { getAllEvents } from '@/lib/sportsdb';
import ScheduleClient from '@/components/ScheduleClient';

export const revalidate = 60;
export const metadata = { title: 'Schedule & scores', description: 'Fixtures, live scores and results for football, basketball, rugby and cricket.' };

export default async function SchedulePage() {
  const events = await getAllEvents();
  return <ScheduleClient initial={events} />;
}
