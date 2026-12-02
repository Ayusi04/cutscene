import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  FolderHeart,
  Grid,
  Heart,
  Home,
  Search,
  User,
} from 'lucide-react';
import { NavPage } from '../types/cutscene';
import {
  SLIDE_INDICATOR_SPRING,
  TACTILE_SPRING,
  TactileButton,
} from './InteractiveMotion';

export type NavLinkKey =
  | 'home'
  | 'discover'
  | 'categories'
  | 'creations'
  | 'favourites'
  | 'profile';

interface NavbarProps {
  activePage: NavPage;
  activeNavKey?: NavLinkKey;
  onNavigate: (page: NavPage, sectionTarget?: 'top' | 'discover') => void;
  onOpenSearch: () => void;
  favouritesCount: number;
  creationsCount: number;
}

const DESKTOP_LINKS: { key: NavLinkKey; page: NavPage; label: string }[] = [
  { key: 'home', page: 'explore', label: 'Home' },
  { key: 'discover', page: 'explore', label: 'Discover' },
  { key: 'categories', page: 'categories', label: 'Categories' },
  { key: 'creations', page: 'creations', label: 'My Creations' },
  { key: 'favourites', page: 'favourites', label: 'Favourites' },
  { key: 'profile', page: 'profile', label: 'Profile' },
];

