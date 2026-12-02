import { useState, type FormEvent } from 'react';
import { saveCustomEventMeta } from '../data/eventMetadata';
import { ApiError, createEvent } from '../services/api';
import type { EventCategory } from '../types/campus';

interface CreateEventModalProps {
  organizerId: string;
  onClose: () => void;
  onCreated: () => void;
}

const CATEGORY_OPTIONS: EventCategory[] = ['AI', 'Robotics', 'Open Source', 'Workshop'];

export function CreateEventModal({ organizerId, onClose, onCreated }: CreateEventModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('AI');
  const [capacity, setCapacity] = useState('40');
  const [dateLabel, setDateLabel] = useState('May 6, 2025');
  const [timeLabel, setTimeLabel] = useState('5:00 PM');
  const [location, setLocation] = useState('Main Seminar Hall');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedCapacity = Number.parseInt(capacity, 10);
    if (!title.trim() || Number.isNaN(parsedCapacity) || parsedCapacity <= 0) {
      setError('Please enter an event title and a positive seat capacity.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await createEvent(
        {
          title: title.trim(),
          capacity: parsedCapacity,
          status: 'open',
        },
        organizerId
      );

      saveCustomEventMeta(created.id, {
        category,
        dateLabel: dateLabel.trim() || 'May 6, 2025',
        shortDateLabel: (dateLabel.trim() || '6 May').replace(', 2025', ''),
        timeLabel: timeLabel.trim() || '5:00 PM',
        location: location.trim() || 'Main Campus',
        description:
          description.trim() ||
          `Join fellow students at ${created.title} for hands-on learning and collaboration.`,
      });

      onCreated();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError('Could not create event. Please verify the backend is running.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-event-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 px-gutter-md py-gutter-lg"
    >
      <div className="w-full max-w-lg rounded-md border border-outline-variant bg-surface-container-lowest shadow-lg overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
          <h2 id="create-event-title" className="font-headline text-headline-md text-on-surface">
            Create Campus Event
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="new-event-title" className="font-label text-label-md text-on-surface">
              Event Title
            </label>
            <input
              id="new-event-title"
              type="text"
              required
              placeholder="e.g., Computer Vision Hack Night"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-event-category" className="font-label text-label-md text-on-surface">
                Category
              </label>
              <select
                id="new-event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-event-capacity" className="font-label text-label-md text-on-surface">
                Seat Capacity
              </label>
              <input
                id="new-event-capacity"
                type="number"
                min={1}
                max={5000}
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-event-date" className="font-label text-label-md text-on-surface">
                Date
              </label>
              <input
                id="new-event-date"
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-event-time" className="font-label text-label-md text-on-surface">
                Time
              </label>
              <input
                id="new-event-time"
                type="text"
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="new-event-location" className="font-label text-label-md text-on-surface">
                Location
              </label>
              <input
                id="new-event-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm min-h-[42px] rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="new-event-desc" className="font-label text-label-md text-on-surface">
              Description
            </label>
            <textarea
              id="new-event-desc"
              rows={3}
              placeholder="What will students build or learn?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-coral-container text-on-coral-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <span className="font-label text-label-md">{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm min-h-[40px] rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
            >
              {submitting ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
