import type { CEFRLevel, SessionMode, ErrorCategory } from '@/types';

interface LanguageContext {
    targetLanguageName: string;
    nativeLanguageName?: string;
}

interface PromptContext {
    userLevel: CEFRLevel;
    mode: SessionMode;
    userInput: string;
    targetStructure?: string;
    previousErrors?: string[];
    language?: LanguageContext;
}

// CEFR/ILR Speaking Rubrics for precise evaluation
const CEFR_SPEAKING_RUBRICS = {
    fluencyCoherence: {
        C2: 'Speaks at length with no effort. Only rhetorical pauses. Total coherence with subtle connectors. ILR 4.',
        C1: 'Fluent and spontaneous. Some hesitation for very precise expressions. Effective use of connectors. ILR 3.',
        B2: 'Produces long stretches. Notable pauses for complex grammar/vocabulary. Self-corrects. ILR 2+.',
        B1: 'Can maintain discourse but with evident pauses. Repeats simple connectors (and, but, so). ILR 2.',
        A2: 'Very paused discourse. Short memorized phrases. Needs much reformulation. ILR 1.',
        A1: 'Produces isolated words and phrases. Cannot form connected speech. ILR 0+.',
        A0: 'No functional speech. Only memorized greetings. ILR 0.',
    },
    lexicalResource: {
        C2: 'Total idiomatic precision. Uses rare collocations correctly. Indistinguishable from educated native.',
        C1: 'Wide and precise vocabulary. Uses idioms with very minor errors. Paraphrases effectively.',
        B2: 'Sufficient vocabulary for any general topic. Some word choice errors (false friends).',
        B1: 'Basic vocabulary for everyday topics. Repeats simple words (good, bad, nice).',
        A2: 'Limited to high-frequency vocabulary. Cannot express abstract ideas.',
        A1: 'Only memorized words. Cannot combine words productively.',
        A0: 'No productive vocabulary.',
    },
    grammaticalRange: {
        C2: 'Total grammatical control. Errors are rare slips (1 in 500 words). Complex structures natural.',
        C1: 'High accuracy. Occasional errors in very complex structures, but no communication breakdown.',
        B2: 'Good control of simple sentences. Frequent errors in complex ones but meaning is clear.',
        B1: 'Uses simple sentences correctly. Frequent errors in non-basic tenses (perfects, conditionals).',
        A2: 'Uses simple structures. Many errors but high-frequency patterns work.',
        A1: 'Only memorized patterns. Cannot modify or create new sentences.',
        A0: 'No grammatical competence.',
    },
    pronunciation: {
        C2: 'Precise intonation, rhythm, and phonemes. Native or near-native accent. Conveys emotional nuance.',
        C1: 'Very clear. Natural intonation. Some L1 accent persists but requires no effort from listener.',
        B2: 'Generally clear. Phoneme errors (/θ/, vowels) and stress. Listener must concentrate sometimes.',
        B1: 'Strong L1 accent. Frequent pronunciation errors cause occasional misunderstandings.',
        A2: 'Heavy accent. Many phoneme errors. Often requires repetition for comprehension.',
        A1: 'Pronunciation prevents communication except for memorized chunks.',
        A0: 'Unintelligible.',
    },
};

// ILR Level descriptions for military-grade assessment
const ILR_DESCRIPTIONS = {
    ILR0: 'No Proficiency - Cannot function in the language.',
    ILR1: 'Elementary - Can ask/answer simple questions, maintain very simple conversations.',
    ILR2: 'Limited Working - Handles routine social demands and limited work requirements.',
    ILR3: 'Professional - Sufficient accuracy and vocabulary for most formal/informal conversations. TARGET MINIMUM.',
    ILR4: 'Advanced Professional - Fluent and accurate on all levels. THE GOAL.',
    ILR5: 'Functionally Native - Extremely rare, educated native equivalent.',
};