const MOBILE_LINKS: {
  key: NavLinkKey;
  page: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'home', page: 'explore', label: 'Home', icon: Home },
  { key: 'discover', page: 'explore', label: 'Discover', icon: Compass },
  { key: 'categories', page: 'categories', label: 'Categories', icon: Grid },
  { key: 'favourites', page: 'favourites', label: 'Saved', icon: Heart },
  { key: 'creations', page: 'creations', label: 'Creations', icon: FolderHeart },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  activeNavKey,
  onNavigate,
  onOpenSearch,
  favouritesCount,
  creationsCount,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const resolvedActiveKey: NavLinkKey =
    activeNavKey ||
    (activePage === 'explore'
      ? 'home'
      : activePage === 'categories'
      ? 'categories'
      : activePage === 'creations'
      ? 'creations'
      : activePage === 'favourites'
      ? 'favourites'
      : 'profile');

  const handleNavClick = (key: NavLinkKey, page: NavPage) => {
    if (key === 'home') {
      onNavigate('explore', 'top');
      return;
    }
    if (key === 'discover') {
      onNavigate('explore', 'discover');
      return;
    }
    onNavigate(page);
  };

  return (
    <>
      {/* Desktop Minimal Translucent Ivory Editorial Navigation */}
      <header className="sticky top-3 z-40 hidden md:block px-6 pointer-events-none">
        <div
          className={`max-w-[1280px] mx-auto h-14 px-6 rounded-2xl backdrop-blur-xl flex items-center justify-between gap-8 pointer-events-auto transition-all duration-300 ${
            scrolled
              ? 'bg-[#FAF4F0]/92 border border-[#E8D7C9] shadow-[0_12px_36px_rgba(38,27,29,0.08)]'
              : 'bg-[#FAF4F0]/72 border border-[#E8D7C9]/65 shadow-[0_8px_28px_rgba(38,27,29,0.04)]'
          }`}
        >
          {/* Zone 1: Single-element Brand Wordmark */}
          <TactileButton
            type="button"
            tapScale={0.95}
            rippleTone="rose"
            onClick={() => handleNavClick('home', 'explore')}
            className="font-display text-2xl font-semibold tracking-[0.06em] text-[#261B1D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/40 rounded px-1.5 py-0.5"
          >
            CUTSCENE
          </TactileButton>

          {/* Zone 2: Clean Editorial Links */}
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-5 lg:gap-7"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive = resolvedActiveKey === link.key;
              const badgeCount =
                link.key === 'favourites'
                  ? favouritesCount
                  : link.key === 'creations'
                  ? creationsCount
                  : 0;
              return (
                <motion.button
                  key={link.key}
                  type="button"
                  whileTap={{ scale: 0.94, transition: TACTILE_SPRING }}
                  onClick={() => handleNavClick(link.key, link.page)}
                  className={`relative font-ui text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#572632]/35 rounded inline-flex items-center gap-1 ${
                    isActive
                      ? 'text-[#572632] font-semibold'
                      : 'text-[#261B1D]/72 hover:text-[#261B1D] font-medium'
                  }`}
                >
                  <span>{link.label}</span>
                  {badgeCount > 0 && (
                    <span className="text-[11px] opacity-60 tabular-nums">
                      ({badgeCount})
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#572632] rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Search Action */}
          <div className="flex items-center shrink-0">
            <TactileButton
              type="button"
              tapScale={0.94}
              hoverScale={1.03}
              rippleTone="rose"
              onClick={onOpenSearch}
              aria-label="Search frames"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF]/90 border border-[#E8D7C9] text-[#261B1D]/85 hover:text-[#261B1D] hover:border-[#C58D98] font-ui text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#572632]" />
              <span>Search</span>
            </TactileButton>
          </div>
        </div>
      </header>

      {/* Mobile Non-Sticky Top Brand Strip */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#FAF4F0]/90 backdrop-blur-md border-b border-[#E8D7C9]">
        <TactileButton
          type="button"
          tapScale={0.95}
          rippleTone="rose"
          onClick={() => handleNavClick('home', 'explore')}
          className="font-display text-xl font-semibold tracking-[0.06em] text-[#261B1D] whitespace-nowrap rounded px-1"
        >
          CUTSCENE
        </TactileButton>

        <div className="flex items-center gap-2">
          <TactileButton
            type="button"
            tapScale={0.93}
            rippleTone="rose"
            onClick={onOpenSearch}
            aria-label="Search frames"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E8D7C9] text-[#261B1D] font-ui text-xs font-medium cursor-pointer min-h-[36px]"
          >
            <Search className="w-3.5 h-3.5 text-[#572632]" />
            <span>Search</span>
          </TactileButton>

          <TactileButton
            type="button"
            tapScale={0.9}
            rippleTone={resolvedActiveKey === 'profile' ? 'light' : 'dark'}
            onClick={() => handleNavClick('profile', 'profile')}
            aria-label="Open studio profile"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
              resolvedActiveKey === 'profile'
                ? 'bg-[#572632] border-[#572632] text-[#FAF4F0]'
                : 'bg-[#FFFFFF] border-[#E8D7C9] text-[#572632]'
            }`}
          >
            <User className="w-4 h-4" />
          </TactileButton>
        </div>
      </div>

      {/* Mobile Compact Bottom Navigation Bar with Sliding Highlight */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 left-3 right-3 z-50 h-14 rounded-2xl bg-[#FAF4F0]/95 backdrop-blur-xl border border-[#E8D7C9] shadow-[0_10px_30px_rgba(38,27,29,0.14)] px-1.5 flex items-center justify-around"
      >
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = resolvedActiveKey === item.key;
          return (
            <TactileButton
              key={item.key}
              type="button"
              tapScale={0.9}
              rippleTone="dark"
              onClick={() => handleNavClick(item.key, item.page)}
              className={`relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2.5 rounded-xl transition-colors ${
                isActive ? 'text-[#572632]' : 'text-[#261B1D]/55'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active-pill"
                  transition={SLIDE_INDICATOR_SPRING}
                  className="absolute inset-0 rounded-xl bg-[#EBC9CD]/45"
                />
              )}
              <Icon className="relative z-[1] w-4 h-4 mb-0.5" />
              <span className="relative z-[1] font-ui text-[10px] font-semibold whitespace-nowrap">
                {item.label}
              </span>
            </TactileButton>
          );
        })}
      </nav>
    </>
  );
};
