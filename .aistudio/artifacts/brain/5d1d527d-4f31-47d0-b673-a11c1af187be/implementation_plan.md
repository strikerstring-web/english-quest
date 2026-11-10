# Writing Section Deep Diagnostic & Mistake Breakdown Plan

Transform the **Writing Studio** into an intelligent, transparent English writing coach for Malayalam beginners that precisely breaks down mistakes, explains why each occurred in clear Malayalam, and provides step-by-step guidance on how to improve.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The user requested:
> *"writing sectionil ezhuthunna kaaryangan krithyamaayi analyze cheyd result kodukkanam and improvement varuthendathum, cheydha mistakes okke paranj kodkanam , creaet a plan dont create until i say"*
>
> In response, this plan outlines the exact mistake breakdown structure, the Gemini API diagnostic prompt and schema updates, the interactive visual feedback card layout, and the step-by-step execution path. **No code or source files will be modified until you review and say "Proceed".**

- **Key Focus**: Rather than just a single general Malayalam explanation, provide an **itemized list of specific mistakes** made (e.g. Tense error, Subject-Verb agreement, Missing preposition, Spelling error), highlighting the exact faulty word/phrase, the corrected version, and the Malayalam grammatical rule behind it.
- **Specific Improvement Recommendations (എങ്ങനെ മെച്ചപ്പെടുത്താം)**: Concrete bullet points showing what the learner must do next time (e.g., *"Past events പറയുമ്പോൾ ക്രിയകളുടെ -ed അല്ലെങ്കിൽ irregular past forms ഉപയോഗിക്കുക"*).
- **Interactive Visual Diff**: Words that were incorrect or missing are color-coded (red strike-through for mistakes, green highlight for corrections) so beginners can visually spot their errors in 2 seconds.

---

## 1. Overview & Core Concept

Currently, the Writing Studio provides a single score, corrected sentence, and a general Malayalam paragraph. 

This enhancement upgrades the writing evaluation into a **4-part diagnostic report**:
1. **Accurate Score & Pillar Breakdown**:
   - Grammar (30), Vocabulary (25), Sentence Structure (25), Clarity & Coherence (20).
2. **Itemized Mistakes Analysis (ചെയ്ത തെറ്റുകൾ & തിരുത്തലുകൾ)**:
   - For every mistake detected in the learner's text:
     - **Error Type**: e.g., *Tense Mistake*, *Subject-Verb Agreement*, *Missing Article / Preposition*, *Word Choice*, or *Spelling*.
     - **Original Word/Phrase**: What the user wrote (e.g., `he go`).
     - **Corrected Form**: What it should be (e.g., `he goes` or `he went`).
     - **Malayalam Rule Explanation**: Why it is wrong in Malayalam (e.g., *"He/She/It ഉപയോഗിക്കുമ്പോൾ Simple Present Tense-ൽ ക്രിയയോടൊപ്പം 's' അല്ലെങ്കിൽ 'es' ചേർക്കണം"*).
3. **Actionable Improvement Roadmap (മെച്ചപ്പെടുത്താനുള്ള നിർദ്ദേശങ്ങൾ)**:
   - 2-3 tailored, high-impact tips written in simple Malayalam and English for what to focus on next.
4. **Vocabulary & Native Sentence Polish**:
   - Word upgrades with Malayalam definitions.
   - A natural, native speaker version of their idea.
   - An interactive practice rewrite challenge with a 1-click **"Try Correcting It Myself"** action.

---

## 2. Technical Architecture & Data Strategy

```
┌──────────────────────────────────────────────────────────────────────────┐
│                             WritingStudio.tsx                            │
│                                                                          │
│  ┌─────────────────────────┐               ┌──────────────────────────┐  │
│  │   Text Input Workspace  │ ── Submit ──> │   AI Analyzing Spinner   │  │
│  │   • Word / Char Counter │               │   "വിശകലനം ചെയ്യുന്നു..." │  │
│  └─────────────────────────┘               └────────────┬─────────────┘  │
│                                                         │                │
│                                                         ▼                │
│                                              POST /api/writing/evaluate  │
└─────────────────────────────────────────────────────────┼────────────────┘
                                                          ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         EXPRESS SERVER (server.ts)                       │
│                                                                          │
│  Gemini 3.8 Flash Prompt with Strict Pedagogical Diagnostic Schema:      │
│  • scoreBreakdown (grammar, vocab, structure, clarity)                   │
│  • itemizedMistakes[]:                                                   │
│      - errorType: "Tense" | "Agreement" | "Preposition" | "Article" | ... │
│      - originalSnippet: "he go"                                          │
│      - correctedSnippet: "he goes"                                       │
│      - ruleMalayalam: "ഹീ/ഷീ വന്നാൽ വെർബിൽ 's' വരണം"                    │
│  • improvementTips[]: ["ക്രിയകളുടെ ഭൂതകാല രൂപങ്ങൾ ശ്രദ്ധിക്കുക", ...]    │
│  • betterVocabulary[]: [{ original, better, malayalam }]                 │
│  • nativePolishSentence: string                                          │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      UPDATED DIAGNOSTIC REPORT CARD                      │
│                                                                          │
│  1. Overall Score Badge & 4-Pillar Visual Progress Bars                  │
│  2. Visual Sentence Diff Block:                                          │
│     [He] [~~go~~ -> went] [to] [the] [market]                            │
│  3. Itemized Mistakes Cards (Red/Green Badges + Malayalam Explanations)  │
│  4. Actionable Improvements Checklist ("എങ്ങനെ ഇംഗ്ലീഷ് മെച്ചപ്പെടുത്താം")│
│  5. Vocabulary Upgrades Table + Native Polish Sentence                    │
│  6. Quick Actions: Audio Playback, "Copy Correction", "Rewrite"          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Data Schema & Prompt Specifications

### Updated Server Response Schema (`/api/writing/evaluate`):
```typescript
export interface WritingMistakeDetail {
  errorType: 'Tense' | 'Subject-Verb Agreement' | 'Article' | 'Preposition' | 'Spelling' | 'Word Order' | 'Punctuation';
  originalSnippet: string;     // e.g. "he go"
  correctedSnippet: string;    // e.g. "he went"
  ruleExplanationMl: string;   // e.g. "കഴിഞ്ഞ കാര്യമായതിനാൽ 'go'-ക്ക് പകരം 'went' ഉപയോഗിക്കണം."
  ruleExplanationEn: string;   // e.g. "Use the past tense 'went' instead of the base form 'go'."
}

