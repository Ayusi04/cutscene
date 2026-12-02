import React from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  FolderHeart,
  Grid,
  Layers,
  Search,
  User,
} from 'lucide-react';
import { NavPage } from '../types/cutscene';

interface NavbarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenSearch: () => void;
}

const DESKTOP_LINKS: { id: NavPage; label: string }[] = [
  { id: 'home', label: 'Discover' },
  { id: 'discover', label: 'Categories' },
  { id: 'frame-lab', label: 'Collections' },
  { id: 'my-studio', label: 'My Creations' },
];

const MOBILE_LINKS: {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Discover', icon: Compass },
  { id: 'discover', label: 'Categories', icon: Grid },
  { id: 'frame-lab', label: 'Collections', icon: Layers },
  { id: 'my-studio', label: 'Creations', icon: FolderHeart },
  { id: 'profile', label: 'Profile', icon: User },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  onOpenSearch,
}) => {
  const handleNavClick = (id: NavPage) => {
    if (id === 'home' && activePage === 'home') {
      const el = document.getElementById('discover-gallery');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Minimal Floating Translucent Ivory Navigation */}
      <header className="sticky top-3 z-40 hidden md:block px-6 pointer-events-none">
        <div className="max-w-[1280px] mx-auto h-14 px-5 rounded-2xl bg-[#FAF4F0]/80 backdrop-blur-xl border border-[#E8D7C9]/90 shadow-[0_10px_34px_rgba(38,27,29,0.06)] flex items-center justify-between gap-6 pointer-events-auto">
          {/* Zone 1: Cutscene Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-[0.04em] text-[#261B1D] whitespace-nowrap shrink-0 cursor-pointer flex items-baseline gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/40 rounded"
          >
            <span>Cutscene</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#572632] mb-0.5" />
          </button>

          {/* Zone 2: Minimal Editorial Links */}
          <nav aria-label="Main navigation" className="flex items-center gap-7 lg:gap-9">
            {DESKTOP_LINKS.map((link) => {
              const isActive =
                activePage === link.id ||
                (link.id === 'frame-lab' &&
                  (activePage === 'create' || activePage === 'scene-assistant'));
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`relative font-ui text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/35 rounded ${
                    isActive
                      ? 'text-[#572632] font-semibold'
                      : 'text-[#261B1D]/70 hover:text-[#261B1D] font-medium'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#572632] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search & Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search frames and inspiration"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF]/85 border border-[#E8D7C9] text-[#261B1D]/80 hover:text-[#261B1D] hover:border-[#C58D98] font-ui text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#572632]" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/40 ${
                activePage === 'profile'
                  ? 'bg-[#572632] text-[#FAF4F0]'
                  : 'bg-[#FFFFFF]/85 text-[#261B1D] border border-[#E8D7C9] hover:bg-[#EBC9CD]/35'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Non-Sticky Top Brand Strip */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#FAF4F0]/90 backdrop-blur-md border-b border-[#E8D7C9]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-semibold tracking-[0.04em] text-[#261B1D] whitespace-nowrap flex items-baseline gap-1"
        >
          <span>Cutscene</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#572632]" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search frames"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] font-ui text-xs font-medium cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#572632]" />
            <span>Search</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Floating Bottom Navigation Bar (56px height, <15% viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 left-3 right-3 z-50 h-14 rounded-2xl bg-[#FAF4F0]/92 backdrop-blur-xl border border-[#E8D7C9] shadow-[0_10px_30px_rgba(38,27,29,0.14)] px-1 flex items-center justify-around"
      >
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePage === item.id ||
            (item.id === 'frame-lab' &&
              (activePage === 'create' || activePage === 'scene-assistant'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1.5 rounded-xl transition-colors ${
                isActive ? 'text-[#572632]' : 'text-[#261B1D]/55'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="font-ui text-[10px] font-semibold whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
