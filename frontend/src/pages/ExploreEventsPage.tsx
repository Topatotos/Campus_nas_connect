import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreateEventModal } from '../components/CreateEventModal';
import { EventCard } from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { fetchEventsWithDetails } from '../services/api';
import type { EnrichedEvent } from '../types/campus';

const CATEGORIES = ['All', 'AI', 'Robotics', 'Open Source'] as const;
type FilterCategory = (typeof CATEGORIES)[number];

export function ExploreEventsPage() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EnrichedEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEventsWithDetails();
      setEvents(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the CampusConnect server. Make sure the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      const matchesCategory = activeCategory === 'All' || event.category === activeCategory;
      const matchesQuery =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [events, searchQuery, activeCategory]);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance max-w-2xl">
            Find your next campus experience.
          </h1>

          {currentUser.role === 'organizer' && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Create Event</span>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <form
            role="search"
            className="relative flex items-center w-full md:max-w-md"
            onSubmit={(e) => e.preventDefault()}
          >
            <span
              className="material-symbols-outlined text-title-lg text-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="event-search"
              type="search"
              aria-label="Search events"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-gutter-md py-gutter-sm min-h-[44px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
            />
          </form>

          <div
            role="group"
            aria-label="Filter events by category"
            className="flex flex-wrap items-center gap-gutter-sm"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={
                    isSelected
                      ? 'inline-flex items-center px-gutter-md py-gutter-sm rounded-full bg-primary text-on-primary transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                      : 'inline-flex items-center px-gutter-md py-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                  }
                >
                  <span className="font-label text-label-md">{category}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Campus Events Catalog">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden h-[360px] animate-pulse"
              >
                <div className="h-44 bg-surface-container-low" />
                <div className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="h-6 w-2/3 rounded bg-surface-container-low" />
                  <div className="h-4 w-1/2 rounded bg-surface-container-low" />
                  <div className="h-4 w-1/3 rounded bg-surface-container-low" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-coral-container text-on-coral-container">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <span className="font-label text-label-md">Failed to load events</span>
            </span>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">{error}</p>
            <button
              type="button"
              onClick={() => void loadEvents()}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Try Again</span>
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <span className="material-symbols-outlined text-display-lg text-on-surface-variant">
              event_busy
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">No matching events</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Try clearing your search or choosing another category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm min-h-[40px] rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
            >
              <span className="font-label text-label-lg">Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {showCreateModal && (
        <CreateEventModal
          organizerId={currentUser.id}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => void loadEvents()}
        />
      )}
    </main>
  );
}
