import { getAllEvents } from '@/lib/sportsdb';
import HighlightsClient from '@/components/HighlightsClient';

export const revalidate = 300;
export const metadata = { title: 'Highlights', description: 'Official match highlights for football, basketball, rugby and cricket.' };

export default async function HighlightsPage() {
  const events = (await getAllEvents()).filter((e) => e.video).reverse();
  return <HighlightsClient events={events} />;
}
