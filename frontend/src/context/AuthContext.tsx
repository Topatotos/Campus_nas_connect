import { createContext, useContext, useState, type ReactNode } from 'react';
import { CAMPUS_USERS, DEFAULT_USER } from '../data/users';
import type { CampusUser } from '../types/campus';

const STORAGE_KEY = 'campusconnect_active_user_id';

interface AuthContextValue {
  currentUser: CampusUser;
  users: CampusUser[];
  setCurrentUserById: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CampusUser>(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    return CAMPUS_USERS.find((user) => user.id === savedId) ?? DEFAULT_USER;
  });

  function setCurrentUserById(id: string) {
    const match = CAMPUS_USERS.find((user) => user.id === id);
    if (match) {
      localStorage.setItem(STORAGE_KEY, match.id);
      setCurrentUser(match);
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, users: CAMPUS_USERS, setCurrentUserById }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
