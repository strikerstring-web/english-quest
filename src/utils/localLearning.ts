import { WritingPrompt, UserLevel } from '../types';

export interface WritingMistakeDetail {
  errorType: string;
  originalSnippet: string;
  correctedSnippet: string;
  ruleExplanationMl: string;
  ruleExplanationEn: string;
}

export interface WritingImprovementTip {
  areaEn: string;
  areaMl: string;
  actionableTip: string;
}

export interface LocalWritingFeedback {
  score: number;
  scoreBreakdown: { grammar: number; vocabulary: number; structure: number; clarity: number };
  originalSentence: string;
  correctedSentence: string;
  explanationMalayalam: string;
  mistakes: WritingMistakeDetail[];
  improvementRoadmap: WritingImprovementTip[];
  betterVocabulary: Array<{ original: string; better: string; malayalam: string }>;
  improvedVersion: string;
  encouragement: string;
}

interface RuleDefinition {
  pattern: RegExp;
  replacement: string;
  errorType: string;
  ruleMl: string;
  ruleEn: string;
}

const ruleDefinitions: RuleDefinition[] = [
  {
    pattern: /\bi am go to\b/gi,
    replacement: 'I am going to',
    errorType: 'Tense / Verb Form',
    ruleMl: '“am / is / are”-ന് ശേഷം ക്രിയയുടെ -ing രൂപമാണ് (continuous form) ഉപയോഗിക്കേണ്ടത്.',
    ruleEn: 'Use the -ing form after am/is/are (e.g. am going).'
  },
  {
    pattern: /\bhe go\b/gi,
    replacement: 'he goes',
    errorType: 'Subject-Verb Agreement',
    ruleMl: 'He/She/It വന്നാൽ Simple Present-ൽ ക്രിയയോടൊപ്പം -s അല്ലെങ്കിൽ -es ചേർക്കണം.',
    ruleEn: 'Add -s or -es to the verb with He/She/It in the present tense.'
  },
  {
    pattern: /\bshe go\b/gi,
    replacement: 'she goes',
    errorType: 'Subject-Verb Agreement',
    ruleMl: 'He/She/It വന്നാൽ Simple Present-ൽ ക്രിയയോടൊപ്പം -s അല്ലെങ്കിൽ -es ചേർക്കണം.',
    ruleEn: 'Add -s or -es to the verb with He/She/It in the present tense.'
  },
  {
    pattern: /\bi has\b/gi,
    replacement: 'I have',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“I” എന്ന subject-നൊപ്പം “have” ആണ് ഉപയോഗിക്കേണ്ടത്, “has” അല്ല.',
    ruleEn: 'Use "have" with "I", not "has".'
  },
  {
    pattern: /\bhe have\b/gi,
    replacement: 'he has',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“He” എന്ന singular subject-നൊപ്പം “has” ആണ് ഉപയോഗിക്കേണ്ടത്.',
    ruleEn: 'Use "has" with "He", not "have".'
  },
  {
    pattern: /\bshe have\b/gi,
    replacement: 'she has',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“She” എന്ന singular subject-നൊപ്പം “has” ആണ് ഉപയോഗിക്കേണ്ടത്.',
    ruleEn: 'Use "has" with "She", not "have".'
  },
  {
    pattern: /\bthey is\b/gi,
    replacement: 'they are',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“They” എന്ന plural subject-നൊപ്പം “are” ആണ് ഉപയോഗിക്കേണ്ടത്.',
    ruleEn: 'Use "are" with plural "They".'
  },
  {
    pattern: /\bwe is\b/gi,
    replacement: 'we are',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“We” എന്ന plural subject-നൊപ്പം “are” ആണ് ഉപയോഗിക്കേണ്ടത്.',
    ruleEn: 'Use "are" with plural "We".'
  },
  {
    pattern: /\byou is\b/gi,
    replacement: 'you are',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“You” എന്ന subject-നൊപ്പം എപ്പോഴും “are” ആണ് വരുന്നത്.',
    ruleEn: 'Use "are" with "You".'
  },
  {
    pattern: /\bhe are\b/gi,
    replacement: 'he is',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“He” ഒരു വ്യക്തിയെ കുറിക്കുന്നതിനാൽ “is” ഉപയോഗിക്കുക.',
    ruleEn: 'Use "is" with singular "He".'
  },
  {
    pattern: /\bshe are\b/gi,
    replacement: 'she is',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“She” ഒരു വ്യക്തിയെ കുറിക്കുന്നതിനാൽ “is” ഉപയോഗിക്കുക.',
    ruleEn: 'Use "is" with singular "She".'
  },
  {
    pattern: /\bi goes\b/gi,
    replacement: 'I go',
    errorType: 'Subject-Verb Agreement',
    ruleMl: '“I” എന്ന subject-നൊപ്പം verb-ൽ -s ചേർക്കരുത്, base verb ഉപയോഗിക്കുക.',
    ruleEn: 'Use base verb "go" with "I", not "goes".'
  },
  {
    pattern: /\bdoes not goes\b/gi,
    replacement: 'does not go',
    errorType: 'Grammar / Auxiliary Verb',
    ruleMl: 'Does not-ന് ശേഷം verb-ന്റെ base രൂപം (go) ഉപയോഗിക്കുക.',
    ruleEn: 'Use base verb after "does not".'
  },
  {
    pattern: /\bbuyed\b/gi,
    replacement: 'bought',
    errorType: 'Irregular Past Tense',
    ruleMl: '“Buy”-യുടെ ഭൂതകാല രൂപം (past form) “bought” ആണ്, “buyed” അല്ല.',
    ruleEn: 'The past tense of "buy" is "bought", not "buyed".'
  },
  {
    pattern: /\bgoed\b/gi,
    replacement: 'went',
    errorType: 'Irregular Past Tense',
    ruleMl: '“Go”-യുടെ past tense രൂപം “went” ആണ്, “goed” എന്നൊരു വാക്കില്ല.',
    ruleEn: 'The past tense of "go" is "went".'
  }
];

