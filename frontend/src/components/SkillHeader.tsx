import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ActiveTab = 'tickets' | 'bookings' | 'offers' | 'help' | null;

type Props = {
  active?: ActiveTab;
  rightSlot?: ReactNode;
};

export default function SkillHeader({ active = null, rightSlot }: Props) {
  const navClass = (tab: ActiveTab) =>
    tab === active ? 'text-white' : 'text-sky-100 hover:text-white';

  return (
    <header className="border-b border-sky-700 bg-sky-700 text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-lg font-bold tracking-tight">
            SkillTrackr
          </Link>
          <nav className="hidden items-center gap-6 text-sm sm:flex">
            <Link to="/search" className={navClass('tickets')}>
              Skill Paths
            </Link>
            <Link to="/skills" className={navClass('tickets')}>
              Skills
            </Link>
            <Link to="/dashboard" className={navClass('bookings')}>
              My Growth
            </Link>
            <Link to="/career/projection" className={navClass('offers')}>
              Projection
            </Link>
            <span className={navClass('help')}>Mentorship</span>
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">{rightSlot}</div>
      </div>
    </header>
  );
}
