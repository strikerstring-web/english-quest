import React from 'react';
import { UserProgress } from '../types';
import { Home, BookOpen, Mic, PenTool, Gamepad2, User } from 'lucide-react';

interface MobileNavProps {
  progress: UserProgress;
  activeSection: string;
  onNavigate: (section: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  progress,
  activeSection,
  onNavigate,
}) => {
  const isMl = progress.lang === 'ml';

  const navTabs = [
    { id: 'home', labelEn: 'Home', labelMl: 'ഹോം', icon: Home, activeColor: 'text-blue-600', activeBg: 'bg-blue-50', dotColor: 'bg-blue-600' },
    { id: 'learn', labelEn: 'Learn', labelMl: 'പഠനം', icon: BookOpen, activeColor: 'text-emerald-600', activeBg: 'bg-emerald-50', dotColor: 'bg-emerald-600' },
    { id: 'speaking', labelEn: 'Speaking', labelMl: 'സംസാരം', icon: Mic, activeColor: 'text-rose-600', activeBg: 'bg-rose-50', dotColor: 'bg-rose-600' },
    { id: 'writing', labelEn: 'Writing', labelMl: 'എഴുത്ത്', icon: PenTool, activeColor: 'text-purple-600', activeBg: 'bg-purple-50', dotColor: 'bg-purple-600' },
    { id: 'games', labelEn: 'Games', labelMl: 'ഗെയിംസ്', icon: Gamepad2, activeColor: 'text-amber-600', activeBg: 'bg-amber-50', dotColor: 'bg-amber-600' },
    { id: 'profile', labelEn: 'Profile', labelMl: 'പ്രൊഫൈൽ', icon: User, activeColor: 'text-indigo-600', activeBg: 'bg-indigo-50', dotColor: 'bg-indigo-600' },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-indigo-100 shadow-[0_-4px_24px_rgba(79,124,255,0.08)] pb-[max(env(safe-area-inset-bottom,0px),8px)]">
      <div className="grid grid-cols-6 items-center h-16 max-w-lg mx-auto px-1.5 gap-0.5">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition-all select-none active:scale-95 ${
                isActive 
                  ? `${tab.activeBg} ${tab.activeColor} font-bold` 
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? `scale-110 ${tab.activeColor} stroke-[2.5]` : 'stroke-2'}`} />
                {isActive && (
                  <span className={`absolute -top-1 -right-1 w-1.5 h-1.5 ${tab.dotColor} rounded-full ring-2 ring-white`} />
                )}
              </div>
              <span className={`text-[10px] leading-tight font-bold tracking-tight truncate max-w-full px-0.5 mt-0.5 ${
                isActive ? tab.activeColor : 'text-slate-600'
              } ${isMl ? 'font-malayalam' : ''}`}>
                {isMl ? tab.labelMl : tab.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
