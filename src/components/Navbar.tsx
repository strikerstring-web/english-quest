import React from 'react';
import { UserProgress, Language } from '../types';
import { Flame, Zap, Coins, Globe, Compass, User } from 'lucide-react';

interface NavbarProps {
  progress: UserProgress;
  onLanguageToggle: (lang: Language) => void;
  onNavigate: (section: string) => void;
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  progress,
  onLanguageToggle,
  onNavigate,
  activeSection,
}) => {
  const isMl = progress.lang === 'ml';

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-indigo-100/80 shadow-xs relative overflow-hidden">
      {/* Top micro rainbow gradient line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#4F7CFF] via-[#8055E8] via-[#EC4899] to-[#37D6A0]" />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand Wordmark */}
        <div 
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 cursor-pointer select-none group shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#4F7CFF] to-[#8055E8] flex items-center justify-center text-white shadow-md shadow-[#4F7CFF]/20 group-hover:scale-105 active:scale-95 transition-transform">
            <Compass className="w-4 h-4 sm:w-5 sm:h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="text-base sm:text-lg font-black tracking-tight text-[#111827] flex items-center gap-1 leading-none">
              <span>ENGLISH</span>
              <span className="text-[#4F7CFF]">QUEST</span>
            </div>
            <p className="hidden sm:block text-[11px] font-medium text-slate-500 font-malayalam leading-none mt-1">
              {isMl ? 'മലയാളികൾക്കായി ഇംഗ്ലീഷ്' : 'English for Malayalam Speakers'}
            </p>
          </div>
        </div>

        {/* Zone 2: Gamification Stats Strip */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Streak Flame */}
          <div 
            title={isMl ? `തുടർച്ചയായ ${progress.streak} ദിനങ്ങൾ` : `${progress.streak} Day Streak`}
            className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-900 text-xs sm:text-sm font-bold"
          >
            <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 fill-amber-500 animate-pulse" />
            <span className="tabular-nums font-black">{progress.streak}</span>
            <span className="hidden md:inline font-medium text-amber-700/80 text-xs">
              {isMl ? 'ദിനം' : 'd'}
            </span>
          </div>

          {/* Level & XP */}
          <div 
            title={isMl ? `ലെവൽ ${progress.level} · ${progress.xp} XP` : `Level ${progress.level} · ${progress.xp} XP`}
            className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-blue-50 border border-blue-200/70 text-[#4F7CFF] text-xs sm:text-sm font-bold"
          >
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4F7CFF] fill-[#4F7CFF]" />
            <span className="tabular-nums font-black">{progress.xp}</span>
            <span className="hidden sm:inline font-medium text-blue-600/80 text-xs">XP</span>
            <span className="hidden md:inline-block px-1.5 py-0.5 rounded-md bg-[#4F7CFF] text-white text-[10px] font-bold">
              Lv {progress.level}
            </span>
          </div>

          {/* Coins */}
          <div 
            title={isMl ? `${progress.coins} കോയിനുകൾ` : `${progress.coins} Coins`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs sm:text-sm font-bold"
          >
            <Coins className="w-4 h-4 text-emerald-500" />
            <span className="tabular-nums font-black">{progress.coins}</span>
          </div>
        </div>

        {/* Zone 3: Language Toggle & User Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Language Switcher */}
          <button
            onClick={() => onLanguageToggle(isMl ? 'en' : 'ml')}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all active:scale-95"
            title="Toggle Language / ഭാഷ മാറ്റുക"
          >
            <Globe className="w-3.5 h-3.5 text-[#4F7CFF]" />
            <span className="sm:hidden">{isMl ? 'മലയാളം' : 'ENG'}</span>
            <span className="hidden sm:inline">{isMl ? 'മലയാളം' : 'English'}</span>
          </button>

          {/* Profile Trigger */}
          <button
            onClick={() => onNavigate('profile')}
            className={`flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1 rounded-xl text-xs font-semibold transition-all ${
              activeSection === 'profile'
                ? 'bg-[#4F7CFF] text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-[#8055E8] to-[#4F7CFF] flex items-center justify-center text-white text-xs font-bold shadow-xs">
              {progress.userName ? progress.userName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <span className="hidden md:inline max-w-[80px] truncate text-xs font-bold">
              {progress.userName || (isMl ? 'പ്രൊഫൈൽ' : 'Profile')}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