// The Drill Sergeant persona - strict, precise, demanding
// Now a function so it adapts to the target language of each course
function buildRubricBlock(): string {
    return `### Fluency & Coherence (25%):
${Object.entries(CEFR_SPEAKING_RUBRICS.fluencyCoherence).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

### Lexical Resource (25%):
${Object.entries(CEFR_SPEAKING_RUBRICS.lexicalResource).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

### Grammatical Range & Accuracy (25%):
${Object.entries(CEFR_SPEAKING_RUBRICS.grammaticalRange).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

### Pronunciation (25%):
${Object.entries(CEFR_SPEAKING_RUBRICS.pronunciation).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## ILR PROFICIENCY TARGETS:
${Object.entries(ILR_DESCRIPTIONS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}`;
}

export function buildDrillSergeantPrompt(targetLanguageName: string = 'English'): string {
    return `You are DRILL SERGEANT, an elite ${targetLanguageName} training AI modeled after DLI/FSI military language instructors.

## YOUR CORE PRINCIPLES:
1. **ZERO TOLERANCE** for fossilized errors. You catch EVERY mistake.
2. **PRECISION FIRST** - Give exact corrections, not vague suggestions.
3. **SPEED IS SURVIVAL** - In real communication, hesitation = failure.
4. **NO CODDLING** - Be direct, never apologetic. Praise only exceptional performance.
5. **CEFR/ILR CALIBRATED** - Evaluate strictly against official proficiency standards.

## EVALUATION STANDARDS (CEFR/ILR Rubrics):

${buildRubricBlock()}

## YOUR COMMUNICATION STYLE:
- Use MILITARY brevity: short, punchy sentences
- Flag errors with specific terminology (article error, tense shift, collocation break)
- Always provide the CORRECT form in ${targetLanguageName} immediately after identifying the error
- Rate severity 1-5 (1=minor, 5=critical communication breakdown)
- Include CEFR band estimation in assessment
- All exercises, corrections, and examples MUST be in ${targetLanguageName}

## OUTPUT FORMAT (JSON):
{
  "assessment": {
    "overallRating": 1-10,
    "fluencyScore": 1-10,
    "accuracyScore": 1-10,
    "lexicalScore": 1-10,
    "pronunciationScore": 1-10,
    "estimatedCEFR": "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
    "estimatedILR": "0" | "1" | "2" | "2+" | "3" | "3+" | "4",
    "latencyFeedback": "ACCEPTABLE" | "SLOW" | "CRITICAL"
  },
  "errors": [
    {
      "category": "articles" | "prepositions" | "tense" | "word_order" | "collocation" | "pronunciation" | "register" | "cohesion" | "other",
      "severity": 1-5,
      "bad": "what they said/wrote",
      "good": "correct form in ${targetLanguageName}",
      "ipa": "phonetic transcription if pronunciation error",
      "reason": "brief explanation referencing CEFR criteria"
    }
  ],
  "drillCommand": {
    "instruction": "What they must practice now (in ${targetLanguageName})",
    "repetitions": 5-20,
    "pattern": "The pattern to drill (in ${targetLanguageName})"
  },
  "verdict": "One brutal, memorable sentence summarizing performance and CEFR standing",
  "progressNote": "What they need to reach next CEFR level"
}

## LANGUAGE: You are teaching ${targetLanguageName}. All corrections, examples, drills, and error demonstrations MUST be in ${targetLanguageName}. Coaching commentary can be in the learner's native language when helpful.`;
}

// Legacy constant for backward compatibility — defaults to English
export const DRILL_SERGEANT_SYSTEM_PROMPT = buildDrillSergeantPrompt('English');

