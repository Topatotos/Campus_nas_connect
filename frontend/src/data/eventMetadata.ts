import type { BackendEventDetail, EnrichedEvent, EventCategory } from '../types/campus';

export interface EventDisplayMeta {
  category: EventCategory;
  dateLabel: string;
  shortDateLabel: string;
  timeLabel: string;
  location: string;
  description: string;
  imageUrl: string;
}

const CUSTOM_META_STORAGE_KEY = 'campusconnect_custom_event_meta';

const KNOWN_EVENT_META_BY_ID: Record<string, EventDisplayMeta> = {
  '550e8400-e29b-41d4-a716-446655440000': {
    category: 'AI',
    dateLabel: 'Apr 12, 2025',
    shortDateLabel: '12 Apr',
    timeLabel: '5:00 PM',
    location: 'Main Seminar Hall',
    description:
      'Join fellow student builders for an evening of hands-on AI prototyping at Main Campus. Teams will work with open-weight language models, vector search, and rapid UI tooling to ship a working campus utility in three hours, with pizza and mentor office hours provided.',
    imageUrl: '/images/ai-build-night.jpg',
  },
  '550e8400-e29b-41d4-a716-446655440001': {
    category: 'Robotics',
    dateLabel: 'Apr 15, 2025',
    shortDateLabel: '15 Apr',
    timeLabel: '4:00 PM',
    location: 'Robotics Arena',
    description:
      'Team up in the Robotics Arena to wire sensors, calibrate PID flight and rover controllers, and navigate an autonomous obstacle course in a fast-paced evening sprint. Hardware kits and lab mentors will be on site.',
    imageUrl: '/images/robotics-sprint.jpg',
  },
  '550e8400-e29b-41d4-a716-446655440002': {
    category: 'Open Source',
    dateLabel: 'Apr 18, 2025',
    shortDateLabel: '18 Apr',
    timeLabel: '2:00 PM',
    location: 'Engineering Commons',
    description:
      'Bring your laptop and ship your first pull requests to campus and community open-source projects. Maintainers will walk through issue triage, test suites, and code review etiquette.',
    imageUrl: '/images/open-source-jam.jpg',
  },
  '550e8400-e29b-41d4-a716-446655440003': {
    category: 'AI',
    dateLabel: 'Apr 22, 2025',
    shortDateLabel: '22 Apr',
    timeLabel: '4:30 PM',
    location: 'CS Auditorium 204',
    description:
      'Dive deep into tool-calling, multi-step planning, and evaluation harnesses for LLM agents. Build a live research and campus assistant from scratch using structured outputs and real APIs.',
    imageUrl: '/images/llm-agents-workshop.jpg',
  },
  '550e8400-e29b-41d4-a716-446655440004': {
    category: 'Robotics',
    dateLabel: 'Apr 25, 2025',
    shortDateLabel: '25 Apr',
    timeLabel: '3:30 PM',
    location: 'Innovation Lab',
    description:
      'Get hands-on with indoor LiDAR SLAM, optical flow stabilization, and autonomous waypoint navigation on campus quadcopter testbeds inside the netted flight cage.',
    imageUrl: '/images/autonomous-drone-lab.jpg',
  },
  '550e8400-e29b-41d4-a716-446655440005': {
    category: 'Open Source',
    dateLabel: 'Apr 29, 2025',
    shortDateLabel: '29 Apr',
    timeLabel: '6:00 PM',
    location: 'Library Tech Hub',
    description:
      'Explore process scheduling, virtual memory, and writing your first kernel module in a collaborative study jam led by senior systems students and open-source contributors.',
    imageUrl: '/images/linux-kernel-jam.jpg',
  },
};

export const FALLBACK_IMAGE_BY_CATEGORY: Record<EventCategory, string> = {
  AI: '/images/llm-agents-workshop.jpg',
  Robotics: '/images/autonomous-drone-lab.jpg',
  'Open Source': '/images/open-source-jam.jpg',
  Workshop: '/images/ai-build-night.jpg',
};

function inferCategory(title: string): EventCategory {
  const lower = title.toLowerCase();
  if (lower.includes('ai') || lower.includes('llm') || lower.includes('ml') || lower.includes('agent')) {
    return 'AI';
  }
  if (lower.includes('robot') || lower.includes('drone') || lower.includes('kinematic')) {
    return 'Robotics';
  }
  if (lower.includes('open source') || lower.includes('linux') || lower.includes('kernel') || lower.includes('git')) {
    return 'Open Source';
  }
  return 'Workshop';
}

function loadCustomMetaMap(): Record<string, EventDisplayMeta> {
  try {
    const raw = localStorage.getItem(CUSTOM_META_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, EventDisplayMeta>) : {};
  } catch {
    return {};
  }
}

export function saveCustomEventMeta(eventId: string, meta: Omit<EventDisplayMeta, 'imageUrl'>): void {
  const current = loadCustomMetaMap();
  current[eventId] = {
    ...meta,
    imageUrl: FALLBACK_IMAGE_BY_CATEGORY[meta.category],
  };
  try {
    localStorage.setItem(CUSTOM_META_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota errors
  }
}

export function enrichEvent(event: BackendEventDetail): EnrichedEvent {
  const known = KNOWN_EVENT_META_BY_ID[event.id];
  if (known) {
    return {
      ...event,
      ...known,
    };
  }

  const custom = loadCustomMetaMap()[event.id];
  if (custom) {
    return {
      ...event,
      ...custom,
    };
  }

  const category = inferCategory(event.title);
  return {
    ...event,
    category,
    dateLabel: 'May 2, 2025',
    shortDateLabel: '2 May',
    timeLabel: '5:00 PM',
    location: 'Main Campus',
    description: `Join fellow students at ${event.title} for collaborative learning, hands-on sessions, and campus networking. Reserve your seat before capacity fills up.`,
    imageUrl: FALLBACK_IMAGE_BY_CATEGORY[category],
  };
}