const vocabularyUpgrades: Record<string, { better: string; malayalam: string }> = {
  good: { better: 'excellent', malayalam: 'മികച്ചത്' },
  bad: { better: 'unpleasant', malayalam: 'അസുഖകരമായ' },
  very: { better: 'particularly', malayalam: 'പ്രത്യേകിച്ച്' },
  big: { better: 'enormous', malayalam: 'വളരെ വലുതായ' },
  small: { better: 'tiny', malayalam: 'വളരെ ചെറുതായ' },
  happy: { better: 'delighted', malayalam: 'അതിയായ സന്തോഷമുള്ള' },
  sad: { better: 'upset', malayalam: 'വിഷമിച്ച' },
  nice: { better: 'pleasant', malayalam: 'ആനന്ദകരമായ' },
  important: { better: 'essential', malayalam: 'അത്യാവശ്യമായ' },
  interesting: { better: 'fascinating', malayalam: 'വളരെ ആകർഷകമായ' }
};

export function evaluateWritingLocally(text: string, prompt: WritingPrompt, _level: UserLevel | string): LocalWritingFeedback {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const normalized = words.map((word) => word.toLowerCase().replace(/[^a-z']/g, ''));
  const unique = new Set(normalized.filter(Boolean));
  const sentences = text.split(/[.!?]+/).map((sentence) => sentence.trim()).filter(Boolean);

  const detectedMistakes: WritingMistakeDetail[] = [];

  let corrected = text;
  ruleDefinitions.forEach((rule) => {
    const match = text.match(rule.pattern);
    if (match) {
      detectedMistakes.push({
        errorType: rule.errorType,
        originalSnippet: match[0],
        correctedSnippet: rule.replacement,
        ruleExplanationMl: rule.ruleMl,
        ruleExplanationEn: rule.ruleEn
      });
      corrected = corrected.replace(rule.pattern, rule.replacement);
    }
  });

  corrected = corrected
    .replace(/\bi\b/g, 'I')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^([a-z])/, (letter) => letter.toUpperCase());

  const correctedSentence = /[.!?]$/.test(corrected) ? corrected : `${corrected}.`;

  const grammarSignals = (text.match(/\b(am|is|are|was|were|has|have|had|do|does|did|will|can|could|because|although|but|and)\b/gi) || []).length;
  const grammar = Math.min(30, Math.max(12, 17 + Math.min(grammarSignals, 7) - (detectedMistakes.length * 3)));
  const vocabulary = Math.min(25, Math.max(10, 10 + Math.min(unique.size, 12) + (unique.size / Math.max(words.length, 1) > 0.65 ? 2 : 0)));
  const structure = Math.min(25, Math.max(8, 10 + Math.min(sentences.length * 3, 9) + (words.length >= prompt.minWords ? 4 : 0)));
  const relevance = prompt.suggestedKeywords.some((keyword) => normalized.includes(keyword.en.toLowerCase())) ? 4 : 0;
  const clarity = Math.min(20, Math.max(8, 10 + (words.length >= prompt.minWords ? 5 : 0) + relevance + (sentences.length > 0 ? 1 : 0)));
  const score = Math.min(100, Math.max(40, grammar + vocabulary + structure + clarity));

  const betterVocabulary = Object.entries(vocabularyUpgrades)
    .filter(([word]) => normalized.includes(word))
    .slice(0, 4)
    .map(([original, value]) => ({ original, ...value }));

  const improvementRoadmap: WritingImprovementTip[] = [];
  if (detectedMistakes.length > 0) {
    improvementRoadmap.push({
      areaEn: 'Subject-Verb & Tense Agreement',
      areaMl: 'ക്രിയാ രൂപങ്ങൾ (Verbs & Tenses) ശ്രദ്ധിക്കുക',
      actionableTip: 'വാക്യം എഴുതുമ്പോൾ subject ഏകവചനമാണോ (He/She) ബഹുവചനമാണോ (They/We) എന്ന് പരിശോധിച്ച് ശരിയായ verb ഉപയോഗിക്കുക.'
    });
  }
  if (words.length < prompt.minWords) {
    improvementRoadmap.push({
      areaEn: 'Sentence Length & Details',
      areaMl: 'കൂടുതൽ വിവരങ്ങൾ ചേർക്കുക',
      actionableTip: `കുറഞ്ഞത് ${prompt.minWords} വാക്കുകളെങ്കിലും എഴുതി ആശയം കൂടുതൽ വ്യക്തമാക്കുക.`
    });
  }
  if (improvementRoadmap.length === 0) {
    improvementRoadmap.push({
      areaEn: 'Vocabulary Expansion',
      areaMl: 'പുതിയ പദാവലി വികസിപ്പിക്കുക',
      actionableTip: 'ലളിതമായ വാക്കുകൾക്ക് പകരം കൂടുതൽ വ്യക്തത നൽകുന്ന മികച്ച വാക്കുകൾ ഉപയോഗിച്ച് പരിശീലിക്കുക.'
    });
  }

  const explanationMalayalam = detectedMistakes.length > 0
    ? `നിങ്ങളുടെ എഴുത്തിൽ ${detectedMistakes.length} വ്യാകരണ തിരുത്തലുകൾ കണ്ടെത്തിയിട്ടുണ്ട്. താഴെയുള്ള വിശദീകരണങ്ങൾ പരിശോധിച്ച് ശരിയായ രൂപം പഠിക്കുക.`
    : 'വളരെ മികച്ച എഴുത്ത്! വ്യാകരണ തെറ്റുകളൊന്നുമില്ലാതെ ആശയം കൃത്യമായി അവതരിപ്പിച്ചു.';

  const encouragement = score >= 80 
    ? 'Excellent effort! Keep expressing your ideas with more detail.' 
    : score >= 60 
      ? 'Good progress! Review the mistakes above and try writing again.' 
      : 'A useful start. Study the grammar rules above and practice one more time.';

  return {
    score,
    scoreBreakdown: { grammar, vocabulary, structure, clarity },
    originalSentence: text,
    correctedSentence,
    explanationMalayalam,
    mistakes: detectedMistakes,
    improvementRoadmap,
    betterVocabulary,
    improvedVersion: correctedSentence,
    encouragement
  };
}