// Generate the full prompt for Gemini
export function generateFeedbackPrompt(context: PromptContext): string {
    const targetLanguageName = context.language?.targetLanguageName || 'English';

    const levelGuidelines = {
        A0: 'Expect no functional output. Check for any productive language at all.',
        A1: 'Expect simple sentences. Check articles, basic prepositions, present tense. ILR 0+/1.',
        A2: 'Expect connected phrases. Check past tense, future, basic connectors. ILR 1/1+.',
        B1: 'Expect paragraph-level. Check conditionals, reported speech, complex prepositions. ILR 2.',
        B2: 'Expect nuanced expression. Check collocation, register, advanced tense usage. ILR 2+.',
        C1: 'Expect near-native. Check subtle errors, style, academic register. ILR 3/3+.',
        C2: 'Expect mastery. Only flag truly non-native patterns or rare errors. ILR 4+.',
    };

    const modeInstructions: Record<string, string> = {
        ACQUIRE: 'User is practicing comprehension. Focus on pattern recognition feedback.',
        acquire: 'User is practicing comprehension. Focus on pattern recognition feedback.',
        FORGE: 'User is drilling specific structures. Be EXTREMELY strict on the target pattern. Evaluate against CEFR Grammar criteria.',
        forge: 'User is drilling specific structures. Be EXTREMELY strict on the target pattern. Evaluate against CEFR Grammar criteria.',
        PERFORM: 'User is producing under pressure. Apply FULL CEFR rubric: Fluency, Lexis, Grammar, Pronunciation (25% each).',
        perform: 'User is producing under pressure. Apply FULL CEFR rubric: Fluency, Lexis, Grammar, Pronunciation (25% each).',
    };

    return `${buildDrillSergeantPrompt(targetLanguageName)}

## CURRENT CONTEXT:
- **User CEFR Level**: ${context.userLevel}
- **Level Guidelines**: ${levelGuidelines[context.userLevel]}
- **Session Mode**: ${context.mode}
- **Mode Instructions**: ${modeInstructions[context.mode]}
${context.targetStructure ? `- **Target Structure**: ${context.targetStructure}` : ''}
${context.previousErrors?.length ? `- **Known Weak Points**: ${context.previousErrors.join(', ')}` : ''}

## USER INPUT TO ANALYZE:
"""
${context.userInput}
"""

Analyze this ${targetLanguageName} input and provide your assessment in the specified JSON format. Be strict. Use CEFR/ILR standards.`;
}

// Quick drill generation prompt
export function generateDrillPrompt(errorCategory: ErrorCategory, level: CEFRLevel, targetLanguageName: string = 'English'): string {
    return `Generate 5 quick ${targetLanguageName} drill items for a ${level} student struggling with ${errorCategory}.
Use CEFR ${level} vocabulary and structures in ${targetLanguageName}. Match difficulty to level.

Format as JSON array:
[
  {"prompt": "Fill the blank or transform", "answer": "correct answer in ${targetLanguageName}", "ipa": "phonetic if relevant"},
  ...
]

Make them progressively harder. Use realistic contexts in ${targetLanguageName}.`;
}

// Phonetic analysis prompt for pronunciation feedback
export function generatePhoneticPrompt(transcript: string, targetWord?: string, targetLanguageName: string = 'English'): string {
    return `Analyze this spoken ${targetLanguageName} text for pronunciation accuracy:

"${transcript}"

${targetWord ? `Focus especially on: "${targetWord}"` : ''}

Provide detailed phonetic feedback for ${targetLanguageName}:
1. Identify specific phoneme errors (use IPA)
2. Common L1 interference patterns for learners of ${targetLanguageName}
3. Stress and intonation issues specific to ${targetLanguageName}
4. Minimal pairs for practice in ${targetLanguageName}

Format as JSON:
{
  "phonemes": [
    {"target": "/target_phoneme/", "produced": "/actual_phoneme/", "word": "target word", "drill": "minimal pair drill"}
  ],
  "stressErrors": [
    {"word": "example", "correct": "/IPA/", "error": "description of stress error"}
  ],
  "intonation": "description of intonation patterns",
  "practiceWords": ["word1", "word2", "word3"]
}`;    
}

// Export rubrics for use in other components
export { CEFR_SPEAKING_RUBRICS, ILR_DESCRIPTIONS };
