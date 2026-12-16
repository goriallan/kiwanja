import { getEvent } from '@/lib/sportsdb';

export async function GET(_req, { params }) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ event }, { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } });
}
