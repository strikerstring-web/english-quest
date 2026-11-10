import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json());

// Initialize Google GenAI with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// 1. Speaking Turn Endpoint
app.post('/api/speaking/turn', async (req, res) => {
  try {
    const { scenarioTitle, partnerRole, userText, history } = req.body;

    if (!userText || typeof userText !== 'string') {
      return res.status(400).json({ error: 'userText is required' });
    }

    const systemInstruction = `You are a supportive, friendly conversational English partner acting in the role of "${partnerRole || 'English Conversation Partner'}" in the scenario "${scenarioTitle || 'Everyday English Conversation'}".
Target Audience: Absolute beginner English learners whose native language is Malayalam.
Rules:
1. Reply in 1 or at most 2 short, simple, easy-to-understand English sentences directly addressing what the user said.
2. Provide an accurate, natural Malayalam translation of your English reply so the beginner learner understands immediately.
3. Provide exactly 3 short beginner practice suggestions (under 8 words each) that the user could speak next in response.
4. Output strict JSON matching the schema.`;

    const prompt = `Recent Conversation History:
${(history || [])
  .map((t: any) => `${t.speaker === 'user' ? 'Learner' : 'Partner'}: ${t.text}`)
  .slice(-6)
  .join('\n')}

Learner just said: "${userText}"

Generate your conversational partner reply in English, with Malayalam translation and 3 suggested starter responses for the learner.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Short, natural, friendly English response (1-2 sentences).',
            },
            malayalam: {
              type: Type.STRING,
              description: 'Accurate Malayalam translation of the reply.',
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exactly 3 suggested short English sentences the learner can say next.',
            },
          },
          required: ['reply', 'malayalam', 'suggestions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/speaking/turn:', error);
    return res.status(500).json({
      error: 'Failed to generate speaking reply with AI',
      message: error?.message || 'Internal server error',
    });
  }
});

// 2. Speaking Diagnostic Feedback Endpoint
app.post('/api/speaking/feedback', async (req, res) => {
  try {
    const { scenarioTitle, turns } = req.body;

    if (!Array.isArray(turns) || turns.length === 0) {
      return res.status(400).json({ error: 'turns array is required' });
    }

    const conversationTranscript = turns
      .map((t: any) => `${t.speaker === 'user' ? 'Learner' : 'AI Partner'}: ${t.text}`)
      .join('\n');

    const systemInstruction = `You are an expert English language trainer analyzing a spoken conversation practice session for a Malayalam-speaking beginner learner.
Analyze the learner's spoken turns in the scenario "${scenarioTitle || 'English Conversation'}".
Provide:
1. An overall score out of 100 based on effort, sentence completeness, vocabulary, and relevance.
2. Grammar feedback highlighting positive aspects and 1 key rule fix.
3. Vocabulary feedback highlighting words used and 1-2 practical upgrades.
4. Sentence improvement: Take one of the learner's spoken phrases and show a more polished, natural version.
5. Fluency tip for speaking confidence.
6. A clear, encouraging Malayalam summary explaining what they did well and what to practice next.
7. Exactly 3 suggested practice sentences (with simple, clear English) for them to repeat aloud.
8. A transcription note reminding the user that feedback is based on speech-to-text recognition.
Output strict JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Transcript of the practice session:\n${conversationTranscript}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: 'Score between 50 and 98' },
            grammarFeedback: { type: Type.STRING, description: 'Clear grammar guidance in English' },
            vocabularyFeedback: { type: Type.STRING, description: 'Practical vocabulary feedback' },
            sentenceImprovement: { type: Type.STRING, description: 'Polished version of learner speech' },
            fluencyTip: { type: Type.STRING, description: 'Actionable speaking practice tip' },
            malayalamSummary: { type: Type.STRING, description: 'Detailed, warm, encouraging explanation in Malayalam' },
            suggestedPractice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 recommended practice sentences for repetition',
            },
            transcriptionNote: { type: Type.STRING, description: 'Note on transcription vs speech evaluation' },
          },
          required: [
            'overallScore',
            'grammarFeedback',
            'vocabularyFeedback',
            'sentenceImprovement',
            'fluencyTip',
            'malayalamSummary',
            'suggestedPractice',
            'transcriptionNote',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/speaking/feedback:', error);
    return res.status(500).json({
      error: 'Failed to generate speaking feedback with AI',
      message: error?.message || 'Internal server error',
    });
  }
});

