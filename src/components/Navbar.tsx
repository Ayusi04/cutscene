import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  Film,
  FolderHeart,
  Grid,
  Home,
  Search,
  User,
} from 'lucide-react';
import { NavPage } from '../types/cutscene';
import { BrandLogo } from './BrandLogo';
import {
  SLIDE_INDICATOR_SPRING,
  TACTILE_SPRING,
  TactileButton,
} from './InteractiveMotion';

export type NavLinkKey =
  | 'cutscene'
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

const DESKTOP_CENTER_LINKS: { key: NavLinkKey; page: NavPage; label: string }[] = [
  { key: 'home', page: 'explore', label: 'Home' },
  { key: 'discover', page: 'explore', label: 'Discover' },
  { key: 'cutscene', page: 'cutscene', label: 'Cutscene' },
  { key: 'categories', page: 'categories', label: 'Categories' },
  { key: 'creations', page: 'creations', label: 'My Creations' },
];

const MOBILE_LINKS: {
  key: NavLinkKey;
  page: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'home', page: 'explore', label: 'Home', icon: Home },
  { key: 'discover', page: 'explore', label: 'Discover', icon: Compass },
  { key: 'cutscene', page: 'cutscene', label: 'Cutscene', icon: Film },
  { key: 'categories', page: 'categories', label: 'Categories', icon: Grid },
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
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const resolvedActiveKey: NavLinkKey =
    activeNavKey ||
    (activePage === 'cutscene'
      ? 'cutscene'
      : activePage === 'explore'
      ? 'home'
      : activePage === 'categories'
      ? 'categories'
      : activePage === 'creations'
      ? 'creations'
      : activePage === 'favourites'
      ? 'favourites'
      : 'profile');

  const handleNavClick = (key: NavLinkKey, page: NavPage) => {
    if (key === 'cutscene') {
      onNavigate('cutscene');
      return;
    }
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
      {/* Desktop Minimal Warm Cream & Deep Plum Editorial Navigation */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-3 z-40 hidden md:block px-6 pointer-events-none"
      >
        <div
          className={`max-w-[1280px] mx-auto h-[62px] px-5 lg:px-6 rounded-2xl backdrop-blur-xl flex items-center justify-between gap-6 pointer-events-auto transition-all duration-300 ${
            scrolled
              ? 'bg-[#FFFDFA]/95 border border-[#E4D7DD] shadow-[0_10px_30px_rgba(78,45,88,0.08)]'
              : 'bg-[#FFFDFA]/82 border border-[#E4D7DD]/80 shadow-[0_6px_20px_rgba(78,45,88,0.04)]'
          }`}
        >
          {/* Zone 1: Official Cutscene Logo (Top-Left, Clickable to Home) */}
          <BrandLogo
            size="md"
            onClick={() => handleNavClick('home', 'explore')}
          />

          {/* Zone 2: Clean Center Links */}
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-6 lg:gap-8"
          >
            {DESKTOP_CENTER_LINKS.map((link) => {
              const isActive = resolvedActiveKey === link.key;
              const badgeCount =
                link.key === 'creations' ? creationsCount : 0;
              return (
                <motion.button
                  key={link.key}
                  type="button"
                  whileTap={{ scale: 0.94, transition: TACTILE_SPRING }}
                  onClick={() => handleNavClick(link.key, link.page)}
                  className={`relative font-ui text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2D58]/35 rounded inline-flex items-center gap-1 ${
                    isActive
                      ? 'text-[#4E2D58] font-semibold'
                      : 'text-[#2B1D30]/72 hover:text-[#4E2D58] font-medium'
                  }`}
                >
                  <span>{link.label}</span>
                  {badgeCount > 0 && (
                    <span className="text-[11px] opacity-70 tabular-nums">
                      ({badgeCount})
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={SLIDE_INDICATOR_SPRING}
                      className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-gradient-to-r from-[#4E2D58] via-[#B87386] to-[#4E2D58] rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* Zone 3: Search & Profile Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <TactileButton
              type="button"
              tapScale={0.94}
              hoverScale={1.02}
              rippleTone="rose"
              onClick={onOpenSearch}
              aria-label="Search frames"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 h-9 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#2B1D30]/85 hover:text-[#4E2D58] hover:border-[#B87386] font-ui text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#4E2D58]" />
              <span>Search</span>
            </TactileButton>

            <TactileButton
              type="button"
              tapScale={0.94}
              hoverScale={1.02}
              rippleTone={resolvedActiveKey === 'profile' ? 'light' : 'lavender'}
              onClick={() => handleNavClick('profile', 'profile')}
              aria-label="Open studio profile"
              className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border font-ui text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                resolvedActiveKey === 'profile' || resolvedActiveKey === 'favourites'
                  ? 'bg-[#4E2D58] border-[#4E2D58] text-[#FAF6F2]'
                  : 'bg-[#FFFDFA] border-[#E4D7DD] text-[#2B1D30] hover:border-[#B87386] hover:bg-[#FAF6F2]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
              {favouritesCount > 0 && (
                <span
                  className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-md ${
                    resolvedActiveKey === 'profile' || resolvedActiveKey === 'favourites'
                      ? 'bg-[#FAF6F2]/18 text-[#FAF6F2]'
                      : 'bg-[#EAE0EF] text-[#68436E]'
                  }`}
                >
                  {favouritesCount}
                </span>
              )}
            </TactileButton>
          </div>
        </div>
      </motion.header>

      {/* Mobile Compact Top Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-2.5 bg-[#FFFDFA]/94 backdrop-blur-md border-b border-[#E4D7DD]">
        <BrandLogo
          size="sm"
          onClick={() => handleNavClick('home', 'explore')}
        />

        <div className="flex items-center gap-2">
          <TactileButton
            type="button"
            tapScale={0.93}
            rippleTone="rose"
            onClick={onOpenSearch}
            aria-label="Search frames"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF6F2] border border-[#E4D7DD] text-[#2B1D30] font-ui text-xs font-medium cursor-pointer min-h-[36px]"
          >
            <Search className="w-3.5 h-3.5 text-[#4E2D58]" />
            <span>Search</span>
          </TactileButton>

          <TactileButton
            type="button"
            tapScale={0.9}
            rippleTone={resolvedActiveKey === 'profile' ? 'light' : 'lavender'}
            onClick={() => handleNavClick('profile', 'profile')}
            aria-label="Open studio profile"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
              resolvedActiveKey === 'profile'
                ? 'bg-[#4E2D58] border-[#4E2D58] text-[#FAF6F2]'
                : 'bg-[#FFFDFA] border-[#E4D7DD] text-[#4E2D58]'
            }`}
          >
            <User className="w-4 h-4" />
          </TactileButton>
        </div>
      </div>

      {/* Mobile Compact Bottom Navigation Bar with Sliding Highlight */}
      <motion.nav
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 left-3 right-3 z-50 h-14 rounded-2xl bg-[#FFFDFA]/95 backdrop-blur-xl border border-[#E4D7DD] shadow-[0_10px_28px_rgba(78,45,88,0.14)] px-1.5 flex items-center justify-around"
      >
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = resolvedActiveKey === item.key;
          return (
            <TactileButton
              key={item.key}
              type="button"
              tapScale={0.9}
              rippleTone="lavender"
              onClick={() => handleNavClick(item.key, item.page)}
              className={`relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2.5 rounded-xl transition-colors ${
                isActive ? 'text-[#4E2D58]' : 'text-[#2B1D30]/55'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active-pill"
                  transition={SLIDE_INDICATOR_SPRING}
                  className="absolute inset-0 rounded-xl bg-[#EAE0EF]/80 border border-[#F3C8D6]/50"
                />
              )}
              <Icon className="relative z-[1] w-4 h-4 mb-0.5" />
              <span className="relative z-[1] font-ui text-[10px] font-semibold whitespace-nowrap">
                {item.label}
              </span>
            </TactileButton>
          );
        })}
      </motion.nav>
    </>
  );
};
