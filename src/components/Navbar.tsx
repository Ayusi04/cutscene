import React from 'react';
import { motion } from 'motion/react';
import { Compass, FolderHeart, Grid, Heart, Search } from 'lucide-react';
import { NavPage } from '../types/cutscene';

interface NavbarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenSearch: () => void;
  favouritesCount: number;
  creationsCount: number;
}

const DESKTOP_LINKS: { id: NavPage; label: string }[] = [
  { id: 'explore', label: 'Explore' },
  { id: 'categories', label: 'Categories' },
  { id: 'favourites', label: 'Favourites' },
  { id: 'creations', label: 'My Creations' },
];

const MOBILE_LINKS: {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'categories', label: 'Categories', icon: Grid },
  { id: 'favourites', label: 'Favourites', icon: Heart },
  { id: 'creations', label: 'Creations', icon: FolderHeart },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  onOpenSearch,
  favouritesCount,
  creationsCount,
}) => {
  const handleNavClick = (id: NavPage) => {
    if (id === 'explore' && activePage === 'explore') {
      const el = document.getElementById('explore-gallery');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Minimal Translucent Ivory Navigation */}
      <header className="sticky top-3 z-40 hidden md:block px-6 pointer-events-none">
        <div className="max-w-[1280px] mx-auto h-14 px-5 rounded-2xl bg-[#FAF4F0]/85 backdrop-blur-xl border border-[#E8D7C9]/90 shadow-[0_10px_34px_rgba(38,27,29,0.06)] flex items-center justify-between gap-6 pointer-events-auto">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="font-display text-2xl font-semibold tracking-[0.04em] text-[#261B1D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/40 rounded"
          >
            Cutscene
          </button>

          {/* Zone 2: Minimal 4-Link Navigation */}
          <nav aria-label="Main navigation" className="flex items-center gap-7 lg:gap-10">
            {DESKTOP_LINKS.map((link) => {
              const isActive = activePage === link.id;
              const badgeCount =
                link.id === 'favourites'
                  ? favouritesCount
                  : link.id === 'creations'
                  ? creationsCount
                  : 0;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`relative font-ui text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/35 rounded inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#572632] font-semibold'
                      : 'text-[#261B1D]/70 hover:text-[#261B1D] font-medium'
                  }`}
                >
                  <span>{link.label}</span>
                  {badgeCount > 0 && (
                    <span className="text-[11px] opacity-65 tabular-nums">
                      ({badgeCount})
                    </span>
                  )}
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

          {/* Zone 3: Search Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search frames"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF]/90 border border-[#E8D7C9] text-[#261B1D]/85 hover:text-[#261B1D] hover:border-[#C58D98] font-ui text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#572632]" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Non-Sticky Top Brand Strip */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#FAF4F0]/90 backdrop-blur-md border-b border-[#E8D7C9]">
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="font-display text-xl font-semibold tracking-[0.04em] text-[#261B1D] whitespace-nowrap"
        >
          Cutscene
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search frames"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] font-ui text-xs font-medium cursor-pointer min-h-[36px]"
        >
          <Search className="w-3.5 h-3.5 text-[#572632]" />
          <span>Search</span>
        </button>
      </div>

      {/* Mobile Compact Bottom Navigation Bar (56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 left-3 right-3 z-50 h-14 rounded-2xl bg-[#FAF4F0]/95 backdrop-blur-xl border border-[#E8D7C9] shadow-[0_10px_30px_rgba(38,27,29,0.14)] px-2 flex items-center justify-around"
      >
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] px-2 rounded-xl transition-colors ${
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
