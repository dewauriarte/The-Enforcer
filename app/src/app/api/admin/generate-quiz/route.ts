import { NextRequest, NextResponse } from 'next/server';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import type { AIRequestContext, QuizQuestion, QuestionType } from '@/types';
import { requireCommander } from '@/lib/api/require-commander';

interface GenerateQuizRequest {
    prompt: string;
    topics?: string[];
    questionCount?: number;
    difficulty?: 1 | 2 | 3 | 4 | 5;
    questionTypes?: string[];      // Which types to generate
    timePerQuestion?: number;      // Default time in seconds
    pointsPerQuestion?: number;    // Points per question
    speedBonusEnabled?: boolean;
    aiContext?: AIRequestContext;
}

const QUIZ_GENERATION_PROMPT = `You are an expert {targetLanguageName} language teacher creating quiz questions for a language learning application.
**ALL content (questions, options, answers, explanations) MUST be in {targetLanguageName}.**

Generate quiz questions based on the following requirements:

PROMPT: {prompt}
TOPICS: {topics}
NUMBER OF QUESTIONS: {questionCount}
DIFFICULTY LEVEL: {difficulty}/5
TIME LIMIT PER QUESTION: {timeLimit} seconds

**CRITICAL - ALLOWED QUESTION TYPES: {questionTypes}**
YOU MUST ONLY USE THE QUESTION TYPES LISTED ABOVE. DO NOT USE ANY OTHER TYPES.
If a type is not in the list, DO NOT generate questions of that type.

RULES:
1. Questions must be appropriate for the difficulty level
2. **ONLY USE THE ALLOWED QUESTION TYPES SPECIFIED ABOVE** - this is mandatory
3. Mix the allowed types creatively across your questions
   
   Available question types (USE ONLY IF LISTED IN ALLOWED TYPES):
   - multiple_choice: Single correct answer from 4 options
   - multiple_select: Multiple correct answers possible
   - fill_blank: Complete the sentence with missing word/phrase
   - true_false: True or false statements
   - short_answer: Short text response (1-3 words expected)
   - ordering: Arrange items in correct sequence
   - matching: Match pairs together
   - slider: Guess a numeric answer
   - poll: Opinion-based question for engagement (no correct answer)
   - categorize: Sort items into groups
   
   NOTE: Do NOT generate audio_response or hotspot types - these require media uploads.

4. Each question should test {targetLanguageName} language skills
5. Provide clear, educational explanations for correct answers in {targetLanguageName}
6. Include appropriate time limits for questions:
   - Easy questions: 15-20 seconds
   - Medium questions: 25-40 seconds  
   - Hard questions: 45-60 seconds
7. Enable bonusTimePoints for competitive questions (speed matters)

Respond with a valid JSON object with this structure (all text content in {targetLanguageName}):
{
  "title": "[Quiz title in {targetLanguageName}]",
  "questions": [
    {
      "type": "multiple_choice" | "multiple_select" | "fill_blank" | "true_false" | "short_answer" | "ordering" | "matching" | "slider" | "poll" | "categorize",
      "question": "[question text in {targetLanguageName}]",
      "options": ["[option in {targetLanguageName}]", "..."],
      "correctAnswer": "[correct answer in {targetLanguageName}]",
      "explanation": "[explanation in {targetLanguageName}]",
      "difficulty": 1-5,
      "points": 10-50,
      "timeLimit": 10-60,
      "bonusTimePoints": true/false,
      "topics": ["topic1", "topic2"]
    }
  ]
}

IMPORTANT - SPECIAL QUESTION TYPES (format references only — YOUR content must be in {targetLanguageName}):

For ordering questions:
- Use "orderingItems" field (NOT options/correctAnswer)
- "orderingItems": ["[first item]", "[second item]", "[third item]"] - items in CORRECT order

For matching questions:
- Use "matchingPairs" field
- "matchingPairs": [{"left": "[term in {targetLanguageName}]", "right": "[match in {targetLanguageName}]"}, ...]

For slider questions:
- sliderMin: minimum value (number)
- sliderMax: maximum value (number)
- sliderCorrectValue: the correct answer (number)
- sliderTolerance: acceptable error margin (number, optional)

For categorize questions:
- "categories": ["[Category1 in {targetLanguageName}]", "[Category2 in {targetLanguageName}]"]
- "categoryItems": [{"item": "[item in {targetLanguageName}]", "category": "[Category1]"}, ...]

For poll questions:
- isPoll: true
- No correctAnswer needed (opinion-based)

**CRITICAL LANGUAGE RULE: Every single piece of content — titles, questions, options, answers, explanations — MUST be in {targetLanguageName}. Do NOT use any other language.**

IMPORTANT: Return ONLY the JSON object, no markdown formatting or code blocks.`;