// 3. Writing Diagnostic Feedback Endpoint
app.post('/api/writing/evaluate', async (req, res) => {
  try {
    const { userText, promptTitle, promptGuidance, userLevel } = req.body;

    if (!userText || typeof userText !== 'string') {
      return res.status(400).json({ error: 'userText is required' });
    }

    const systemInstruction = `You are an expert English writing diagnostic tutor evaluating beginner writing for Malayalam speakers.
The learner level is "${userLevel || 'Beginner'}".
The writing task is: "${promptTitle || 'Sentence Writing'}" (${promptGuidance || 'General writing'}).

Perform an in-depth, rigorous pedagogical diagnostic evaluation:
IMPORTANT GRADING RULE:
- DO NOT penalize or deduct score points for capitalization (uppercase vs lowercase letters at the start of sentences or for words/pronouns like 'i' or 'my'). Capitalization is NOT a grading criterion or mistake for score deductions. Focus strictly on real grammatical structure, tense, subject-verb agreement, articles, prepositions, and meaning.
- DO NOT list simple capitalization as an error in the mistakes array. (You may still naturally capitalize the corrected sentence output for readability, but never flag lowercase as a mistake or lower the score for it).

1. Provide a realistic 100-point score with 4 sub-scores:
   - Grammar (out of 30)
   - Vocabulary (out of 25)
   - Sentence Structure (out of 25)
   - Clarity & Meaning (out of 20)
2. Retain the exact original sentence submitted.
3. Provide a grammatically corrected sentence fixing tenses, subject-verb agreement, articles, prepositions, and spelling.
4. Provide a clear pedagogical Malayalam summary (മലയാള വിശദീകരണം) giving an encouraging overview of what was written and key advice.
5. Provide an itemized list of specific mistakes detected (mistakes array). For each mistake:
   - errorType: "Tense" | "Subject-Verb Agreement" | "Article" | "Preposition" | "Spelling" | "Word Order"
   - originalSnippet: the exact mistaken word/phrase from learner text (e.g. "he go", "in morning")
   - correctedSnippet: the correct form (e.g. "he went", "in the morning")
   - ruleExplanationMl: clear explanation in simple Malayalam explaining WHY this is wrong (e.g. "കഴിഞ്ഞ കാര്യമായതിനാൽ 'go'-ക്ക് പകരം 'went' ഉപയോഗിക്കണം.")
   - ruleExplanationEn: clear 1-line rule in English
   If there are no grammatical mistakes in the submission, return an empty array for mistakes.
6. Provide an actionable improvement roadmap (improvementRoadmap array) containing 2 to 3 targeted suggestions:
   - areaEn: title of grammar area to focus on (e.g. "Past Tense Verbs", "Prepositions of Place")
   - areaMl: Malayalam title (e.g. "ഭൂതകാല ക്രിയകൾ ശ്രദ്ധിക്കുക")
   - actionableTip: exact advice in Malayalam with examples of how to improve next time
7. Suggest 1 to 3 better vocabulary upgrades found in their sentence, showing the original word, the better word, and its Malayalam meaning.
8. Provide a natural, polished version of the sentence as a native English speaker would say it.
9. An encouraging closing remark in simple English and Malayalam.
10. Exactly 1 recommended next practice sentence for the learner to write or repeat.
Output strict JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Learner's submission: "${userText}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Total score out of 100' },
            scoreBreakdown: {
              type: Type.OBJECT,
              properties: {
                grammar: { type: Type.INTEGER },
                vocabulary: { type: Type.INTEGER },
                structure: { type: Type.INTEGER },
                clarity: { type: Type.INTEGER },
              },
              required: ['grammar', 'vocabulary', 'structure', 'clarity'],
            },
            originalSentence: { type: Type.STRING },
            correctedSentence: { type: Type.STRING },
            explanationMalayalam: { type: Type.STRING, description: 'General pedagogical summary in Malayalam' },
            mistakes: {
              type: Type.ARRAY,
              description: 'Itemized grammatical mistakes with Malayalam explanations',
              items: {
                type: Type.OBJECT,
                properties: {
                  errorType: { type: Type.STRING },
                  originalSnippet: { type: Type.STRING },
                  correctedSnippet: { type: Type.STRING },
                  ruleExplanationMl: { type: Type.STRING },
                  ruleExplanationEn: { type: Type.STRING },
                },
                required: ['errorType', 'originalSnippet', 'correctedSnippet', 'ruleExplanationMl', 'ruleExplanationEn'],
              },
            },
            improvementRoadmap: {
              type: Type.ARRAY,
              description: 'Actionable steps to improve English writing',
              items: {
                type: Type.OBJECT,
                properties: {
                  areaEn: { type: Type.STRING },
                  areaMl: { type: Type.STRING },
                  actionableTip: { type: Type.STRING },
                },
                required: ['areaEn', 'areaMl', 'actionableTip'],
              },
            },
            betterVocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  better: { type: Type.STRING },
                  malayalam: { type: Type.STRING },
                },
                required: ['original', 'better', 'malayalam'],
              },
            },
            improvedVersion: { type: Type.STRING },
            encouragement: { type: Type.STRING },
            nextPracticeSentence: { type: Type.STRING },
          },
          required: [
            'score',
            'scoreBreakdown',
            'originalSentence',
            'correctedSentence',
            'explanationMalayalam',
            'mistakes',
            'improvementRoadmap',
            'betterVocabulary',
            'improvedVersion',
            'encouragement',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/writing/evaluate:', error);
    return res.status(500).json({
      error: 'Failed to evaluate writing with AI',
      message: error?.message || 'Internal server error',
    });
  }
});

// Setup Vite development server middleware or static serving
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
