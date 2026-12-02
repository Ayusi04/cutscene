import React from 'react';
import { Frame, Sliders, Sparkles } from 'lucide-react';
import { NavPage } from '../types/cutscene';

interface StudioSubNavProps {
  active: 'frame-lab' | 'create' | 'scene-assistant';
  onNavigate: (page: NavPage) => void;
}

export const StudioSubNav: React.FC<StudioSubNavProps> = ({ active, onNavigate }) => {
  const items: {
    id: 'frame-lab' | 'create' | 'scene-assistant';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'frame-lab', label: 'Frame Collections', icon: Frame },
    { id: 'create', label: 'Photo & Story Studio', icon: Sliders },
    { id: 'scene-assistant', label: 'AI Scene Assistant', icon: Sparkles },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-5">
      {items.map((item) => {
        const Icon = item.icon;
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-ui text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-[#572632] text-[#FAF4F0] shadow-xs'
                : 'bg-[#FFFFFF] text-[#261B1D]/75 border border-[#E8D7C9] hover:border-[#C58D98] hover:text-[#572632]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
