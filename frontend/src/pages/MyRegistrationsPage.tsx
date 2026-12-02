import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { enrichEvent } from '../data/eventMetadata';
import { cancelRegistration, fetchMyRegistrations } from '../services/api';
import type { EnrichedEvent, MyRegistrationItem } from '../types/campus';

interface LocationState {
  confirmedEvent?: EnrichedEvent;
}

export function MyRegistrationsPage() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [confirmedEvent, setConfirmedEvent] = useState<EnrichedEvent | undefined>(
    state?.confirmedEvent
  );
  const [registrations, setRegistrations] = useState<MyRegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingEventId, setCancellingEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state?.confirmedEvent) {
      setConfirmedEvent(state.confirmedEvent);
    }
  }, [state?.confirmedEvent]);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyRegistrations(currentUser.id);
      setRegistrations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your registrations.');
    } finally {
      setLoading(false);
    }
  }, [currentUser.id]);

  useEffect(() => {
    void loadRegistrations();
  }, [loadRegistrations]);

  async function handleCancel(eventId: string) {
    setCancellingEventId(eventId);
    try {
      await cancelRegistration(eventId, currentUser.id);
      if (confirmedEvent?.id === eventId) {
        setConfirmedEvent(undefined);
      }
      await loadRegistrations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel registration.');
    } finally {
      setCancellingEventId(null);
    }
  }

  function scrollToList() {
    const el = document.getElementById('my-registrations');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      {confirmedEvent && (
        <section
          aria-label="Registration Confirmation"
          className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-md"
        >
          <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center">
            <span
              className="material-symbols-outlined text-display-lg"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              check_circle
            </span>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container"
          >
            <span className="font-label text-label-md">Confirmed</span>
          </span>

          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            You&apos;re Registered for {confirmedEvent.title}!
          </h1>

          <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
            A calendar invite and check-in pass have been sent to {currentUser.email} for{' '}
            {confirmedEvent.shortDateLabel} at {confirmedEvent.timeLabel} in{' '}
            {confirmedEvent.location}.
          </p>

          <div className="pt-gutter-sm">
            <button
              type="button"
              onClick={scrollToList}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Go to My Registrations</span>
            </button>
          </div>
        </section>
      )}

      <section id="my-registrations" aria-label="My Registrations" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">My Registrations</h2>
          <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
            {registrations.length} upcoming {registrations.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col gap-gutter-md">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-lg h-24 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-coral-container text-on-coral-container">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <span className="font-label text-label-md">Failed to load registrations</span>
            </span>
            <p className="font-body text-body-md text-on-surface-variant">{error}</p>
            <button
              type="button"
              onClick={() => void loadRegistrations()}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Retry</span>
            </button>
          </div>
        ) : registrations.length === 0 ? (
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-lg text-on-surface-variant">
              event_available
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">No registrations yet</h3>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              {currentUser.email} has not registered for any upcoming campus events yet.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Explore Events</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {registrations.map((reg) => {
              if (!reg.events) return null;
              const enriched = enrichEvent({
                ...reg.events,
                organizer_id: '',
                booked_seats: 0,
                seats_left: reg.events.capacity,
              });
              const isCancelling = cancellingEventId === enriched.id;

              return (
                <div
                  key={reg.id}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <Link to={`/events/${enriched.id}`} className="flex flex-col gap-gutter-xs flex-1">
                    <h3 className="font-headline text-title-lg text-on-surface hover:text-primary transition-colors">
                      {enriched.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-gutter-md text-on-surface-variant">
                      <span className="inline-flex items-center gap-gutter-xs">
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          calendar_today
                        </span>
                        <span className="font-body text-body-md">
                          {enriched.dateLabel} · {enriched.timeLabel}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-gutter-xs">
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          location_on
                        </span>
                        <span className="font-body text-body-md">{enriched.location}</span>
                      </span>
                    </div>
                  </Link>

                  <div className="flex items-center gap-gutter-sm self-start sm:self-center shrink-0">
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container"
                    >
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        check_circle
                      </span>
                      <span className="font-label text-label-md">Registered</span>
                    </span>

                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => void handleCancel(enriched.id)}
                      className="inline-flex items-center px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-coral-container hover:border-coral/40 disabled:opacity-60 font-label text-label-md transition-colors duration-state-change"
                    >
                      {isCancelling ? 'Cancelling...' : 'Cancel'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
