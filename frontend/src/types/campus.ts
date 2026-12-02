export type UserRole = 'student' | 'organizer' | 'admin';

export interface CampusUser {
  id: string;
  email: string;
  role: UserRole;
  label: string;
}

export type EventStatus = 'open' | 'closed';

export type EventCategory = 'AI' | 'Robotics' | 'Open Source' | 'Workshop';

export interface BackendEvent {
  id: string;
  organizer_id: string;
  title: string;
  capacity: number;
  status: EventStatus;
}

export interface BackendEventDetail extends BackendEvent {
  booked_seats: number;
  seats_left: number;
}

export interface EnrichedEvent extends BackendEventDetail {
  category: EventCategory;
  dateLabel: string;
  shortDateLabel: string;
  timeLabel: string;
  location: string;
  description: string;
  imageUrl: string;
}

export interface RegistrationResult {
  id: string;
  event_id: string;
  status: 'REGISTERED';
}

export interface MyRegistrationItem {
  id: string;
  created_at: string;
  events: {
    id: string;
    title: string;
    capacity: number;
    status: EventStatus;
  } | null;
}

export interface EventAttendeeItem {
  id: string;
  created_at: string;
  users: {
    id: string;
    email: string;
    role: UserRole;
  } | null;
}
