'use client';
import { useState } from 'react';
import { regionForLeague } from '@/lib/leagues';
import { useTimeZone, useNow } from '@/lib/time';
import { RegionPills } from './ui';
import { HighlightCard } from './HomeClient';

export default function HighlightsClient({ events }) {
  const tz = useTimeZone();
  const now = useNow();
  const [region, setRegion] = useState('all');
  const list = events.filter((e) => region === 'all' || regionForLeague(e.leagueId) === region);
  return (
    <>
      <div className="section-head"><h1 className="h1">African football highlights</h1><span className="muted small">Official videos from African leagues and clubs</span></div>
      <RegionPills value={region} onChange={setRegion} />
      {list.length
        ? <div className="grid-cards">{list.map((e) => <HighlightCard key={e.id} e={e} tz={tz} now={now} />)}</div>
        : <div className="empty"><strong>No highlights yet</strong>Highlights appear here once leagues publish them, usually within a day of the final whistle.</div>}
    </>
  );
}
