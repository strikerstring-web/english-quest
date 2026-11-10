import React, { useState, useMemo } from 'react';
import { UserProgress, VocabItem, GrammarTopic } from '../types';
import { VOCABULARY_LIST } from '../data/vocabulary';
import { LEVEL_VOCABULARY_LIST } from '../data/levelVocabulary';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { LEVEL_GRAMMAR_TOPICS } from '../data/levelGrammar';
import { speakText } from '../utils/speech';
import { triggerRewardEffect } from '../utils/storage';
import { 
  BookOpen, 
  Search, 
  Volume2, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Bookmark, 
  Filter, 
  HelpCircle, 
  ArrowRight, 
  Check, 
  X,
  Zap,
  Award,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  AlertCircle
} from 'lucide-react';

interface LearnViewProps {
  progress: UserProgress;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onNavigate: (section: string) => void;
}

type LearnTab = 'dictionary' | 'grammar_rules' | 'parts_of_speech';

interface PartOfSpeechGuide {
  id: string;
  nameEn: string;
  nameMl: string;
  definitionEn: string;
  definitionMl: string;
  examplesEn: string[];
  examplesMl: string[];
  sampleSentence: string;
  sampleSentenceMl: string;
  tipMl: string;
}

const PARTS_OF_SPEECH: PartOfSpeechGuide[] = [
  {
    id: 'noun',
    nameEn: 'Noun',
    nameMl: 'നാമം',
    definitionEn: 'A word that names a person, place, thing, or idea.',
    definitionMl: 'വ്യക്തികൾ, സ്ഥലങ്ങൾ, സാധനങ്ങൾ, ഭാവങ്ങൾ എന്നിവയുടെ പേരുകൾ.',
    examplesEn: ['Rahul', 'Kozhikode', 'Water', 'Book', 'Teacher', 'Friend'],
    examplesMl: ['രാഹുൽ', 'കോഴിക്കോട്', 'വെള്ളം', 'പുസ്തകം', 'അധ്യാപകൻ', 'സുഹൃത്ത്'],
    sampleSentence: 'The teacher opened the book in the classroom.',
    sampleSentenceMl: 'അധ്യാപകൻ ക്ലാസ്സ് മുറിയിൽ പുസ്തകം തുറന്നു.',
    tipMl: 'ഏതെങ്കിലും ചോദ്യത്തിൽ "ആര്?", "എന്ത്?", "എവിടെ?" എന്ന് ചോദിച്ചാൽ ലഭിക്കുന്ന ഉത്തരമാണ് നാമം.'
  },
  {
    id: 'pronoun',
    nameEn: 'Pronoun',
    nameMl: 'സർവ്വനാമം',
    definitionEn: 'A word that replaces a noun to avoid repetition.',
    definitionMl: 'നാമത്തിന് പകരമായി വീണ്ടും ഉപയോഗിക്കുന്ന വാക്ക് (ഞാൻ, അവൻ, അവൾ).',
    examplesEn: ['I', 'You', 'He', 'She', 'It', 'We', 'They', 'Me', 'Him'],
    examplesMl: ['ഞാൻ', 'നിങ്ങൾ', 'അവൻ', 'അവൾ', 'അത്', 'ഞങ്ങൾ', 'അവർ', 'എന്നെ', 'അവനെ'],
    sampleSentence: 'Anjali is smart. She speaks English fluently.',
    sampleSentenceMl: 'അഞ്ജലി മിടുക്കിയാണ്. അവൾ നന്നായി ഇംഗ്ലീഷ് സംസാരിക്കും.',
    tipMl: 'ആവർത്തനം ഒഴിവാക്കാൻ നാമത്തിന് പകരം "He", "She", "It", "They" ഉപയോഗിക്കുക.'
  },
  {
    id: 'verb',
    nameEn: 'Verb',
    nameMl: 'ക്രിയ',
    definitionEn: 'A word that shows an action or state of being.',
    definitionMl: 'ഒരു പ്രവർത്തിയെയോ അവസ്ഥയെയോ സൂചിപ്പിക്കുന്ന വാക്ക്.',
    examplesEn: ['Go', 'Eat', 'Speak', 'Write', 'Is', 'Are', 'Have', 'Work'],
    examplesMl: ['പോകുക', 'കഴിക്കുക', 'സംസാരിക്കുക', 'എഴുതുക', 'ആകുന്നു', 'ഉണ്ട്', 'ജോലി ചെയ്യുക'],
    sampleSentence: 'We practice English speaking every day.',
    sampleSentenceMl: 'ഞങ്ങൾ ദിവസവും ഇംഗ്ലീഷ് സംസാരിക്കാൻ പരിശീലിക്കുന്നു.',
    tipMl: 'ഒരു ക്രിയയില്ലാതെ ഇംഗ്ലീഷിൽ ഒരു വാക്യവും പൂർണ്ണമാകില്ല. "is", "am", "are" എന്നിവയും ക്രിയകളാണ്.'
  },
  {
    id: 'adjective',
    nameEn: 'Adjective',
    nameMl: 'നാമവിശേഷണം',
    definitionEn: 'A word that describes or modifies a noun.',
    definitionMl: 'നാമത്തിന്റെ ഗുണം, എണ്ണം, നിറം, വലിപ്പം എന്നിവയെ വർണ്ണിക്കുന്ന വാക്ക്.',
    examplesEn: ['Good', 'Big', 'Happy', 'Beautiful', 'Fast', 'Easy', 'Red'],
    examplesMl: ['നല്ല', 'വലിയ', 'സന്തോഷമുള്ള', 'മനോഹരമായ', 'വേഗതയേറിയ', 'എളുപ്പമുള്ള', 'ചുവന്ന'],
    sampleSentence: 'She made a delicious cup of hot Kerala tea.',
    sampleSentenceMl: 'അവൾ രുചികരമായ ഒരു കപ്പ് ചൂടുള്ള കേരള ചായ ഉണ്ടാക്കി.',
    tipMl: 'നാമത്തിന് മുന്നിലാണ് സാധാരണയായി വിശേഷണം വരുന്നത് ("a good friend").'
  },
  {
    id: 'adverb',
    nameEn: 'Adverb',
    nameMl: 'ക്രിയാവിശേഷണം',
    definitionEn: 'A word that describes a verb, adjective, or another adverb.',
    definitionMl: 'ഒരു പ്രവർത്തി എങ്ങനെ, എപ്പോൾ, എത്രമാത്രം നടന്നു എന്ന് വ്യക്തമാക്കുന്ന വാക്ക്.',
    examplesEn: ['Quickly', 'Carefully', 'Very', 'Daily', 'Now', 'Well', 'Always'],
    examplesMl: ['വേഗത്തിൽ', 'ശ്രദ്ധയോടെ', 'വളരെ', 'ദിവസേന', 'ഇപ്പോൾ', 'നന്നായി', 'എപ്പോഴും'],
    sampleSentence: 'He speaks English very confidently.',
    sampleSentenceMl: 'അവൻ വളരെ ആത്മവിശ്വാസത്തോടെ ഇംഗ്ലീഷ് സംസാരിക്കുന്നു.',
    tipMl: 'പല ക്രിയാവിശേഷണങ്ങളും "-ly" ൽ അവസാനിക്കുന്നു (slowly, clearly, quickly).'
  },
  {
    id: 'preposition',
    nameEn: 'Preposition',
    nameMl: 'സംബന്ധകം / അവ്യയം',
    definitionEn: 'A word placed before a noun to show place, time, or direction.',
    definitionMl: 'സ്ഥലം, സമയം, ദിശ എന്നിവ വ്യക്തമാക്കാൻ നാമത്തിന് മുൻപ് ചേർക്കുന്ന വാക്ക്.',
    examplesEn: ['In', 'On', 'At', 'Under', 'Between', 'Behind', 'To', 'From'],
    examplesMl: ['ഉള്ളിൽ', 'മുകളിൽ', 'സമയത്ത് / സ്ഥലത്ത്', 'അടിയിൽ', 'ഇടയിൽ', 'പിന്നിൽ', 'ലേക്ക്', 'നിന്ന്'],
    sampleSentence: 'The keys are on the desk in my room.',
    sampleSentenceMl: 'താക്കോലുകൾ എന്റെ മുറിയിലെ മേശപ്പുറത്തുണ്ട്.',
    tipMl: 'സമയത്തിന് "at 5 PM", ദിവസത്തിന് "on Sunday", വർഷത്തിനും മാസത്തിനും "in June" ഉപയോഗിക്കുക.'
  },
  {
    id: 'conjunction',
    nameEn: 'Conjunction',
    nameMl: 'യോജകം',
    definitionEn: 'A word that joins words, phrases, or sentences.',
    definitionMl: 'വാക്കുകളെയോ വാക്യങ്ങളെയോ പരസ്പരം ബന്ധിപ്പിക്കാൻ ഉപയോഗിക്കുന്ന വാക്ക്.',
    examplesEn: ['And', 'But', 'Because', 'Or', 'So', 'Although', 'If'],
    examplesMl: ['കൂടാതെ / ഉം', 'പക്ഷേ', 'കാരണം', 'അല്ലെങ്കിൽ', 'അതുകൊണ്ട്', 'എങ്കിലും', 'എങ്കിൽ'],
    sampleSentence: 'I wanted to sleep, but I had to study English.',
    sampleSentenceMl: 'എനിക്ക് ഉറങ്ങാൻ തോന്നി, പക്ഷേ എനിക്ക് ഇംഗ്ലീഷ് പഠിക്കേണ്ടി വന്നു.',
    tipMl: 'രണ്ട് വ്യത്യസ്ത ആശയങ്ങൾ കൂട്ടിച്ചേർക്കാൻ "and", വിപരീത ആശയങ്ങൾക്ക് "but" ഉപയോഗിക്കുക.'
  }
];

