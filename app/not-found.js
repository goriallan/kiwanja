import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="empty">
      <strong>We couldn’t find that page</strong>
      The match may have been moved or removed. <Link href="/schedule">Go to the schedule</Link>.
    </div>
  );
}
