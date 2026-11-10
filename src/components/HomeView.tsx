import React from 'react';
import { UserProgress, DailyMission } from '../types';
import { getDailyMissions, triggerRewardEffect } from '../utils/storage';
import { 
  Flame, 
  Zap, 
  Target, 
  Mic, 
  PenTool, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Gamepad2, 
  BookOpen, 
  Sparkles,
  Trophy
} from 'lucide-react';

interface HomeViewProps {
  progress: UserProgress;
  onNavigate: (section: string) => void;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onNavigate,
  onUpdateProgress,
}) => {
  const isMl = progress.lang === 'ml';
  const missions = getDailyMissions(progress);

  const completedMissionsCount = missions.filter((m) => m.completed).length;
  const xpInCurrentLevel = progress.xp % 100;
  const nextLevelXP = 100;

  // Claim mission XP if not already claimed
  const handleClaimMission = (mission: DailyMission) => {
    if (!mission.completed) return;
    const missionClaimId = `claimed_${mission.id}_${new Date().toISOString().split('T')[0]}`;
    if (progress.completedLessons.includes(missionClaimId)) return;

    triggerRewardEffect(false);
    onUpdateProgress((prev) => {
      const newXp = prev.xp + mission.xpReward;
      const newLevel = Math.floor(newXp / 100) + 1;
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        coins: prev.coins + 10,
        completedLessons: [...prev.completedLessons, missionClaimId]
      };
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-12 animate-fade-in">
      {/* Top Welcome Banner with Colorful Game Aesthetics */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl gradient-mesh-hero text-white p-4 sm:p-8 shadow-xl shadow-indigo-900/15 border border-indigo-400/20">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-[11px] sm:text-xs font-bold backdrop-blur-md border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 animate-pulse" />
              <span>{isMl ? 'ഇന്നത്തെ ഇംഗ്ലീഷ് ക്വസ്റ്റ്' : "Today's Quest"}</span>
            </div>
            
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm">
              {isMl ? `നമസ്കാരം, ${progress.userName}!` : `Hello, ${progress.userName}!`} 👋
            </h1>
            
            <p className="text-indigo-100 text-xs sm:text-sm leading-relaxed font-malayalam line-clamp-2 sm:line-clamp-none">
              {isMl
                ? 'ദിവസവും കുറച്ചുനേരം സംസാരിക്കുകയും എഴുതുകയും ചെയ്യുമ്പോൾ ഇംഗ്ലീഷ് വളരെ എളുപ്പമാകും. ഇന്നത്തെ പാഠം പൂർത്തിയാക്കൂ!'
                : 'Consistent daily practice makes English easy and natural. Complete your daily missions to earn XP and level up!'}
            </p>

            <div className="pt-2 flex flex-wrap gap-2 sm:gap-3">
              <button
                onClick={() => onNavigate('speaking')}
                className="flex-1 sm:flex-none px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 hover:opacity-95 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 shadow-lg shadow-rose-500/30 active:scale-95 transition-all"
              >
                <Mic className="w-4 h-4 text-white shrink-0" />
                <span>{isMl ? 'തത്സമയം സംസാരിക്കാം' : 'Voice Conversation'}</span>
              </button>

              <button
                onClick={() => onNavigate('learn')}
                className="px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95"
              >
                <BookOpen className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{isMl ? 'പഠന കേന്ദ്രം' : 'Learn Hub'}</span>
              </button>

              <button
                onClick={() => onNavigate('writing')}
                className="px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95"
              >
                <PenTool className="w-4 h-4 text-purple-300 shrink-0" />
                <span>{isMl ? 'എഴുത്തു സ്റ്റുഡിയോ' : 'Writing Studio'}</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Pillar */}
          <div className="w-full md:w-auto bg-white/15 border border-white/25 rounded-2xl p-3 sm:p-5 backdrop-blur-md grid grid-cols-2 md:flex md:flex-col gap-2.5 sm:gap-4 justify-between sm:min-w-[200px] shadow-lg">
            <div>
              <div className="text-[10px] sm:text-xs text-indigo-200 font-medium">
                {isMl ? 'നിലവിലെ ലെവൽ' : 'Current Level'}
              </div>
              <div className="text-base sm:text-2xl font-black text-white flex items-center gap-1.5 mt-0.5">
                <span>Lv {progress.level}</span>
                <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 shadow-xs">
                  {isMl ? (progress.selectedLevel || 'തുടക്കക്കാരൻ') : (progress.selectedLevel || 'Beginner')}
                </span>
              </div>
              {/* Progress bar to next level */}
              <div className="w-full bg-white/20 h-1.5 sm:h-2 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-300 via-emerald-400 to-cyan-300 h-full rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${Math.min(100, Math.max(5, xpInCurrentLevel))}%` }}
                />
              </div>
              <div className="text-[10px] sm:text-[11px] text-indigo-200 mt-1 font-mono">
                {xpInCurrentLevel} / {nextLevelXP} XP
              </div>
            </div>

            <div className="border-l md:border-l-0 md:border-t border-white/20 pl-2.5 md:pl-0 md:pt-3">
              <div className="text-[10px] sm:text-xs text-indigo-200 font-medium flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
                <span>{isMl ? 'തുടർച്ചയായ പഠനം' : 'Daily Streak'}</span>
              </div>
              <div className="text-base sm:text-xl font-bold text-amber-300 mt-0.5 tabular-nums">
                {progress.streak} {isMl ? 'ദിനങ്ങൾ' : 'Days'} 🔥
              </div>
            </div>
          </div>
        </div>

        {/* Decorative colorful ambient glows */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-pink-500/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-400/25 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Progress Cards: Minimal & Clean Responsive Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-2.5 sm:gap-4">
        {/* Speaking Progress */}
        <div 
          onClick={() => onNavigate('speaking')}
          className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-rose-100 hover:border-rose-400/60 shadow-xs sm:shadow-sm transition-all cursor-pointer group hover:shadow-lg hover:shadow-rose-500/10 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
              <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md font-mono tabular-nums">
              {progress.speakingMinutes}m
            </span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-base truncate group-hover:text-rose-600 transition-colors">
            {isMl ? 'സംസാര പരിശീലനം' : 'Speaking Practice'}
          </h3>
          <p className="hidden sm:block text-xs text-slate-500 mt-1 font-malayalam line-clamp-2">
            {isMl
              ? '7 നിത്യജീവിത സാഹചര്യങ്ങളിൽ AI പങ്കാളിയുമായി സംസാരിക്കുക'
              : 'Interactive real-life roleplays with AI voice feedback'}
          </p>
          <div className="mt-2 sm:mt-4 flex items-center text-[11px] sm:text-xs font-bold text-rose-600 group-hover:translate-x-1 transition-transform">
            <span>{isMl ? 'തുടങ്ങൂ' : 'Open'}</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 ml-1" />
          </div>
        </div>

        {/* Writing Progress */}
        <div 
          onClick={() => onNavigate('writing')}
          className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-purple-100 hover:border-purple-400/60 shadow-xs sm:shadow-sm transition-all cursor-pointer group hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-purple-500 to-violet-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
              <PenTool className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md font-mono tabular-nums">
              {progress.sentencesWritten} {isMl ? 'വാക്യം' : 'lines'}
            </span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-base truncate group-hover:text-purple-600 transition-colors">
            {isMl ? 'എഴുത്തു സ്റ്റുഡിയോ' : 'Writing Studio'}
          </h3>
          <p className="hidden sm:block text-xs text-slate-500 mt-1 font-malayalam line-clamp-2">
            {isMl
              ? 'ലളിതമായ വാക്യങ്ങൾ എഴുതി 100-ൽ സ്കോറും മലയാള വിശദീകരണവും നേടുക'
              : 'Sentence writing with 100-pt AI rubric & Malayalam tips'}
          </p>
          <div className="mt-2 sm:mt-4 flex items-center text-[11px] sm:text-xs font-bold text-purple-600 group-hover:translate-x-1 transition-transform">
            <span>{isMl ? 'എഴുതാം' : 'Write'}</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 ml-1" />
          </div>
        </div>

        {/* Learn Hub: Dictionary & Grammar rules */}
        <button 
          onClick={() => onNavigate('learn')} 
          className="text-left p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-100 hover:border-emerald-400/60 shadow-xs sm:shadow-sm transition-all group hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md tabular-nums">
              {progress.wordsLearned.length}w
            </span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-base truncate group-hover:text-emerald-600 transition-colors">
            {isMl ? 'പഠന കേന്ദ്രം' : 'Learn Hub'}
          </h3>
          <p className="hidden sm:block text-xs text-slate-500 mt-1 line-clamp-2">
            {isMl ? 'സമ്പൂർണ്ണ നിഘണ്ടുവും വ്യാകരണ നിയമങ്ങളും' : 'Complete word dictionary & grammar rules'}
          </p>
          <div className="mt-2 sm:mt-4 text-[11px] sm:text-xs font-bold text-emerald-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>{isMl ? 'പഠിക്കാം' : 'Explore'}</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </div>
        </button>

        {/* Grammar practice */}
        <button 
          onClick={() => onNavigate('grammar')} 
          className="text-left p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-amber-100 hover:border-amber-400/60 shadow-xs sm:shadow-sm transition-all group hover:shadow-lg hover:shadow-amber-500/10 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
              <Gamepad2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md tabular-nums">
              {progress.completedLessons.filter((item) => item.startsWith('grammar_')).length}t
            </span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-base truncate group-hover:text-amber-600 transition-colors">
            {isMl ? 'ഗ്രാമർ ക്വസ്റ്റ്' : 'Grammar Quests'}
          </h3>
          <p className="hidden sm:block text-xs text-slate-500 mt-1 line-clamp-2">
            {isMl ? 'വ്യാകരണം ചോദ്യങ്ങളിലൂടെ പരിശീലിക്കുക' : 'Play interactive sentence building quizzes'}
          </p>
          <div className="mt-2 sm:mt-4 text-[11px] sm:text-xs font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>{isMl ? 'കളിക്കാം' : 'Play'}</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </div>
        </button>

        {/* Daily Learning Goal - spans 2 columns on mobile */}
        <div className="col-span-2 xl:col-span-1 p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md border border-cyan-100 hover:border-cyan-400/60 shadow-xs sm:shadow-sm flex flex-col justify-between hover:shadow-lg hover:shadow-cyan-500/10 transition-all">
          <div>
            <div className="flex items-center justify-between mb-2 sm:mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-xs">
                  <Target className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-xs sm:text-base">
                  {isMl ? 'ദിവസേനയുള്ള ലക്ഷ്യം' : 'Daily Goal'}
                </h3>
              </div>
              <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                {progress.dailyGoalMinutes}m / day
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 font-malayalam">
              {isMl
                ? `${completedMissionsCount}/4 ദൗത്യങ്ങൾ ഇന്ന് പൂർത്തിയായി`
                : `${completedMissionsCount} of 4 missions completed today`}
            </p>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-cyan-50 h-1.5 sm:h-2 rounded-full mt-2 sm:mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(completedMissionsCount / 4) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily Missions Section */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border border-indigo-100/80 shadow-xs sm:shadow-sm space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-lg font-black text-slate-900 flex items-center gap-1.5 sm:gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-xs">
                <Trophy className="w-4 h-4" />
              </div>
              <span>{isMl ? 'ഇന്നത്തെ ദൗത്യങ്ങൾ' : 'Daily Missions'}</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-malayalam mt-0.5">
              {isMl
                ? 'ദൗത്യങ്ങൾ പൂർത്തിയാക്കി അധിക XP നേടൂ'
                : 'Complete quests to earn extra XP and rewards'}
            </p>
          </div>
          <span className="text-[10px] sm:text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shrink-0">
            {completedMissionsCount} / {missions.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {missions.map((mission) => {
            const isClaimed = progress.completedLessons.includes(
              `claimed_${mission.id}_${new Date().toISOString().split('T')[0]}`
            );
            return (
              <div
                key={mission.id}
                className={`p-2.5 sm:p-4 rounded-xl border transition-all flex items-center justify-between gap-2.5 sm:gap-3 ${
                  mission.completed
                    ? 'border-emerald-200 bg-emerald-50/40 text-slate-900'
                    : 'border-slate-200/80 bg-slate-50/50 text-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    {mission.completed ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 fill-emerald-100 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300 shrink-0" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                      {isMl ? mission.titleMl : mission.titleEn}
                    </h4>
                    <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500 mt-0.5">
                      <span>
                        {mission.current} / {mission.target} {mission.unit}
                      </span>
                      <span>·</span>
                      <span className="font-bold text-[#4F7CFF] flex items-center gap-0.5">
                        <Zap className="w-3 h-3 fill-[#4F7CFF]" />
                        +{mission.xpReward} XP
                      </span>
                    </div>
                  </div>
                </div>

                {mission.completed && !isClaimed && (
                  <button
                    onClick={() => handleClaimMission(mission)}
                    className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-bold shadow-xs active:scale-95 transition-all shrink-0 animate-bounce"
                  >
                    {isMl ? 'നേടൂ' : 'Claim'}
                  </button>
                )}
                {isClaimed && (
                  <span className="text-[11px] sm:text-xs font-bold text-emerald-700 shrink-0">
                    {isMl ? 'ലഭിച്ചു ✓' : 'Done ✓'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Hub: Quick Jump to Learning Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
        {/* Vocabulary Quest Banner */}
        <div 
          onClick={() => onNavigate('games')}
          className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-teal-500 via-emerald-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/15 cursor-pointer group hover:scale-[1.01] transition-all relative overflow-hidden border border-emerald-400/30"
        >
          <div className="relative z-10 space-y-1.5 sm:space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-white/20 text-[10px] sm:text-xs font-black uppercase tracking-wider backdrop-blur-md border border-white/20">
              {isMl ? 'പദസമ്പത്ത് ഗെയിമുകൾ' : 'Vocabulary Game'}
            </span>
            <h3 className="text-base sm:text-xl font-black">
              {isMl ? '50+ പുതിയ വാക്കുകൾ പഠിക്കാം' : 'Master 50+ Essential Words'}
            </h3>
            <p className="text-emerald-50 text-[11px] sm:text-xs font-malayalam max-w-sm line-clamp-2 sm:line-clamp-none">
              {isMl
                ? 'ശരിയായ അർത്ഥം കണ്ടെത്തുക, അക്ഷരങ്ങൾ പൂരിപ്പിക്കുക, ചിത്രങ്ങൾ പൊരുത്തപ്പെടുത്തുക'
                : 'Meaning quiz, word matching tiles, missing letters, and audio listening challenges.'}
            </p>
            <div className="pt-1.5 sm:pt-2 flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-white group-hover:translate-x-1 transition-transform">
              <span>{isMl ? 'ഗെയിം കളിക്കാം' : 'Play Vocab Games'}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Direct Voice Call Banner */}
        <div 
          onClick={() => onNavigate('speaking')}
          className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-600 via-indigo-600 to-rose-600 text-white shadow-lg shadow-purple-500/15 cursor-pointer group hover:scale-[1.01] transition-all relative overflow-hidden border border-purple-400/30"
        >
          <div className="relative z-10 space-y-1.5 sm:space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-white/20 text-[10px] sm:text-xs font-black uppercase tracking-wider backdrop-blur-md border border-white/20">
              {isMl ? 'തത്സമയ വോയ്‌സ് കോൾ' : 'Direct Voice Call'}
            </span>
            <h3 className="text-base sm:text-xl font-black">
              {isMl ? 'ഇംഗ്ലീഷ് വോയ്‌സ് കോൾ പരിശീലനം' : 'Live English Voice Conversation'}
            </h3>
            <p className="text-purple-100 text-[11px] sm:text-xs font-malayalam max-w-sm line-clamp-2 sm:line-clamp-none">
              {isMl
                ? 'ടെക്സ്റ്റ് ടൈപ്പിംഗ് ഇല്ലാതെ തത്സമയ ശബ്ദ സംഭാഷണത്തിലൂടെ ഇംഗ്ലീഷ് സംസാരിക്കാം'
                : 'Pure speech-to-speech voice call with live subtitle captions & Malayalam guidance.'}
            </p>
            <div className="pt-1.5 sm:pt-2 flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-white group-hover:translate-x-1 transition-transform">
              <span>{isMl ? 'സംസാരിച്ചു തുടങ്ങാം' : 'Start Voice Call'}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
