import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { currentUser, users, setCurrentUserById } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'inline-flex items-center px-gutter-md py-gutter-sm rounded bg-primary-container text-on-primary-container transition-colors duration-state-change ease-state-change'
      : 'inline-flex items-center px-gutter-md py-gutter-sm rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-state-change ease-state-change';

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'px-gutter-md py-gutter-xs rounded bg-primary-container text-on-primary-container'
      : 'px-gutter-md py-gutter-xs rounded text-on-surface-variant hover:text-on-surface';

  return (
    <header className="sticky top-0 z-30 w-full bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
        <Link
          to="/"
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              hub
            </span>
          </span>
          <span className="font-headline text-headline-md text-on-surface tracking-tight">
            CampusConnect
          </span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-lg">
          <NavLink to="/" end className={navLinkClass}>
            <span className="font-label text-label-lg">Explore Events</span>
          </NavLink>
          <NavLink to="/registrations" className={navLinkClass}>
            <span className="font-label text-label-lg">My Registrations</span>
          </NavLink>
        </nav>

        <div className="relative flex items-center gap-gutter-sm shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            title="Switch active campus account"
            className="inline-flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-md py-gutter-xs rounded-full border border-outline-variant bg-surface-container-low text-on-surface hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {currentUser.role === 'organizer' ? 'badge' : 'person'}
              </span>
            </span>
            <span className="font-label text-label-md text-on-surface hidden sm:inline">
              {currentUser.email}
            </span>
            <span
              className="material-symbols-outlined text-title-md text-on-surface-variant"
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>

          {menuOpen && (
            <div
              role="listbox"
              aria-label="Switch test account"
              className="absolute right-0 top-full mt-2 w-64 rounded-md border border-outline-variant bg-surface-container-lowest shadow-md py-1 z-40"
            >
              <div className="px-gutter-md py-gutter-xs border-b border-outline-variant">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Active Campus Account
                </span>
              </div>
              {users.map((user) => {
                const selected = user.id === currentUser.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setCurrentUserById(user.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full text-left px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm hover:bg-surface-container-low transition-colors duration-state-change ${
                      selected ? 'bg-primary-container/40 text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-label text-label-md">{user.email}</span>
                      <span className="font-body text-body-md text-on-surface-variant capitalize">
                        {user.label} ({user.role})
                      </span>
                    </div>
                    {selected && (
                      <span
                        className="material-symbols-outlined text-title-md text-primary"
                        aria-hidden="true"
                      >
                        check
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center gap-gutter-sm px-gutter-md pb-gutter-sm"
      >
        <NavLink to="/" end className={mobileNavClass}>
          <span className="font-label text-label-md">Explore Events</span>
        </NavLink>
        <NavLink to="/registrations" className={mobileNavClass}>
          <span className="font-label text-label-md">My Registrations</span>
        </NavLink>
      </nav>
    </header>
  );
}
