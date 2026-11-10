import { SpeakingScenario, WritingPrompt, UserLevel } from '../types';
import { evaluateWritingLocally, LocalWritingFeedback } from './localLearning';

export interface AISpeakingReply {
  reply: string;
  malayalam: string;
  suggestions: string[];
}

export interface AISpeakingFeedback {
  overallScore: number;
  grammarFeedback: string;
  vocabularyFeedback: string;
  sentenceImprovement: string;
  fluencyTip: string;
  malayalamSummary: string;
  suggestedPractice: string[];
  transcriptionNote: string;
}

export interface AIWritingFeedback extends LocalWritingFeedback {
  nextPracticeSentence?: string;
  isAiPowered?: boolean;
}

// 1. Speaking Turn API with Heuristic Fallback
export async function fetchSpeakingTurnAI(
  userText: string,
  scenario: SpeakingScenario,
  history: Array<{ speaker: string; text: string }>,
  localFallbackFn: (text: string, sc: SpeakingScenario, turn: number) => { reply: string; malayalam: string; suggestions: string[] },
  turnIndex: number
): Promise<AISpeakingReply> {
  try {
    const res = await fetch('/api/speaking/turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioTitle: scenario.titleEn,
        partnerRole: scenario.partnerRoleEn,
        userText,
        history,
      }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data: AISpeakingReply = await res.json();
    if (data && data.reply && data.malayalam && Array.isArray(data.suggestions)) {
      return data;
    }
    throw new Error('Invalid AI response payload');
  } catch (err) {
    console.warn('Falling back to local speaking reply:', err);
    return localFallbackFn(userText, scenario, turnIndex);
  }
}

// 2. Speaking Diagnostic Feedback API with Fallback
export async function fetchSpeakingFeedbackAI(
  scenario: SpeakingScenario,
  turns: Array<{ speaker: string; text: string }>,
  localFallbackFn: () => AISpeakingFeedback
): Promise<AISpeakingFeedback> {
  try {
    const res = await fetch('/api/speaking/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioTitle: scenario.titleEn,
        turns,
      }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data: AISpeakingFeedback = await res.json();
    if (data && typeof data.overallScore === 'number' && data.malayalamSummary) {
      return data;
    }
    throw new Error('Invalid AI speaking feedback payload');
  } catch (err) {
    console.warn('Falling back to local speaking diagnostic:', err);
    return localFallbackFn();
  }
}

// 3. Writing Diagnostic Feedback API with Local Heuristic Fallback
export async function fetchWritingEvaluationAI(
  userText: string,
  prompt: WritingPrompt,
  userLevel: UserLevel | string
): Promise<AIWritingFeedback> {
  try {
    const res = await fetch('/api/writing/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userText,
        promptTitle: prompt.titleEn,
        promptGuidance: prompt.descriptionEn,
        userLevel: userLevel || 'Beginner',
      }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data = await res.json();
    if (data && typeof data.score === 'number' && data.explanationMalayalam) {
      return {
        ...data,
        isAiPowered: true,
      };
    }
    throw new Error('Invalid AI writing evaluation payload');
  } catch (err) {
    console.warn('Falling back to local writing evaluation:', err);
    const fallback = evaluateWritingLocally(userText, prompt, userLevel);
    return {
      ...fallback,
      isAiPowered: false,
    };
  }
}
