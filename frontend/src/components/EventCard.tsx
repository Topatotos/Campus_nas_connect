import { Link } from 'react-router-dom';
import type { EnrichedEvent } from '../types/campus';
import { EventImage } from './EventImage';

interface EventCardProps {
  event: EnrichedEvent;
}

export function EventCard({ event }: EventCardProps) {
  const isClosed = event.status !== 'open';
  const isFull = event.seats_left <= 0;
  const badgeTone =
    isClosed || isFull
      ? 'bg-coral-container text-on-coral-container'
      : 'bg-primary-container text-on-primary-container';

  const badgeText = isClosed
    ? 'Closed'
    : isFull
      ? 'Event full'
      : `${event.seats_left} ${event.seats_left === 1 ? 'seat' : 'seats'} left`;

  return (
    <article className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden flex flex-col justify-between h-full transition-shadow duration-state-change ease-state-change hover:shadow-md">
      <div>
        <EventImage
          src={event.imageUrl}
          alt={`${event.title} illustration`}
          category={event.category}
          className="w-full h-44"
        />
        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">{event.title}</h2>
            <span
              role="status"
              className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0 ${badgeTone}`}
            >
              <span className="font-mono text-label-sm">{badgeText}</span>
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm text-on-surface-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                calendar_today
              </span>
              <span className="font-body text-body-md">{event.dateLabel}</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                location_on
              </span>
              <span className="font-body text-body-md">{event.location}</span>
            </div>
          </div>
        </div>
      </div>

      <footer className="px-gutter-lg pb-gutter-lg pt-gutter-sm">
        <Link
          to={`/events/${event.id}`}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">View Details</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </footer>
    </article>
  );
}