function stripCodeFences(input: string): string {
    let clean = input.trim();
    if (clean.startsWith('```json')) clean = clean.slice(7);
    if (clean.startsWith('```')) clean = clean.slice(3);
    if (clean.endsWith('```')) clean = clean.slice(0, -3);
    return clean.trim();
}

function tryParseQuizResponse(raw: string): { title?: string; questions?: any[] } | null {
    const cleanResponse = stripCodeFences(raw);

    try {
        return JSON.parse(cleanResponse);
    } catch {}

    const firstBrace = cleanResponse.indexOf('{');
    const lastBrace = cleanResponse.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
        const extracted = cleanResponse.slice(firstBrace, lastBrace + 1);
        try {
            return JSON.parse(extracted);
        } catch {}
    }

    const lastValidBracket = cleanResponse.lastIndexOf('}');
    if (lastValidBracket > 0) {
        let repaired = cleanResponse.slice(0, lastValidBracket + 1);
        const openBraces = (repaired.match(/{/g) || []).length;
        const closeBraces = (repaired.match(/}/g) || []).length;
        const openBrackets = (repaired.match(/\[/g) || []).length;
        const closeBrackets = (repaired.match(/\]/g) || []).length;

        for (let i = 0; i < openBrackets - closeBrackets; i++) repaired += ']';
        for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';

        try {
            return JSON.parse(repaired);
        } catch {}
    }

    return null;
}

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const body: GenerateQuizRequest = await request.json();
        const {
            prompt,
            topics = [],
            questionCount = 10,
            difficulty = 2,
            questionTypes = ['multiple_choice', 'true_false', 'fill_blank'],
            timePerQuestion = 30,
            pointsPerQuestion = 10,
            speedBonusEnabled = false,
            aiContext,
        } = body;

        if (!prompt) {
            return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
        }

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'quiz',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        const formattedPrompt = QUIZ_GENERATION_PROMPT
            .replace(/\{targetLanguageName\}/g, resolvedContext.targetLanguageName)
            .replace('{prompt}', prompt)
            .replace('{topics}', topics.length > 0 ? topics.join(', ') : `General ${resolvedContext.targetLanguageName}`)
            .replace('{questionCount}', String(questionCount))
            .replace('{difficulty}', String(difficulty))
            .replace('{questionTypes}', questionTypes.join(', '))
            .replace('{timeLimit}', String(timePerQuestion));

        const contextualPrompt = `${formattedPrompt}\n\n${languagePromptBlock}`;

        const maxOutputTokens = Math.max(2048, Math.min(6144, questionCount * 420));
        const response = await generateWithDynamicSettings(contextualPrompt, {
            maxOutputTokens,
            responseMimeType: 'application/json',
            requestType: 'admin_generate_quiz',
            requestContext: resolvedContext,
        });

        let parsedResponse = tryParseQuizResponse(response);

        if (!parsedResponse || !Array.isArray(parsedResponse.questions)) {
            console.warn('Initial quiz parse failed. Retrying with stricter prompt and shorter output.');

            const retryPrompt = `${contextualPrompt}\n\nSTRICT MODE:\n- Return ONLY valid minified JSON.\n- Keep each explanation under 120 characters.\n- Do not include markdown, comments, or trailing commas.`;

            const retryResponse = await generateWithDynamicSettings(retryPrompt, {
                maxOutputTokens: Math.max(2048, Math.floor(maxOutputTokens * 0.75)),
                responseMimeType: 'application/json',
                requestType: 'admin_generate_quiz_retry',
                requestContext: resolvedContext,
            });

            parsedResponse = tryParseQuizResponse(retryResponse);
        }

        if (!parsedResponse || !Array.isArray(parsedResponse.questions)) {
            console.error('Failed to parse AI response after retry.');
            return NextResponse.json(
                { error: 'Failed to parse AI response. Try reducing question count or simplifying prompt.' },
                { status: 500 }
            );
        }

        const normalizeTypeKey = (t: any) =>
            String(t || '')
                .trim()
                .toLowerCase()
                .replace(/[\s-]+/g, '_');

        // Filter out questions that don't match allowed types
        const allowedTypes = questionTypes.map(normalizeTypeKey);
        const filteredQuestions = parsedResponse.questions.filter((q: any) => {
            const qType = normalizeTypeKey(q.type);
            return allowedTypes.includes(qType);
        });

        console.log(`Filtered ${parsedResponse.questions.length - filteredQuestions.length} questions not in allowed types. Remaining: ${filteredQuestions.length}`);

        // Validate and transform questions
        const questions: QuizQuestion[] = filteredQuestions.map(
            (q: any, index: number) => {
                const questionType = validateQuestionType(q.type);
                
                // Handle correctAnswer based on question type
                let correctAnswer: string | string[] = '';
                
                switch (questionType) {
                    case 'true_false':
                        if (typeof q.correctAnswer === 'boolean') {
                            correctAnswer = q.correctAnswer ? 'True' : 'False';
                        } else if (typeof q.correctAnswer === 'string') {
                            const raw = q.correctAnswer.trim().toLowerCase();
                            correctAnswer = raw === 'false' ? 'False' : 'True';
                        } else {
                            correctAnswer = 'True';
                        }
                        break;
                    case 'matching':
                        correctAnswer = '';
                        break;
                    case 'ordering':
                        correctAnswer = '';
                        break;
                    case 'categorize':
                        correctAnswer = '';
                        break;
                    case 'slider':
                        correctAnswer = '';
                        break;
                    case 'hotspot':
                        correctAnswer = '';
                        break;
                    case 'poll':
                        // Polls don't have correct answers
                        correctAnswer = '';
                        break;
                    case 'multiple_select':
                        // Multiple select can have array of correct answers
                        correctAnswer = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer || ''];
                        break;
                    default:
                        // multiple_choice, fill_blank, short_answer
                        correctAnswer = q.correctAnswer || '';
                }

                return {
                    id: `q${index + 1}`,
                    type: questionType,
                    question: q.question || '',
                    options: Array.isArray(q.options) ? q.options : 
                        (questionType === 'true_false' ? ['True', 'False'] : []),
                    correctAnswer,
                    explanation: q.explanation || '',
                    difficulty: Math.min(5, Math.max(1, q.difficulty || difficulty)) as 1 | 2 | 3 | 4 | 5,
                    points: questionType === 'poll' ? 0 : pointsPerQuestion,
                    // Kahoot-style bonuses
                    bonusTimePoints: questionType === 'poll' ? false : speedBonusEnabled,
                    // Ordering question fields
                    orderingItems: Array.isArray(q.orderingItems) ? q.orderingItems : undefined,
                    // Matching question fields
                    matchingPairs: Array.isArray(q.matchingPairs) ? q.matchingPairs : undefined,
                    // Slider question fields
                    sliderMin: q.sliderMin,
                    sliderMax: q.sliderMax,
                    sliderStep: q.sliderStep || 1,
                    sliderCorrectValue: q.sliderCorrectValue,
                    sliderTolerance: q.sliderTolerance,
                    // Categorize question fields
                    categories: Array.isArray(q.categories) ? q.categories : undefined,
                    categoryItems: Array.isArray(q.categoryItems) ? q.categoryItems : undefined,
                    // Poll question field
                    isPoll: questionType === 'poll' || q.isPoll || false,
                    topics: Array.isArray(q.topics) ? q.topics : topics,
                };
            }
        );

        return NextResponse.json({
            title: parsedResponse.title || `Quiz: ${prompt.slice(0, 50)}`,
            questions,
        });
    } catch (error) {
        console.error('Error generating quiz:', error);
        return NextResponse.json(
            { error: 'Failed to generate quiz' },
            { status: 500 }
        );
    }
}

function validateQuestionType(type: string): QuestionType {
    const normalized = String(type || '')
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, '_');
    const validTypes: QuestionType[] = [
        'multiple_choice',
        'multiple_select',
        'fill_blank',
        'true_false',
        'short_answer',
        'ordering',
        'matching',
        'audio_response',
        // Kahoot-style question types
        'slider',
        'poll',
        'categorize',
        'hotspot',
    ];
    return validTypes.includes(normalized as QuestionType)
        ? (normalized as QuestionType)
        : 'multiple_choice';
}
