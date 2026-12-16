import { getAllEvents, IS_PREMIUM } from '@/lib/sportsdb';

export const revalidate = 60;

export async function GET() {
  const events = await getAllEvents();
  return Response.json({ events, premium: IS_PREMIUM, updatedAt: new Date().toISOString() }, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
  });
}