export interface WritingDiagnosticReport {
  score: number;
  scoreBreakdown: {
    grammar: number;       // out of 30
    vocabulary: number;    // out of 25
    structure: number;     // out of 25
    clarity: number;       // out of 20
  };
  originalSentence: string;
  correctedSentence: string;
  generalMalayalamSummary: string;
  mistakes: WritingMistakeDetail[];
  improvementRoadmap: Array<{
    areaEn: string;        // e.g. "Past Tense Mastery"
    areaMl: string;        // e.g. "ഭൂതകാല ക്രിയകൾ പരിശീലിക്കുക"
    actionableTip: string; // e.g. "Went, bought, saw, ate തുടങ്ങിയ വാക്കുകൾ ദൈനംദിന സംഭാഷണങ്ങളിൽ കൂടുതൽ ഉപയോഗിക്കുക."
  }>;
  betterVocabulary: Array<{
    original: string;
    better: string;
    malayalam: string;
  }>;
  improvedVersion: string;
  encouragement: string;
  nextPracticeSentence: string;
}
```

---

## 4. Visual UI Design (Mobile-First & Clean)

1. **Mistakes Breakdown Panel (ചെയ്ത തെറ്റുകൾ)**:
   - If 0 mistakes: Celebratory badge (`"വ്യാകരണ തെറ്റുകളൊന്നുമില്ല! Perfect Grammar!"`).
   - If mistakes exist: A clean list of cards. Each card contains:
     - Left pill: Error type badge (e.g. `Tense`, `Preposition`) with distinct color tag.
     - Center snippet comparison: `<span class="line-through text-red-500 font-bold">"he go"</span> ➔ <span class="text-emerald-600 font-bold">"he went"</span>`.
     - Bottom Malayalam explanation: Clear, non-technical explanation in Malayalam answering *why* it is wrong.
2. **Actionable Improvement Roadmap (ഇനി ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങൾ)**:
   - 2 to 3 concise cards with icons showing specific grammar points to practice.
3. **Interactive Sentence Diff**:
   - Renders the original sentence with strikethroughs and green additions so beginners understand the exact sentence transformations.
4. **"Fix & Try Again" Mode**:
   - Clicking a button allows the learner to edit their original attempt to see if they can fix the highlighted mistakes and raise their score from, e.g., 65 to 90+.

---

## 5. Implementation Steps (Once Approved)

1. **Step 1: Update Server Evaluation Prompt & Schema (`server.ts`)**
   - Enhance `/api/writing/evaluate` system instructions to detect individual mistake tokens and provide `mistakes[]` and `improvementRoadmap[]` in structured JSON.
2. **Step 2: Update Fallback Engine (`src/utils/localLearning.ts` & `src/utils/aiService.ts`)**
   - Ensure the local offline heuristic engine also generates structured mistake tokens for common beginner errors (`he go`, `i has`, `they is`, etc.) so the UI never breaks even if offline.
3. **Step 3: Update `WritingStudio.tsx` UI**
   - Render the new **Itemized Mistakes Section** (`ചെയ്ത തെറ്റുകൾ`) with red/green snippet comparison and Malayalam rules.
   - Render the **Improvement Roadmap** (`മെച്ചപ്പെടുത്താനുള്ള വഴികൾ`).
   - Add the visual diff display and the "Rewrite & Retry" action.
4. **Step 4: Build Verification & Testing**
   - Verify with test sentences containing common beginner mistakes:
     - *"He go to school yesterday"* (Past tense + subject-verb)
     - *"She have a car and she is go to office"* (Has/have + verb-ing)
     - *"I am agree with you"* (Am + base verb)
   - Execute `compile_applet` and `lint_applet` to confirm zero errors.