interface CommonMistake {
  topic: string;
  wrong: string;
  correct: string;
  explanationMl: string;
}

const COMMON_MISTAKES: CommonMistake[] = [
  {
    topic: 'Pronouns',
    wrong: 'Me and Rahul went to the shop.',
    correct: 'Rahul and I went to the shop.',
    explanationMl: 'കർത്താവായി (Subject) വരുമ്പോൾ "I" ഉപയോഗിക്കണം; മറ്റൊരാളുടെ പേരിന് ശേഷമാണ് "and I" പറയേണ്ടത്.'
  },
  {
    topic: 'Am / Is / Are',
    wrong: 'They is working in Dubai.',
    correct: 'They are working in Dubai.',
    explanationMl: '"They" ബഹുവചനമായതിനാൽ "is" അല്ല, "are" ഉപയോഗിക്കണം.'
  },
  {
    topic: 'Simple Present',
    wrong: 'She work in an IT company.',
    correct: 'She works in an IT company.',
    explanationMl: 'He, She, It എന്നിവയ്ക്കൊപ്പം ക്രിയയിൽ -s ചേർക്കണം (She works).'
  },
  {
    topic: 'Simple Past',
    wrong: 'Yesterday I didn\'t went there.',
    correct: 'Yesterday I didn\'t go there.',
    explanationMl: '"Did / didn\'t" ന് ശേഷം എപ്പോഴും ക്രിയയുടെ അടിസ്ഥാന രൂപം (V1) വരണം (didn\'t go).'
  },
  {
    topic: 'Articles',
    wrong: 'He is a honest police officer.',
    correct: 'He is an honest police officer.',
    explanationMl: '"Honest" എന്നതിൽ \'H\' നിശ്ശബ്ദമാണ്; സ്വര ശബ്ദത്തിൽ (\'ഓ\') തുടങ്ങുന്നതിനാൽ "an" വേണം.'
  },
  {
    topic: 'Prepositions',
    wrong: 'I will meet you in Monday at 4 PM.',
    correct: 'I will meet you on Monday at 4 PM.',
    explanationMl: 'ആഴ്ചയിലെ ദിവസങ്ങൾക്ക് മുൻപ് "on" ആണ് ഉപയോഗിക്കേണ്ടത് (on Monday).'
  },
  {
    topic: 'Has / Have',
    wrong: 'My brother have a new motorcycle.',
    correct: 'My brother has a new motorcycle.',
    explanationMl: 'ഏകവചനമായ "brother" ന് ഒപ്പം "has" ഉപയോഗിക്കണം.'
  },
  {
    topic: 'Singular / Plural',
    wrong: 'The two childs are playing football.',
    correct: 'The two children are playing football.',
    explanationMl: '"Child" എന്നതിന്റെ ബഹുവചനം "childs" അല്ല, "children" എന്നാണ്.'
  }
];

