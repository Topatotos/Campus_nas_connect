import type {
  BackendEventDetail,
  EnrichedEvent,
  EventAttendeeItem,
  EventStatus,
  MyRegistrationItem,
  RegistrationResult,
} from '../types/campus';
import { enrichEvent } from '../data/eventMetadata';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body?.detail) {
        detail = body.detail;
      }
    } catch {
      // keep default status message
    }
    throw new ApiError(response.status, detail);
  }

  return (await response.json()) as T;
}

export async function fetchEventsWithDetails(search?: string): Promise<EnrichedEvent[]> {
  const query = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  const list = await requestJson<BackendEventDetail[]>(`/api/events${query}`);

  return list.map((item) =>
    enrichEvent({
      ...item,
      booked_seats: item.booked_seats ?? 0,
      seats_left: item.seats_left ?? item.capacity,
    })
  );
}

export async function fetchEventDetail(eventId: string): Promise<EnrichedEvent> {
  const detail = await requestJson<BackendEventDetail>(`/api/events/${eventId}`);
  return enrichEvent(detail);
}

export async function createEvent(
  payload: { title: string; capacity: number; status?: EventStatus },
  userId: string
): Promise<BackendEventDetail> {
  return requestJson<BackendEventDetail>('/api/events', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify(payload),
  });
}

export async function updateEventStatus(
  eventId: string,
  status: EventStatus,
  userId: string
): Promise<EnrichedEvent> {
  const updated = await requestJson<BackendEventDetail>(`/api/events/${eventId}/status`, {
    method: 'PATCH',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({ status }),
  });
  return enrichEvent(updated);
}

export async function registerForEvent(
  eventId: string,
  userId: string
): Promise<RegistrationResult> {
  return requestJson<RegistrationResult>('/api/registrations', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({ event_id: eventId }),
  });
}

export async function cancelRegistration(
  eventId: string,
  userId: string
): Promise<{ status: 'CANCELLED'; event_id: string }> {
  return requestJson<{ status: 'CANCELLED'; event_id: string }>(`/api/registrations/${eventId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Id': userId,
    },
  });
}

export async function fetchMyRegistrations(userId: string): Promise<MyRegistrationItem[]> {
  return requestJson<MyRegistrationItem[]>('/api/me/registrations', {
    headers: {
      'X-User-Id': userId,
    },
  });
}

export async function fetchEventAttendees(
  eventId: string,
  userId: string
): Promise<EventAttendeeItem[]> {
  return requestJson<EventAttendeeItem[]>(`/api/events/${eventId}/registrations`, {
    headers: {
      'X-User-Id': userId,
    },
  });
}
