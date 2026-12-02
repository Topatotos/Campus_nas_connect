import type { CampusUser } from '../types/campus';

export const CAMPUS_USERS: CampusUser[] = [
  {
    id: '22222222-2222-2222-2222-222222222222',
    email: 'student1@campus.edu',
    role: 'student',
    label: 'Student 1',
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    email: 'student2@campus.edu',
    role: 'student',
    label: 'Student 2',
  },
  {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'organizer@campus.edu',
    role: 'organizer',
    label: 'Organizer',
  },
];

export const DEFAULT_USER: CampusUser = CAMPUS_USERS[0];
