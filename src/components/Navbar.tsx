import React from 'react';
import {
  Compass,
  FolderHeart,
  Frame,
  Home,
  PlusSquare,
  Sparkles,
  User,
} from 'lucide-react';
import { NavPage } from '../types/cutscene';

interface NavbarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const DESKTOP_LINKS: { id: NavPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'discover', label: 'Discover' },
  { id: 'create', label: 'Create' },
  { id: 'frame-lab', label: 'Frame Lab' },
  { id: 'scene-assistant', label: 'Scene Assistant' },
  { id: 'my-studio', label: 'My Studio' },
];

const MOBILE_LINKS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'create', label: 'Create', icon: PlusSquare },
  { id: 'frame-lab', label: 'Frames', icon: Frame },
  { id: 'scene-assistant', label: 'Assistant', icon: Sparkles },
  { id: 'my-studio', label: 'Studio', icon: FolderHeart },
];

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  return (
    <>
      {/* Desktop & Tablet Editorial Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-40 hidden md:block bg-[#FAF7F0]/90 backdrop-blur-md border-b border-[#352C2A]/10">
        <div className="max-w-[1360px] mx-auto px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-[0.06em] text-[#352C2A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#352C2A]/40 rounded"
          >
            CUTSCENE
          </button>

          {/* Zone 2: Clean single-line typography nav links */}
          <nav aria-label="Main navigation" className="flex items-center gap-6 lg:gap-7">
            {DESKTOP_LINKS.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`relative font-ui text-[13px] tracking-wide whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#352C2A]/40 rounded ${
                    isActive
                      ? 'text-[#352C2A] font-semibold'
                      : 'text-[#352C2A]/65 hover:text-[#352C2A] font-medium'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[1px] h-[1.5px] bg-[#352C2A] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Profile action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#352C2A]/40 ${
                activePage === 'profile'
                  ? 'bg-[#352C2A] text-[#FAF7F0]'
                  : 'bg-[#FFFFFF] text-[#352C2A] border border-[#352C2A]/15 hover:bg-[#E8C9CC]/30'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Non-Sticky Top Brand Strip (keeps sticky footprint strictly <15%) */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#FAF7F0] border-b border-[#352C2A]/10">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl font-semibold tracking-[0.06em] text-[#352C2A] whitespace-nowrap"
        >
          CUTSCENE
        </button>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Open profile"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-ui text-xs font-medium transition-colors ${
            activePage === 'profile'
              ? 'bg-[#352C2A] text-[#FAF7F0]'
              : 'bg-[#FFFFFF] text-[#352C2A] border border-[#352C2A]/12'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile</span>
        </button>
      </div>

      {/* Mobile Compact Bottom Navigation Bar (56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-14 bg-[#FAF7F0]/95 backdrop-blur-md border-t border-[#352C2A]/12 px-1 flex items-center justify-around"
      >
        {MOBILE_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1.5 rounded-lg transition-colors ${
                isActive ? 'text-[#352C2A]' : 'text-[#352C2A]/50'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="font-ui text-[10px] font-medium whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
