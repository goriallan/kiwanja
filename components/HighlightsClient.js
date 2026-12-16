'use client';
import { useState } from 'react';
import { useTimeZone, useNow } from '@/lib/time';
import { SportPills } from './ui';
import { HighlightCard } from './HomeClient';

export default function HighlightsClient({ events }) {
  const tz = useTimeZone();
  const now = useNow();
  const [sport, setSport] = useState('all');
  const list = events.filter((e) => sport === 'all' || e.sport === sport);
  return (
    <>
      <div className="section-head"><h1 className="h1">Highlights</h1><span className="muted small">Official videos from leagues and clubs</span></div>
      <SportPills value={sport} onChange={setSport} />
      {list.length
        ? <div className="grid-cards">{list.map((e) => <HighlightCard key={e.id} e={e} tz={tz} now={now} />)}</div>
        : <div className="empty"><strong>No highlights yet</strong>Highlights appear here once leagues publish them, usually within a day of the final whistle.</div>}
    </>
  );
}
