import React, { useState, useMemo } from 'react';
import { UserProgress, VocabItem } from '../types';
import { VOCABULARY_LIST } from '../data/vocabulary';
import { LEVEL_VOCABULARY_LIST } from '../data/levelVocabulary';
import { speakText } from '../utils/speech';
import { triggerRewardEffect } from '../utils/storage';
import { 
  Volume2, 
  Check, 
  X, 
  Sparkles, 
  RotateCcw, 
  HelpCircle, 
  Grid, 
  Play, 
  Headphones, 
  Shuffle,
  BookOpen
} from 'lucide-react';

interface VocabularyGameProps {
  progress: UserProgress;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
}

type VocabMode = 'quiz' | 'match' | 'spelling' | 'picture' | 'listen';

export const VocabularyGame: React.FC<VocabularyGameProps> = ({
  progress,
  onUpdateProgress,
}) => {
  const isMl = progress.lang === 'ml';
  const selectedBand = progress.selectedLevel === 'Advanced' ? 'Advanced' : progress.selectedLevel === 'Intermediate' ? 'Intermediate' : 'Beginner';
  const availableVocabulary = [...VOCABULARY_LIST, ...LEVEL_VOCABULARY_LIST].filter((item) => !item.level || selectedBand === 'Advanced' || item.level === selectedBand);

  const [activeMode, setActiveMode] = useState<VocabMode>('quiz');
  const [currentWordIndex, setCurrentWordIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [audioActiveId, setAudioActiveId] = useState<string | null>(null);


  // Matching game state
  const [matchSelectedEn, setMatchSelectedEn] = useState<string | null>(null);
  const [matchSelectedMl, setMatchSelectedMl] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [mismatchPair, setMismatchPair] = useState<{ enId: string; mlId: string } | null>(null);

  // Spelling game state
  const [spellingInput, setSpellingInput] = useState<string[]>([]);

  const safeVocabulary = availableVocabulary.length ? availableVocabulary : VOCABULARY_LIST;
  const currentWord = safeVocabulary[currentWordIndex % safeVocabulary.length];

  // Options for Meaning Quiz
  const quizOptions = useMemo(() => {
    const distractors = availableVocabulary
      .filter((v) => v.id !== currentWord.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
      .map((v) => v.malayalam);
    const all = [currentWord.malayalam, ...distractors];
    return all.sort(() => 0.5 - Math.random());
  }, [currentWordIndex, availableVocabulary]);

  // Options for Picture Quiz
  const pictureOptions = useMemo(() => {
    const distractors = availableVocabulary
      .filter((v) => v.id !== currentWord.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
      .map((v) => v.word);
    const all = [currentWord.word, ...distractors];
    return all.sort(() => 0.5 - Math.random());
  }, [currentWordIndex]);

  // 4 words for Match Tiles
  const matchBatch = useMemo(() => {
    const list = safeVocabulary;
    const batchSize = Math.min(4, list.length);
    const start = (currentWordIndex * 4) % list.length;
    return Array.from({ length: batchSize }, (_, offset) => list[(start + offset) % list.length]);
  }, [currentWordIndex, safeVocabulary]);

  const matchEnglishWords = useMemo(() => {
    return [...matchBatch].sort(() => 0.5 - Math.random());
  }, [matchBatch]);

  const matchMalayalamWords = useMemo(() => {
    return [...matchBatch].sort(() => 0.5 - Math.random());
  }, [matchBatch]);

  // Missing letter for spelling game
  const missingLetterIndex = useMemo(() => {
    const letters = currentWord.word.split('');
    // pick index between 1 and length-2 if possible
    if (letters.length <= 3) return 1;
    return Math.floor(Math.random() * (letters.length - 2)) + 1;
  }, [currentWordIndex]);

  const targetLetter = currentWord.word[missingLetterIndex]?.toUpperCase();

  const spellingCandidateLetters = useMemo(() => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const fakeLetters = alphabet
      .filter((l) => l !== targetLetter)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    return [targetLetter, ...fakeLetters].sort(() => 0.5 - Math.random());
  }, [currentWord, missingLetterIndex, targetLetter]);

  const handlePlayWordAudio = (word: string, id: string) => {
    setAudioActiveId(id);
    speakText(word, 'en-US', () => setAudioActiveId(null));
  };

  const handleAnswerSubmit = (chosen: string, isCorrect: boolean) => {
    if (hasAnswered) return;
    setSelectedOption(chosen);
    setHasAnswered(true);
    setIsAnswerCorrect(isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
      triggerRewardEffect(false);

      // Award XP & add word to learned words
      onUpdateProgress((prev) => {
        const isNewWord = !prev.wordsLearned.includes(currentWord.id);
        const newLearned = isNewWord ? [...prev.wordsLearned, currentWord.id] : prev.wordsLearned;
        if (!isNewWord) return prev;
        const newXp = prev.xp + 10;
        const newLevel = Math.floor(newXp / 100) + 1;
        return {
          ...prev,
          xp: newXp,
          level: newLevel,
          coins: prev.coins + 2,
          wordsLearned: newLearned,
        };
      });
    }
  };

  const handleNextWord = () => {
    setSelectedOption(null);
    setHasAnswered(false);
    setIsAnswerCorrect(null);
    setCurrentWordIndex((prev) => (prev + 1) % availableVocabulary.length);
  };

  // Match tile click
  const handleMatchSelect = (type: 'en' | 'ml', id: string) => {
    if (mismatchPair) return; // ignore clicks during mismatch animation
    if (type === 'en') {
      setMatchSelectedEn(id);
      if (matchSelectedMl) {
        checkMatchPair(id, matchSelectedMl);
      }
    } else {
      setMatchSelectedMl(id);
      if (matchSelectedEn) {
        checkMatchPair(matchSelectedEn, id);
      }
    }
  };

  const checkMatchPair = (enId: string, mlId: string) => {
    if (enId === mlId) {
      // Match found!
      const newMatches = [...matchedPairs, enId];
      setMatchedPairs(newMatches);
      setMatchSelectedEn(null);
      setMatchSelectedMl(null);
      setMismatchPair(null);
      triggerRewardEffect(false);

      onUpdateProgress((prev) => {
        if (prev.wordsLearned.includes(enId)) return prev;
        const newXp = prev.xp + 15;
        return { ...prev, xp: newXp, level: Math.floor(newXp / 100) + 1, coins: prev.coins + 3, wordsLearned: [...prev.wordsLearned, enId] };
      });

      if (newMatches.length >= 4) {
        // Complete batch
        setTimeout(() => {
          setMatchedPairs([]);
          setCurrentWordIndex((prev) => prev + 1);
        }, 800);
      }
    } else {
      // Mismatch: Mark clicked pair in RED with shake animation
      setMismatchPair({ enId, mlId });
      setTimeout(() => {
        setMismatchPair(null);
        setMatchSelectedEn(null);
        setMatchSelectedMl(null);
      }, 700);
    }
  };


  return (
    <div className="space-y-3.5 sm:space-y-6 pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs sm:shadow-sm">
        <div className="space-y-1">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#37D6A0] bg-emerald-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg inline-block">
            {isMl ? `${availableVocabulary.length} വാക്കുകൾ · ${selectedBand}` : `${availableVocabulary.length} Words · ${selectedBand}`}
          </span>
          <h1 className="text-lg sm:text-2xl font-black text-slate-900">
            {isMl ? 'പദസമ്പത്ത് ക്വസ്റ്റ് (Vocabulary Quest)' : 'Vocabulary Games'}
          </h1>
          <p className="text-[11px] sm:text-sm text-slate-600 font-malayalam line-clamp-2 sm:line-clamp-none">
            {isMl
              ? 'അർത്ഥം കണ്ടെത്തുക, വാക്കുകൾ പൊരുത്തപ്പെടുത്തുക, അക്ഷരങ്ങൾ കൂട്ടിച്ചേർക്കുക'
              : 'Interactive drills with Malayalam meanings, audio pronunciation, and example sentences.'}
          </p>
        </div>

        {/* Words Learned Tracker */}
        <div className="bg-slate-50 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl border border-slate-200 text-xs shrink-0 self-stretch sm:self-auto flex items-center justify-between sm:block">
          <div className="text-slate-500 font-medium text-[10px] sm:text-[11px]">
            {isMl ? 'പഠിച്ച വാക്കുകൾ' : 'Learned Words'}
          </div>
          <div className="text-sm sm:text-lg font-black text-[#4F7CFF] tabular-nums">
            {progress.wordsLearned.length} / {availableVocabulary.length}
          </div>
        </div>
      </div>

      {/* Game Mode Selector Tabs */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'quiz' as VocabMode, labelEn: '1. Meaning Quiz', labelMl: '1. അർത്ഥം കണ്ടെത്തൂ' },
          { id: 'match' as VocabMode, labelEn: '2. Word Match', labelMl: '2. പൊരുത്തപ്പെടുത്തൂ' },
          { id: 'spelling' as VocabMode, labelEn: '3. Spell Letters', labelMl: '3. അക്ഷരം എഴുതൂ' },
          { id: 'picture' as VocabMode, labelEn: '4. Picture Word', labelMl: '4. ചിത്ര പൊരുത്തം' },
          { id: 'listen' as VocabMode, labelEn: '5. Listen & Guess', labelMl: '5. കേട്ടു പറയൂ' },
        ].map((mode) => (
          <button
            key={mode.id}
            onClick={() => {
              setActiveMode(mode.id);
              setSelectedOption(null);
              setHasAnswered(false);
              setIsAnswerCorrect(null);
              setMismatchPair(null);
              setMatchSelectedEn(null);
              setMatchSelectedMl(null);
            }}
            className={`px-3 py-1.5 sm:px-3.5 sm:py-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all min-h-[36px] sm:min-h-[42px] flex items-center ${
              activeMode === mode.id
                ? 'bg-[#4F7CFF] text-white shadow-xs sm:shadow-md shadow-[#4F7CFF]/20 scale-102'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className={isMl ? 'font-malayalam' : ''}>
              {isMl ? mode.labelMl : mode.labelEn}
            </span>
          </button>
        ))}
      </div>

      {/* MODE 1: CHOOSE CORRECT MALAYALAM MEANING */}
      {activeMode === 'quiz' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200 shadow-xs sm:shadow-sm space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-100 pb-3">
            <span>Word {currentWordIndex + 1} of {availableVocabulary.length}</span>
            <span className="font-bold text-[#4F7CFF]">+{10} XP for correct answer</span>
          </div>

          {/* Word Card */}
          <div className="text-center space-y-3 py-4">
            <span className="text-4xl">{currentWord.emoji}</span>
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                {currentWord.word}
              </h2>
              <button
                onClick={() => handlePlayWordAudio(currentWord.word, 'main_quiz')}
                className="w-9 h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-[#4F7CFF] flex items-center justify-center shadow-sm active:scale-95 transition-transform"
                title="Listen audio"
              >
                <Volume2 className={`w-5 h-5 ${audioActiveId === 'main_quiz' ? 'animate-pulse' : ''}`} />
              </button>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              {currentWord.phonetic}
            </p>
            <p className="text-xs text-slate-500 font-medium font-malayalam">
              {isMl ? 'ഈ വാക്കിന്റെ ശരിയായ മലയാള അർത്ഥം ഏതാണ്?' : 'Choose the correct Malayalam meaning:'}
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quizOptions.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentWord.malayalam;

              let btnStyle = 'border-slate-200 hover:border-[#4F7CFF] bg-slate-50/50 text-slate-800 hover:bg-blue-50/30';
              if (hasAnswered) {
                if (isCorrect) {
                  // Correct answer: prominently green
                  btnStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-300 shadow-sm';
                } else if (isSelected) {
                  // Clicked wrong answer: prominently RED with shake animation
                  btnStyle = 'border-2 border-red-500 bg-red-50 text-red-950 font-bold ring-2 ring-red-300 shadow-sm animate-shake';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50/40 text-slate-400 opacity-50';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnswered}
                  onClick={() => handleAnswerSubmit(opt, isCorrect)}
                  className={`p-4 rounded-2xl border text-sm font-semibold font-malayalam transition-all flex items-center justify-between text-left ${btnStyle}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-black/5 flex items-center justify-center text-xs font-mono font-bold text-slate-500">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {hasAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'ശരി' : 'Correct'}</span>
                    </span>
                  )}
                  {hasAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full shrink-0">
                      <X className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'തെറ്റ്' : 'Wrong'}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Result Banner */}
          {hasAnswered && (
            <div className="space-y-3 animate-pop">
              {isAnswerCorrect ? (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-emerald-800">
                      {isMl ? 'മികച്ചത്! ശരിയായ ഉത്തരം!' : 'Awesome! Correct Answer!'}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium font-malayalam">
                      {currentWord.word} = {currentWord.malayalam} (+10 XP)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 border-2 border-red-500 text-red-950 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <X className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-red-600">
                      {isMl ? 'തെറ്റായ ഉത്തരം!' : 'Wrong Answer!'}
                    </p>
                    <p className="text-xs text-red-900 font-medium font-malayalam">
                      {isMl ? 'ശരിയായ ഉത്തരം' : 'Correct answer'}: <span className="font-bold underline text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">{currentWord.malayalam}</span> ({currentWord.word})
                    </p>
                  </div>
                </div>
              )}

              {/* Example Sentence */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <div className="font-bold text-slate-700 flex items-center justify-between">
                  <span>Example Sentence:</span>
                  <button
                    onClick={() => handlePlayWordAudio(currentWord.exampleEn, 'example_quiz')}
                    className="text-[#4F7CFF] flex items-center gap-1 font-semibold hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                </div>
                <p className="text-slate-900 font-medium italic">"{currentWord.exampleEn}"</p>
                <p className="text-slate-500 font-malayalam">{currentWord.exampleMl}</p>

                <button
                  onClick={handleNextWord}
                  className="w-full mt-3 py-3 rounded-xl bg-[#4F7CFF] text-white font-bold text-sm shadow-md hover:bg-[#3E6DE8] transition-all"
                >
                  {isMl ? 'അടുത്ത വാക്ക്' : 'Next Word'} →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: MATCH ENGLISH WORDS WITH MALAYALAM MEANINGS */}
      {activeMode === 'match' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200 shadow-xs sm:shadow-sm space-y-4 sm:space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              {isMl ? 'വാക്കുകൾ പൊരുത്തപ്പെടുത്തുക' : 'Word Match Tiles'}
            </h2>
            <p className="text-xs text-slate-500 font-malayalam">
              {isMl
                ? 'ഇംഗ്ലീഷ് വാക്കിൽ തൊട്ട് അതിന്റെ ശരിയായ മലയാള അർത്ഥത്തിൽ തൊടുക'
                : 'Tap an English word and then tap its matching Malayalam meaning.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* English Column */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-400 block text-center uppercase tracking-wider">
                English
              </span>
              {matchEnglishWords.map((item) => {
                const isMatched = matchedPairs.includes(item.id);
                const isSelected = matchSelectedEn === item.id;
                const isMismatched = mismatchPair?.enId === item.id;

                return (
                  <button
                    key={item.id}
                    disabled={isMatched || mismatchPair !== null}
                    onClick={() => handleMatchSelect('en', item.id)}
                    className={`w-full p-3.5 rounded-2xl border text-sm font-bold transition-all flex items-center justify-between ${
                      isMatched
                        ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-800 opacity-70'
                        : isMismatched
                        ? 'border-2 border-red-500 bg-red-100 text-red-900 animate-shake ring-2 ring-red-300'
                        : isSelected
                        ? 'border-2 border-[#4F7CFF] bg-blue-50 text-[#4F7CFF] shadow-sm ring-2 ring-[#4F7CFF]/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.word}</span>
                    {isMatched && <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />}
                    {isMismatched && <X className="w-4 h-4 text-red-600 stroke-[3]" />}
                  </button>
                );
              })}
            </div>

            {/* Malayalam Column */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-400 block text-center uppercase tracking-wider">
                മലയാളം
              </span>
              {matchMalayalamWords.map((item) => {
                const isMatched = matchedPairs.includes(item.id);
                const isSelected = matchSelectedMl === item.id;
                const isMismatched = mismatchPair?.mlId === item.id;

                return (
                  <button
                    key={item.id}
                    disabled={isMatched || mismatchPair !== null}
                    onClick={() => handleMatchSelect('ml', item.id)}
                    className={`w-full p-3.5 rounded-2xl border text-sm font-bold font-malayalam transition-all flex items-center justify-between ${
                      isMatched
                        ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-800 opacity-70'
                        : isMismatched
                        ? 'border-2 border-red-500 bg-red-100 text-red-900 animate-shake ring-2 ring-red-300'
                        : isSelected
                        ? 'border-2 border-[#8055E8] bg-purple-50 text-[#8055E8] shadow-sm ring-2 ring-[#8055E8]/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.malayalam}</span>
                    {isMatched && <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />}
                    {isMismatched && <X className="w-4 h-4 text-red-600 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mismatch Warning Alert */}
          {mismatchPair && (
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold animate-shake">
              <X className="w-4 h-4 text-red-600 stroke-[3]" />
              <span>{isMl ? 'തെറ്റായ ജോഡി! ശരിയായ മലയാള അർത്ഥം കണ്ടെത്തൂ.' : 'Incorrect pair! Try matching the right meaning.'}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>Matched: {matchedPairs.length} / 4 pairs</span>
            <button
              onClick={() => {
                setMatchedPairs([]);
                setCurrentWordIndex((prev) => prev + 1);
              }}
              className="text-[#4F7CFF] font-bold flex items-center gap-1 hover:underline"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{isMl ? 'പുതിയ വാക്കുകൾ' : 'New Batch'}</span>
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: FILL IN MISSING LETTERS */}
      {activeMode === 'spelling' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200 shadow-xs sm:shadow-sm space-y-4 sm:space-y-6">
          <div className="text-center space-y-2">
            <span className="text-4xl">{currentWord.emoji}</span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {isMl ? 'വിട്ടുപോയ അക്ഷരം ചേർക്കുക' : 'Fill in the Missing Letter'}
            </h2>
            <p className="text-xs text-slate-500 font-malayalam">
              {currentWord.malayalam} ({currentWord.hint})
            </p>
          </div>

          {/* Letter Boxes */}
          <div className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 py-3 sm:py-4">
            {currentWord.word.split('').map((char, idx) => {
              const isMissing = idx === missingLetterIndex;
              let boxChar = char.toUpperCase();
              let boxStyle = 'border-slate-200 bg-slate-50 text-slate-800';

              if (isMissing) {
                if (!hasAnswered) {
                  boxChar = '?';
                  boxStyle = 'border-[#4F7CFF] bg-blue-50/70 text-[#4F7CFF] border-dashed animate-pulse';
                } else if (isAnswerCorrect) {
                  boxChar = targetLetter;
                  boxStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-black';
                } else {
                  boxChar = selectedOption || '?';
                  boxStyle = 'border-2 border-red-500 bg-red-100 text-red-900 font-black animate-shake';
                }
              }

              return (
                <div
                  key={idx}
                  className={`w-9 h-11 sm:w-12 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-base sm:text-xl font-black border-2 transition-all ${boxStyle}`}
                >
                  {boxChar}
                </div>
              );
            })}
          </div>

          {/* Candidate Letter Tiles */}
          <div className="space-y-3">
            <p className="text-xs text-center text-slate-400 font-bold uppercase tracking-wider">
              {hasAnswered ? (isMl ? 'തിരഞ്ഞെടുത്ത അക്ഷരങ്ങൾ' : 'Candidate Letters') : (isMl ? 'വിട്ടുപോയ അക്ഷരം തിരഞ്ഞെടുക്കൂ:' : 'Select the missing letter:')}
            </p>
            <div className="flex justify-center gap-2 sm:gap-3">
              {spellingCandidateLetters.map((letter, idx) => {
                const isSelected = selectedOption === letter;
                const isCorrect = letter === targetLetter;

                let tileStyle = 'border-2 border-slate-200 hover:border-[#4F7CFF] hover:bg-blue-50 text-slate-800';
                if (hasAnswered) {
                  if (isCorrect) {
                    // Correct letter in GREEN
                    tileStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-300 font-black';
                  } else if (isSelected) {
                    // Wrong clicked letter in RED
                    tileStyle = 'border-2 border-red-500 bg-red-100 text-red-950 ring-2 ring-red-300 font-black animate-shake';
                  } else {
                    tileStyle = 'border-slate-200 bg-slate-50 text-slate-400 opacity-40';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={hasAnswered}
                    onClick={() => {
                      const correct = letter === targetLetter;
                      handleAnswerSubmit(letter, correct);
                    }}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl text-lg sm:text-xl font-black shadow-sm active:scale-95 transition-all relative flex items-center justify-center min-h-[48px] min-w-[48px] ${tileStyle}`}
                  >
                    <span>{letter}</span>
                    {hasAnswered && isCorrect && (
                      <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    {hasAnswered && isSelected && !isCorrect && (
                      <span className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs">
                        <X className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback & Result */}
          {hasAnswered && (
            <div className="space-y-3 animate-pop pt-2">
              {isAnswerCorrect ? (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-emerald-800">
                      {isMl ? 'മികച്ചത്! ശരിയായ അക്ഷരം!' : 'Great job! Correct Letter!'}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium font-malayalam">
                      {currentWord.word} = {currentWord.malayalam} (+10 XP)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 border-2 border-red-500 text-red-950 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <X className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-red-600">
                      {isMl ? 'തെറ്റായ അക്ഷരം!' : 'Wrong Letter!'}
                    </p>
                    <p className="text-xs text-red-900 font-medium font-malayalam">
                      {isMl ? 'ശരിയായ അക്ഷരം' : 'Correct letter'}: <span className="font-bold underline text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">{targetLetter}</span> ({currentWord.word})
                    </p>
                  </div>
                </div>
              )}

              <div className="text-center space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-center gap-2">
                  <span className="font-extrabold text-slate-900 text-lg">
                    {currentWord.word}
                  </span>
                  <button
                    onClick={() => handlePlayWordAudio(currentWord.word, 'spell_audio')}
                    className="w-8 h-8 rounded-full bg-blue-50 text-[#4F7CFF] flex items-center justify-center hover:bg-blue-100 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 font-malayalam">
                  {currentWord.exampleEn} — {currentWord.exampleMl}
                </p>
                <button
                  onClick={handleNextWord}
                  className="w-full py-3 rounded-xl bg-[#4F7CFF] text-white font-bold text-sm shadow-md hover:bg-[#3E6DE8] transition-all"
                >
                  {isMl ? 'അടുത്ത വാക്ക്' : 'Next Word'} →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: PICTURE / VISUAL WORD SELECTION */}
      {activeMode === 'picture' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200 shadow-xs sm:shadow-sm space-y-4 sm:space-y-6">
          <div className="text-center space-y-2">
            <span className="text-6xl inline-block p-4 rounded-3xl bg-slate-50 border border-slate-100 shadow-inner">
              {currentWord.emoji}
            </span>
            <p className="text-xs font-bold text-slate-500 font-malayalam pt-2">
              {isMl ? `ഈ ചിത്രത്തിന് അനുയോജ്യമായ വാക്ക് ഏതാണ്? (${currentWord.malayalam})` : `Choose the English word for this concept:`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {pictureOptions.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentWord.word;

              let btnStyle = 'border-slate-200 hover:border-[#4F7CFF] bg-slate-50/50 text-slate-800 hover:bg-blue-50/30';
              if (hasAnswered) {
                if (isCorrect) {
                  // Correct in GREEN
                  btnStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-300 shadow-sm';
                } else if (isSelected) {
                  // Wrong clicked in RED
                  btnStyle = 'border-2 border-red-500 bg-red-50 text-red-950 font-bold ring-2 ring-red-300 shadow-sm animate-shake';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50/40 text-slate-400 opacity-50';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnswered}
                  onClick={() => handleAnswerSubmit(opt, isCorrect)}
                  className={`p-4 rounded-2xl border text-sm font-bold transition-all flex items-center justify-between text-left ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {hasAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'ശരി' : 'Correct'}</span>
                    </span>
                  )}
                  {hasAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full shrink-0">
                      <X className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'തെറ്റ്' : 'Wrong'}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div className="space-y-3 animate-pop">
              {isAnswerCorrect ? (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-emerald-800">
                      {isMl ? 'മികച്ചത്! ശരിയായ വാക്ക്!' : 'Great job! Correct Word!'}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium font-malayalam">
                      {currentWord.word} = {currentWord.malayalam} (+10 XP)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 border-2 border-red-500 text-red-950 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <X className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-red-600">
                      {isMl ? 'തെറ്റായ ഉത്തരം!' : 'Wrong Answer!'}
                    </p>
                    <p className="text-xs text-red-900 font-medium font-malayalam">
                      {isMl ? 'ശരിയായ വാക്ക്' : 'Correct word'}: <span className="font-bold underline text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">{currentWord.word}</span> ({currentWord.malayalam})
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <p className="text-slate-800 font-bold">
                  {currentWord.word} = {currentWord.malayalam}
                </p>
                <p className="text-slate-500">{currentWord.exampleEn}</p>
                <button
                  onClick={handleNextWord}
                  className="w-full mt-2 py-3 rounded-xl bg-[#4F7CFF] text-white font-bold text-sm shadow-md hover:bg-[#3E6DE8] transition-all"
                >
                  {isMl ? 'അടുത്ത വാക്ക്' : 'Next Word'} →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 5: LISTEN & IDENTIFY THE WORD */}
      {activeMode === 'listen' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-slate-200 shadow-xs sm:shadow-sm space-y-4 sm:space-y-6">
          <div className="text-center space-y-3 py-4">
            <button
              onClick={() => handlePlayWordAudio(currentWord.word, 'listen_challenge')}
              className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#4F7CFF] to-[#8055E8] text-white mx-auto flex items-center justify-center shadow-lg shadow-[#4F7CFF]/25 hover:scale-105 active:scale-95 transition-transform"
            >
              <Headphones className="w-9 h-9" />
            </button>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              {isMl ? 'ബട്ടണിൽ തൊട്ട് ശബ്ദം കേൾക്കുക, വാക്ക് കണ്ടെത്തുക' : 'Tap the audio button, listen carefully and choose the word'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {pictureOptions.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentWord.word;

              let btnStyle = 'border-slate-200 hover:border-[#4F7CFF] bg-slate-50/50 text-slate-800 hover:bg-blue-50/30';
              if (hasAnswered) {
                if (isCorrect) {
                  // Correct in GREEN
                  btnStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-300 shadow-sm';
                } else if (isSelected) {
                  // Wrong in RED
                  btnStyle = 'border-2 border-red-500 bg-red-50 text-red-950 font-bold ring-2 ring-red-300 shadow-sm animate-shake';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50/40 text-slate-400 opacity-50';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={hasAnswered}
                  onClick={() => handleAnswerSubmit(opt, isCorrect)}
                  className={`p-4 rounded-2xl border text-sm font-bold transition-all flex items-center justify-between text-left ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {hasAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'ശരി' : 'Correct'}</span>
                    </span>
                  )}
                  {hasAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full shrink-0">
                      <X className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isMl ? 'തെറ്റ്' : 'Wrong'}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div className="space-y-3 animate-pop">
              {isAnswerCorrect ? (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-emerald-900 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-emerald-800">
                      {isMl ? 'മികച്ചത്! ശരിയായ വാക്ക്!' : 'Great job! Correct Word!'}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium font-malayalam">
                      {currentWord.word} = {currentWord.malayalam} (+10 XP)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 border-2 border-red-500 text-red-950 text-sm font-bold">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <X className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-extrabold text-red-600">
                      {isMl ? 'തെറ്റായ ഉത്തരം!' : 'Wrong Answer!'}
                    </p>
                    <p className="text-xs text-red-900 font-medium font-malayalam">
                      {isMl ? 'ശരിയായ വാക്ക്' : 'Correct word'}: <span className="font-bold underline text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">{currentWord.word}</span> ({currentWord.malayalam})
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-sm">
                    {currentWord.word} — {currentWord.malayalam}
                  </span>
                  <span className="text-slate-400 font-mono">{currentWord.phonetic}</span>
                </div>
                <p className="text-slate-600 font-malayalam">{currentWord.exampleEn} ({currentWord.exampleMl})</p>
                <button
                  onClick={handleNextWord}
                  className="w-full mt-2 py-3 rounded-xl bg-[#4F7CFF] text-white font-bold text-sm shadow-md hover:bg-[#3E6DE8] transition-all"
                >
                  {isMl ? 'അടുത്ത വാക്ക്' : 'Next Word'} →
                </button>
              </div>
            </div>
          )}
        </div>
      )}


    </div>
  );
};
