import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EventImage } from '../components/EventImage';
import { useAuth } from '../context/AuthContext';
import {
  ApiError,
  cancelRegistration,
  fetchEventAttendees,
  fetchEventDetail,
  fetchMyRegistrations,
  registerForEvent,
  updateEventStatus,
} from '../services/api';
import type { EnrichedEvent, EventAttendeeItem } from '../types/campus';

export function EventDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [event, setEvent] = useState<EnrichedEvent | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [attendees, setAttendees] = useState<EventAttendeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    setLoadError(null);
    setActionError(null);

    try {
      const [detail, myRegs] = await Promise.all([
        fetchEventDetail(eventId),
        fetchMyRegistrations(currentUser.id).catch(() => []),
      ]);

      setEvent(detail);
      setIsRegistered(myRegs.some((reg) => reg.events?.id === eventId));

      if (detail.organizer_id === currentUser.id) {
        const list = await fetchEventAttendees(eventId, currentUser.id).catch(() => []);
        setAttendees(list);
      } else {
        setAttendees([]);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [eventId, currentUser.id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleRegister() {
    if (!event || submitting) return;
    setSubmitting(true);
    setActionError(null);

    try {
      await registerForEvent(event.id, currentUser.id);
      navigate('/registrations', {
        state: {
          confirmedEvent: event,
        },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.detail === 'DUPLICATE_REGISTRATION') {
          setIsRegistered(true);
          setActionError('You are already registered for this event.');
        } else if (err.detail === 'EVENT_FULL') {
          setActionError('Registration is full. No seats remaining.');
          void loadData();
        } else {
          setActionError(err.detail);
        }
      } else {
        setActionError('Registration failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelRegistration() {
    if (!event || submitting) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await cancelRegistration(event.id, currentUser.id);
      await loadData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to cancel registration.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus() {
    if (!event || submitting) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const nextStatus = event.status === 'open' ? 'closed' : 'open';
      const updated = await updateEventStatus(event.id, nextStatus, currentUser.id);
      setEvent(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update event status.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="h-5 w-48 rounded bg-surface-container-low animate-pulse" />
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm animate-pulse">
          <div className="h-56 sm:h-72 bg-surface-container-low" />
          <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
            <div className="h-9 w-2/3 rounded bg-surface-container-low" />
            <div className="h-6 w-1/2 rounded bg-surface-container-low" />
            <div className="h-20 w-full rounded bg-surface-container-low" />
          </div>
        </div>
      </main>
    );
  }

  if (loadError || !event) {
    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        <Link
          to="/"
          className="inline-flex items-center gap-gutter-xs text-on-surface-variant hover:text-primary font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          Back to Explore Events
        </Link>
        <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-coral-container text-on-coral-container">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md">Event unavailable</span>
          </span>
          <p className="font-body text-body-md text-on-surface-variant">
            {loadError ?? 'We could not find that campus event.'}
          </p>
        </div>
      </main>
    );
  }

  const isClosed = event.status !== 'open';
  const isFull = event.seats_left <= 0;
  const isOrganizerOwner = event.organizer_id === currentUser.id;

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
      <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm text-on-surface-variant">
        <Link
          to="/"
          className="hover:text-primary transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">Explore Events</span>
        </Link>
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          chevron_right
        </span>
        <span className="font-label text-label-lg text-on-surface" aria-current="page">
          {event.title}
        </span>
      </nav>

      <article className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
        <EventImage
          src={event.imageUrl}
          alt={`${event.title} campus workshop banner`}
          category={event.category}
          className="w-full h-56 sm:h-72"
        />

        <div className="p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-md">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-outline-variant bg-surface-container-low text-on-surface">
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  calendar_today
                </span>
                <span className="font-label text-label-md tabular-nums">
                  {event.shortDateLabel}
                </span>
              </span>

              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-outline-variant bg-surface-container-low text-on-surface">
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  schedule
                </span>
                <span className="font-label text-label-md tabular-nums">{event.timeLabel}</span>
              </span>

              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-outline-variant bg-surface-container-low text-on-surface">
                <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                  location_on
                </span>
                <span className="font-label text-label-md">{event.location}</span>
              </span>

              <span
                role="status"
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full tabular-nums ${
                  isFull || isClosed
                    ? 'bg-coral-container text-on-coral-container'
                    : 'bg-primary-container text-on-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  group
                </span>
                <span className="font-mono text-label-md">
                  {event.seats_left} {event.seats_left === 1 ? 'seat' : 'seats'} left
                </span>
              </span>
            </div>
          </header>

          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
            {event.description}
          </p>

          <hr className="border-outline-variant" />

          <section aria-label="Event Registration" className="flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-md text-on-surface">Seat Availability</h2>
                <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {event.booked_seats} of {event.capacity} seats reserved · Signed in as{' '}
                  <span className="font-label text-on-surface">{currentUser.email}</span>
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-gutter-sm shrink-0">
                {isRegistered ? (
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded border-2 border-success bg-success-container text-on-success-container">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        check
                      </span>
                      <span className="font-label text-label-lg">Registered</span>
                    </span>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleCancelRegistration()}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[44px] rounded border border-outline-variant bg-surface-container-lowest text-on-coral-container hover:bg-coral-container/40 disabled:opacity-60 transition-colors duration-state-change"
                    >
                      <span className="font-label text-label-lg">
                        {submitting ? 'Cancelling...' : 'Cancel Seat'}
                      </span>
                    </button>
                  </div>
                ) : isClosed || isFull ? (
                  <div className="flex flex-col items-start sm:items-end gap-gutter-sm">
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-disabled text-on-disabled cursor-not-allowed"
                    >
                      <span className="font-label text-label-lg">
                        {isClosed ? 'Registration Closed' : 'Event Full'}
                      </span>
                    </button>
                    <span
                      role="status"
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-coral-container text-on-coral-container"
                    >
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        error
                      </span>
                      <span className="font-label text-label-md">
                        {isClosed ? 'Event is closed for registration' : 'Registration is full'}
                      </span>
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRegister()}
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
                  >
                    <span className="font-label text-label-lg">
                      {submitting ? 'Registering...' : 'Register Now'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {actionError && (
              <div
                role="alert"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-coral-container text-on-coral-container self-start"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  error
                </span>
                <span className="font-label text-label-md">{actionError}</span>
              </div>
            )}
          </section>

          {isOrganizerOwner && (
            <>
              <hr className="border-outline-variant" />
              <section aria-label="Organizer Controls & Attendee Roster" className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <h2 className="font-headline text-title-md text-on-surface">
                      Organizer Controls &amp; Attendees
                    </h2>
                    <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                      {attendees.length} {attendees.length === 1 ? 'attendee' : 'attendees'}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleToggleStatus()}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface font-label text-label-md transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {event.status === 'open' ? 'lock' : 'lock_open'}
                    </span>
                    {event.status === 'open' ? 'Close Registration' : 'Reopen Registration'}
                  </button>
                </div>

                {attendees.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant">
                    No students have registered for this event yet.
                  </p>
                ) : (
                  <div className="rounded-md border border-outline-variant divide-y divide-outline-variant overflow-hidden">
                    {attendees.map((att) => (
                      <div
                        key={att.id}
                        className="px-gutter-md py-gutter-sm bg-surface flex items-center justify-between gap-gutter-md"
                      >
                        <div className="flex items-center gap-gutter-sm">
                          <span className="material-symbols-outlined text-title-md text-primary">
                            person
                          </span>
                          <span className="font-label text-label-md text-on-surface">
                            {att.users?.email ?? 'Unknown student'}
                          </span>
                        </div>
                        <span className="font-mono text-label-sm text-on-surface-variant">
                          {new Date(att.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </article>
    </main>
  );
}
