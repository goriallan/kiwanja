import { getAllEvents } from '@/lib/sportsdb';
import HighlightsClient from '@/components/HighlightsClient';

export const revalidate = 300;
export const metadata = { title: 'African football highlights', description: 'Watch official highlights from African football leagues and clubs.' };

export default async function HighlightsPage() {
  const events = (await getAllEvents()).filter((e) => e.video).reverse();
  return <HighlightsClient events={events} />;
}