export const LearnView: React.FC<LearnViewProps> = ({
  progress,
  onUpdateProgress,
  onNavigate,
}) => {
  const isMl = progress.lang === 'ml';
  const selectedBand = progress.selectedLevel === 'Advanced' ? 'Advanced' : progress.selectedLevel === 'Intermediate' ? 'Intermediate' : 'Beginner';
  
  const [activeTab, setActiveTab] = useState<LearnTab>('dictionary');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<string>('All');
  const [audioActiveId, setAudioActiveId] = useState<string | null>(null);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>('pronouns');

  // Combined full dictionary
  const allVocabulary: VocabItem[] = useMemo(() => {
    return [...VOCABULARY_LIST, ...LEVEL_VOCABULARY_LIST];
  }, []);

  // Filtered dictionary
  const filteredVocabulary = useMemo(() => {
    return allVocabulary.filter((item) => {
      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchLevel = selectedLevelFilter === 'All' || item.level === selectedLevelFilter || (!item.level && selectedLevelFilter === 'Beginner');
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.word.toLowerCase().includes(q) ||
        item.malayalam.includes(q) ||
        item.phonetic.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q);
      return matchCategory && matchLevel && matchSearch;
    });
  }, [allVocabulary, selectedCategory, selectedLevelFilter, searchQuery]);

  // Combined grammar topics
  const allGrammarTopics: GrammarTopic[] = useMemo(() => {
    return [...GRAMMAR_TOPICS, ...LEVEL_GRAMMAR_TOPICS];
  }, []);

  const handlePlayAudio = (text: string, id: string) => {
    setAudioActiveId(id);
    speakText(text, 'en-US', () => setAudioActiveId(null));
  };

  const handleToggleLearnedWord = (wordId: string) => {
    const isLearned = progress.wordsLearned.includes(wordId);
    triggerRewardEffect(false);
    onUpdateProgress((prev) => {
      let updatedLearned = [...prev.wordsLearned];
      let newXp = prev.xp;
      let newCoins = prev.coins;

      if (isLearned) {
        updatedLearned = updatedLearned.filter((id) => id !== wordId);
      } else {
        updatedLearned.push(wordId);
        newXp += 10;
        newCoins += 1;
      }

      return {
        ...prev,
        wordsLearned: updatedLearned,
        xp: newXp,
        level: Math.floor(newXp / 100) + 1,
        coins: newCoins
      };
    });
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    allVocabulary.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return ['All', ...Array.from(set)];
  }, [allVocabulary]);

  return (
    <div className="space-y-4 sm:space-y-6 pb-12 animate-fade-in">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-800 shadow-md sm:shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 sm:gap-6">
          <div className="space-y-1 sm:space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 text-white text-[11px] sm:text-xs font-semibold backdrop-blur-md">
              <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#37D6A0] shrink-0" />
              <span>{isMl ? 'ഇംഗ്ലീഷ് പഠന കലവറ' : 'Knowledge & Reference Center'}</span>
            </div>
            <h1 className="text-lg sm:text-3xl font-black tracking-tight">
              {isMl ? 'പഠന കേന്ദ്രം (Learn Hub)' : 'English Learn Hub'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-malayalam line-clamp-2 sm:line-clamp-none">
              {isMl
                ? '50+ വാക്കുകളടങ്ങിയ സമ്പൂർണ്ണ നിഘണ്ടു, വ്യാകരണ ഭാഗങ്ങൾ (Parts of Speech), വ്യക്തമായ നിയമങ്ങളും ഉദാഹരണങ്ങളും.'
                : 'Interactive vocabulary dictionary with audio pronunciation, comprehensive grammar rules, and parts of speech explained with Malayalam guidance.'}
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-2 sm:gap-3 bg-white/10 backdrop-blur-md border border-white/15 p-2 sm:p-4 rounded-xl sm:rounded-2xl shrink-0 w-full md:w-auto justify-around sm:justify-start">
            <div className="text-center px-1 sm:px-2">
              <div className="text-base sm:text-2xl font-black text-[#37D6A0] tabular-nums">
                {allVocabulary.length}
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-medium">
                {isMl ? 'വാക്കുകൾ' : 'Total Words'}
              </div>
            </div>
            <div className="w-px h-6 sm:h-8 bg-white/20" />
            <div className="text-center px-1 sm:px-2">
              <div className="text-base sm:text-2xl font-black text-amber-400 tabular-nums">
                {allGrammarTopics.length}
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-medium">
                {isMl ? 'വിഷയങ്ങൾ' : 'Topics'}
              </div>
            </div>
            <div className="w-px h-6 sm:h-8 bg-white/20" />
            <div className="text-center px-1 sm:px-2">
              <div className="text-base sm:text-2xl font-black text-[#4F7CFF] tabular-nums">
                {progress.wordsLearned.length}
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-300 font-medium">
                {isMl ? 'പഠിച്ചവ' : 'Learned'}
              </div>
            </div>
          </div>
        </div>

        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#4F7CFF]/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Main Mode Tabs */}
      <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-xl w-full overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('dictionary')}
          className={`flex-1 min-w-[130px] sm:min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'dictionary'
              ? 'bg-[#4F7CFF] text-white shadow-md shadow-[#4F7CFF]/25'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>{isMl ? `നിഘണ്ടു (${allVocabulary.length})` : `Dictionary (${allVocabulary.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('grammar_rules')}
          className={`flex-1 min-w-[130px] sm:min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'grammar_rules'
              ? 'bg-[#8055E8] text-white shadow-md shadow-[#8055E8]/25'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>{isMl ? 'നിയമങ്ങൾ' : 'Grammar Rules'}</span>
        </button>

        <button
          onClick={() => setActiveTab('parts_of_speech')}
          className={`flex-1 min-w-[130px] sm:min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'parts_of_speech'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{isMl ? 'വിഭാഗങ്ങൾ' : 'Parts of Speech'}</span>
        </button>
      </div>

      {/* SECTION 1: ALL WORD DICTIONARY */}
      {activeTab === 'dictionary' && (
        <div className="space-y-5">
          {/* Search & Filter Toolbar */}
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs sm:shadow-sm space-y-2.5 sm:space-y-4">
            <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 items-stretch md:items-center justify-between">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isMl ? 'ഇംഗ്ലീഷ് അല്ലെങ്കിൽ മലയാളം വാക്ക് തിരയുക...' : 'Search English word, phonetic, or Malayalam meaning...'}
                  className="w-full pl-8 sm:pl-9 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#4F7CFF]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Level Filter Dropdown */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 overflow-x-auto pb-0.5 scrollbar-none">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Level:</span>
                {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedLevelFilter(lvl)}
                    className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all ${
                      selectedLevelFilter === lvl
                        ? 'bg-[#4F7CFF] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0">
                Category:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Match Counter */}
            <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500 pt-1.5 sm:pt-2 border-t border-slate-100">
              <span>Showing {filteredVocabulary.length} of {allVocabulary.length} words</span>
              <span className="font-bold text-[#4F7CFF]">
                {progress.wordsLearned.length} mastered
              </span>
            </div>
          </div>

          {/* Dictionary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {filteredVocabulary.map((word) => {
              const isLearned = progress.wordsLearned.includes(word.id);
              const isAudioActive = audioActiveId === word.id;

              return (
                <div
                  key={word.id}
                  className={`p-3.5 sm:p-5 rounded-xl sm:rounded-3xl border transition-all space-y-2 sm:space-y-3 bg-white hover:shadow-md relative group ${
                    isLearned
                      ? 'border-emerald-300 shadow-xs'
                      : 'border-slate-200 hover:border-[#4F7CFF]/50'
                  }`}
                >
                  {/* Top Row: Emoji, Audio & Learned Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl sm:text-3xl p-1 sm:p-1.5 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
                        {word.emoji}
                      </span>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg bg-slate-100 text-slate-600">
                        {word.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      {/* Audio Button */}
                      <button
                        onClick={() => handlePlayAudio(word.word, word.id)}
                        className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition-all ${
                          isAudioActive
                            ? 'bg-[#4F7CFF] text-white animate-pulse'
                            : 'bg-blue-50 text-[#4F7CFF] hover:bg-blue-100'
                        }`}
                        title="Listen pronunciation"
                      >
                        <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </button>

                      {/* Mark as Learned Toggle */}
                      <button
                        onClick={() => handleToggleLearnedWord(word.id)}
                        className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition-all ${
                          isLearned
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={isLearned ? 'Marked as Learned' : 'Mark as Learned (+10 XP)'}
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                      </button>
                    </div>
                  </div>

                  {/* Word Details */}
                  <div>
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                        {word.word}
                      </h3>
                      {word.level && (
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400">
                          {word.level}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-400 font-mono mt-0.5">
                      {word.phonetic}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#8055E8] font-malayalam mt-1">
                      {word.malayalam}
                    </div>
                  </div>

                  {/* Example Sentence Box */}
                  <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-2xl bg-slate-50 border border-slate-100 text-[11px] sm:text-xs space-y-0.5 sm:space-y-1">
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="italic font-medium">"{word.exampleEn}"</span>
                      <button
                        onClick={() => handlePlayAudio(word.exampleEn, `ex_${word.id}`)}
                        className="text-[#4F7CFF] hover:underline shrink-0 ml-1.5"
                        title="Listen example"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-slate-400 font-malayalam text-[10px] sm:text-[11px]">
                      {word.exampleMl}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredVocabulary.length === 0 && (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No words found</h3>
              <p className="text-xs text-slate-500">
                Try searching with another English or Malayalam keyword or change your filter.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedLevelFilter('All');
                }}
                className="px-4 py-2 bg-[#4F7CFF] text-white text-xs font-bold rounded-xl"
              >
                Reset Search
              </button>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: GRAMMAR PARTS & RULES */}
      {activeTab === 'grammar_rules' && (
        <div className="space-y-4 sm:space-y-6">
          {/* Quick Intro Banner */}
          <div className="bg-purple-50 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-purple-200 text-purple-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-0.5 sm:space-y-1">
              <h3 className="font-extrabold text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8055E8] shrink-0" />
                <span>{isMl ? 'ഇംഗ്ലീഷ് വ്യാകരണ നിയമങ്ങൾ' : 'English Grammar Rulebook'}</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-purple-800 font-malayalam line-clamp-2 sm:line-clamp-none">
                {isMl
                  ? 'മലയാളികൾ സാധാരണയായി വരുത്തുന്ന തെറ്റുകളും ശരിയായ രീതിയും ഒപ്പം എളുപ്പമുള്ള വ്യാകരണ നിയമങ്ങളും താഴെ വായിക്കാം.'
                  : 'Rules, structures, clear Malayalam explanations, and practical examples for each core grammar concept.'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('games')}
              className="px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#8055E8] hover:bg-[#6C42D3] text-white text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shadow-xs active:scale-95 transition-all shrink-0"
            >
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
              <span>{isMl ? 'ക്വസ്റ്റ് കളിക്കൂ' : 'Play Quests'}</span>
            </button>
          </div>

          {/* Grammar Topics Accordion List */}
          <div className="space-y-2.5 sm:space-y-4">
            {allGrammarTopics.map((topic) => {
              const isExpanded = expandedTopicId === topic.id;
              const isDone = progress.completedLessons.includes(`grammar_${topic.id}`);

              return (
                <div
                  key={topic.id}
                  className="bg-white rounded-xl sm:rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-slate-300 transition-all"
                >
                  {/* Topic Header Toggle */}
                  <button
                    onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                    className="w-full p-3.5 sm:p-6 text-left flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3.5">
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-2xl flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${
                        isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-purple-100 text-[#8055E8]'
                      }`}>
                        {isDone ? <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" /> : <Layers className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <h3 className="font-extrabold text-slate-900 text-xs sm:text-lg">
                            {isMl ? topic.titleMl : topic.titleEn}
                          </h3>
                          {topic.level && (
                            <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-[#4F7CFF]">
                              {topic.level}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-500 font-malayalam mt-0.5 line-clamp-1 sm:line-clamp-none">
                          {isMl ? topic.descriptionMl : topic.descriptionEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      <span className="hidden sm:inline-block text-xs font-bold text-slate-400">
                        {topic.questions.length} Quizzes
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="p-6 pt-0 border-t border-slate-100 space-y-5 animate-fade-in">
                      {/* Rules List in Malayalam */}
                      <div className="space-y-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                          {isMl ? 'പ്രധാന നിയമങ്ങൾ (Core Rules):' : 'Key Rules & Patterns:'}
                        </span>
                        <div className="space-y-2">
                          {topic.rulesMl.map((rule, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-800 font-malayalam leading-relaxed flex items-start gap-2.5"
                            >
                              <span className="w-5 h-5 rounded-full bg-[#8055E8]/10 text-[#8055E8] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span>{rule}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Example Sentences */}
                      <div className="space-y-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                          {isMl ? 'ഉദാഹരണ വാക്യങ്ങൾ (Examples):' : 'Example Sentences with Audio:'}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {topic.questions.slice(0, 4).map((q, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900">
                                  {q.correctAnswer}
                                </span>
                                <button
                                  onClick={() => handlePlayAudio(q.correctAnswer, `q_${q.id}`)}
                                  className="text-[#4F7CFF] hover:scale-105 transition-transform"
                                  title="Pronounce"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-slate-600 font-malayalam text-[11px] leading-relaxed">
                                {q.explanationMl}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Jump to Quiz CTA */}
                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <span className="text-xs text-slate-600 font-malayalam">
                          {isMl
                            ? 'ഈ നിയമങ്ങൾ ചോദ്യങ്ങളിലൂടെ നേരിട്ട് പരിശീലിക്കണോ?'
                            : 'Test your understanding with interactive quizzes for this topic!'}
                        </span>
                        <button
                          onClick={() => onNavigate('games')}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                        >
                          <span>{isMl ? 'ഈ ചോദ്യങ്ങൾ പരിശീലിക്കുക' : 'Practice This Topic'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Common Mistakes Section */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200/90 shadow-xs sm:shadow-sm space-y-3.5 sm:space-y-5">
            <div className="border-b border-slate-100 pb-2.5 sm:pb-3">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-500 bg-amber-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg">
                Common Malayalam Learner Pitfalls
              </span>
              <h2 className="text-base sm:text-xl font-black text-slate-900 mt-1.5 sm:mt-2">
                {isMl ? 'സാധാരണ വരുത്തുന്ന തെറ്റുകളും ശരിയായ രീതിയും' : 'Common Mistakes vs Correct English'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 font-malayalam mt-0.5 sm:mt-1">
                {isMl
                  ? 'മലയാളത്തിൽ നിന്ന് നേരിട്ട് വിവർത്തനം ചെയ്യുമ്പോൾ സംഭവിക്കുന്ന പ്രധാന തെറ്റുകൾ തിരുത്താം:'
                  : 'Avoid these frequent translation traps and speak naturally:'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
              {COMMON_MISTAKES.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/90 space-y-1.5 sm:space-y-2 bg-slate-50/50"
                >
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#4F7CFF] bg-blue-50 px-2 py-0.5 rounded">
                    {item.topic}
                  </span>
                  
                  {/* Wrong version */}
                  <div className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-red-600 bg-red-50 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-red-200">
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-red-500 mt-0.5 stroke-[2.5]" />
                    <div>
                      <span className="font-bold block">തെറ്റ് (Wrong):</span>
                      <span className="line-through">{item.wrong}</span>
                    </div>
                  </div>

                  {/* Correct version */}
                  <div className="flex items-start gap-2 text-[11px] sm:text-xs font-medium text-emerald-800 bg-emerald-50 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-emerald-200">
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-emerald-600 mt-0.5 stroke-[3]" />
                    <div>
                      <span className="font-bold block">ശരി (Correct):</span>
                      <span className="font-bold">{item.correct}</span>
                    </div>
                  </div>

                  {/* Explanation in Malayalam */}
                  <p className="text-[10px] sm:text-[11px] text-slate-600 font-malayalam pt-0.5 sm:pt-1 leading-relaxed">
                    💡 <span className="font-bold">കാരണം:</span> {item.explanationMl}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: PARTS OF SPEECH (ഭാഷാ വിഭാഗങ്ങൾ) */}
      {activeTab === 'parts_of_speech' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="bg-white p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs sm:shadow-sm space-y-1 sm:space-y-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg">
              Foundational English Grammar
            </span>
            <h2 className="text-base sm:text-2xl font-black text-slate-900">
              {isMl ? '7 പ്രധാന ഭാഷാ വിഭാഗങ്ങൾ (Parts of Speech)' : 'Parts of Speech Guide'}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-600 font-malayalam leading-relaxed">
              {isMl
                ? 'ഇംഗ്ലീഷിലെ എല്ലാ വാക്കുകളും അവയുടെ ധർമ്മമനുസരിച്ച് വിവിധ വിഭാഗങ്ങളായി തിരിച്ചിരിക്കുന്നു. ഇവ മനസ്സിലാക്കിയാൽ വാക്യങ്ങൾ തെറ്റുകൂടാതെ സ്വയം നിർമ്മിക്കാൻ സാധിക്കും.'
                : 'Every word in an English sentence belongs to one of these core categories based on how it functions.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-5">
            {PARTS_OF_SPEECH.map((part) => (
              <div
                key={part.id}
                className="bg-white rounded-xl sm:rounded-3xl p-3.5 sm:p-6 border border-slate-200 shadow-xs sm:shadow-sm space-y-2.5 sm:space-y-4 hover:border-[#4F7CFF]/50 transition-all group"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:pb-3">
                  <div>
                    <h3 className="text-base sm:text-xl font-black text-slate-900 group-hover:text-[#4F7CFF] transition-colors">
                      {part.nameEn}
                    </h3>
                    <span className="text-xs sm:text-sm font-bold text-[#8055E8] font-malayalam">
                      {part.nameMl}
                    </span>
                  </div>
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 text-slate-500 font-bold text-xs flex items-center justify-center">
                    {part.nameEn.charAt(0)}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <p className="text-slate-800 font-medium">
                    {part.definitionEn}
                  </p>
                  <p className="text-slate-500 font-malayalam leading-relaxed text-[11px] sm:text-xs">
                    {part.definitionMl}
                  </p>
                </div>

                {/* Example Words */}
                <div className="space-y-1">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Examples (ഉദാഹരണങ്ങൾ):
                  </span>
                  <div className="flex flex-wrap gap-1 sm:gap-1.5">
                    {part.examplesEn.map((ex, exIdx) => (
                      <span
                        key={exIdx}
                        className="px-2 py-0.5 rounded-lg sm:rounded-xl bg-slate-100 text-slate-800 text-[11px] sm:text-xs font-semibold"
                      >
                        {ex} ({part.examplesMl[exIdx]})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sample Sentence with Audio */}
                <div className="p-2.5 sm:p-3.5 rounded-lg sm:rounded-2xl bg-blue-50/70 border border-blue-100 text-xs space-y-0.5 sm:space-y-1">
                  <div className="flex items-center justify-between text-slate-900 font-bold">
                    <span>"{part.sampleSentence}"</span>
                    <button
                      onClick={() => handlePlayAudio(part.sampleSentence, `pos_${part.id}`)}
                      className="text-[#4F7CFF] hover:scale-105 transition-transform"
                      title="Listen"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-500 font-malayalam text-[10px] sm:text-[11px]">
                    {part.sampleSentenceMl}
                  </p>
                </div>

                {/* Malayalam Tip */}
                <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-amber-50/60 border border-amber-200/70 text-[10px] sm:text-[11px] text-amber-900 font-malayalam leading-relaxed">
                  💡 <span className="font-bold">ഓർക്കാൻ:</span> {part.tipMl}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
