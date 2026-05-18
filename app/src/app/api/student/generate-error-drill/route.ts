import { NextRequest, NextResponse } from 'next/server';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { getErrorBankEntries } from '@/lib/firebase/progress';
import type { AIRequestContext, DrillExercise, DrillType, ErrorCategory } from '@/types';
import { requireAuth } from '@/lib/api/require-auth';

interface GenerateErrorDrillRequest {
    userId?: string;
    category?: ErrorCategory;
    maxItems?: number;
    difficulty?: 1 | 2 | 3 | 4 | 5;
    aiContext?: AIRequestContext;
}

// Map error categories to optimal drill types for attacking each weakness
const ERROR_CATEGORY_TO_DRILL_TYPES: Record<string, DrillType[]> = {
    articles: ['fill_gap', 'pattern_drill', 'multiple_choice', 'error_correction'],
    prepositions: ['fill_gap', 'substitution_drill', 'multiple_choice', 'pattern_drill'],
    tense: ['transformation_drill', 'fill_gap', 'pattern_drill', 'substitution_drill'],
    word_order: ['ordering', 'transformation_drill', 'error_correction'],
    collocation: ['matching', 'fill_gap', 'multiple_choice', 'pattern_drill'],
    pronunciation: ['minimal_pairs', 'shadowing', 'dictation'],
    register: ['multiple_choice', 'error_correction', 'substitution_drill'],
    cohesion: ['fill_gap', 'ordering', 'matching'],
    vocabulary: ['fill_gap', 'matching', 'multiple_choice', 'translation'],
    grammar: ['pattern_drill', 'transformation_drill', 'fill_gap', 'error_correction'],
    drill: ['pattern_drill', 'speed_drill', 'substitution_drill', 'transformation_drill'],
    other: ['fill_gap', 'multiple_choice', 'pattern_drill'],
};

const ERROR_DRILL_PROMPT = `You are an expert {targetLanguageName} drill instructor creating TARGETED exercises to fix a student's specific errors.
**ALL content (prompts, answers, explanations) MUST be in {targetLanguageName}.**

The student has made these errors that need correction:

**STUDENT ERRORS:**
{errors}

**TOTAL EXERCISES TO GENERATE:** {itemCount}
**DIFFICULTY:** {difficulty}/5
**DRILL TYPES TO USE:** {drillTypes}

**YOUR MISSION:**
Create exercises that DIRECTLY attack these errors. Each exercise should:
1. Target one of the student's specific mistakes
2. Force them to practice the CORRECT form in {targetLanguageName}
3. Include similar but correct examples to build automaticity
4. Vary between recognition (multiple choice) and production (fill gap, transformation)

**DRILL TYPE FORMATS (format references only — YOUR content must be in {targetLanguageName}):**

1. "fill_gap": Complete the sentence with correct word.
   {"type": "fill_gap", "prompt": "[sentence in {targetLanguageName} with ___]", "correctAnswer": "[correct word]", "explanation": "[explanation]", "alternatives": ["[wrong1]", "[wrong2]"]}

2. "pattern_drill": Rapid repetition of correct pattern.
   {"type": "pattern_drill", "prompt": "[cue in {targetLanguageName}]", "correctAnswer": "[full sentence in {targetLanguageName}]"}

3. "substitution_drill": Change one element, keep structure.
   {"type": "substitution_drill", "prompt": "[sentence in {targetLanguageName}]", "substitutionCue": "[new element]", "correctAnswer": "[modified sentence]"}

4. "transformation_drill": Change grammatical form.
   {"type": "transformation_drill", "prompt": "[sentence in {targetLanguageName}]", "transformationType": "negative", "correctAnswer": "[transformed sentence]"}

5. "multiple_choice": Recognition exercise.
   {"type": "multiple_choice", "prompt": "[question in {targetLanguageName}]", "correctAnswer": "[correct]", "alternatives": ["[wrong1]", "[wrong2]", "[wrong3]"]}

6. "error_correction": Find and fix the error.
   {"type": "error_correction", "prompt": "[sentence with error in {targetLanguageName}]", "correctAnswer": "[corrected sentence]", "explanation": "[explanation]"}

7. "ordering": Arrange words correctly.
   {"type": "ordering", "prompt": "[instruction in {targetLanguageName}]", "orderingItems": ["[word1]", "[word2]", "[word3]", "[word4]"], "correctAnswer": "[correct sentence]"}

8. "matching": Match related items.
   {"type": "matching", "prompt": "[instruction in {targetLanguageName}]", "matchingPairs": [{"left": "[term1]", "right": "[match1]"}, {"left": "[term2]", "right": "[match2]"}]}

9. "minimal_pairs": Sound discrimination.
   {"type": "minimal_pairs", "prompt": "[instruction in {targetLanguageName}]", "correctAnswer": "[word1]", "alternatives": ["[similar-sounding word]"]}

10. "speed_drill": Rapid fire response.
    {"type": "speed_drill", "prompt": "[cue in {targetLanguageName}]", "correctAnswer": "[correct form]"}

**CRITICAL RULES:**
- Generate exercises that FORCE correct usage of what the student got wrong
- Include 3-5 variations of each error type for repetition
- Progress from recognition → production
- Include brief explanations for WHY the answer is correct

OUTPUT FORMAT - JSON ONLY:
{
  "title": "[Title in {targetLanguageName}]",
  "targetErrors": ["error1", "error2"],
  "exercises": [
    { ...exercise... }
  ]
}

**CRITICAL LANGUAGE RULE: Every prompt, answer, explanation, and alternative MUST be in {targetLanguageName}. Do NOT use any other language.**`;

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        if (!auth.ok) return auth.response;

        const body: GenerateErrorDrillRequest = await request.json();
        const { userId: requestedUserId, category, maxItems = 15, difficulty = 3, aiContext } = body;
        const userId = requestedUserId || auth.uid;

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'drill',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        if (requestedUserId && requestedUserId !== auth.uid) {
            return NextResponse.json(
                { error: 'Forbidden: cannot generate drills for another user' },
                { status: 403 }
            );
        }

        // Get errors due for review first
        let errorEntries = await getErrorBankEntries(userId, true);

        if (errorEntries.length === 0) {
            // No errors due - get recent errors instead
            const recentErrors = await getErrorBankEntries(userId, false);
            if (recentErrors.length === 0) {
                return NextResponse.json({
                    success: false,
                    message: 'No errors found in Error Bank. Complete some drills first!',
                    drill: null
                });
            }
            // Use recent errors
            errorEntries = recentErrors.slice(0, 10);
        }

        // Filter by category if specified
        const filteredErrors = category
            ? errorEntries.filter(e => e.errorType === category || mapErrorTypeToCategory(e.errorType) === category)
            : errorEntries;

        const errorsToTarget = filteredErrors.slice(0, Math.min(10, filteredErrors.length));

        if (errorsToTarget.length === 0) {
            return NextResponse.json({
                success: false,
                message: `No errors found for category: ${category}`,
                drill: null
            });
        }

        // Determine drill types based on error categories
        const errorCategories = [...new Set(errorsToTarget.map(e => mapErrorTypeToCategory(e.errorType)))];
        const drillTypes = [...new Set(
            errorCategories.flatMap(cat => ERROR_CATEGORY_TO_DRILL_TYPES[cat] || ERROR_CATEGORY_TO_DRILL_TYPES.other)
        )].slice(0, 5);

        // Format errors for prompt
        const formattedErrors = errorsToTarget.map(e =>
            `- "${e.word}" (${e.errorType}) - Context: "${e.context}" - Occurrences: ${e.reviewCount}`
        ).join('\n');

        const prompt = ERROR_DRILL_PROMPT
            .replace(/\{targetLanguageName\}/g, resolvedContext.targetLanguageName)
            .replace('{errors}', formattedErrors)
            .replace('{itemCount}', String(maxItems))
            .replace('{difficulty}', String(difficulty))
            .replace('{drillTypes}', drillTypes.join(', '));

        const contextualPrompt = `${prompt}\n\n${languagePromptBlock}`;

        const response = await generateWithDynamicSettings(contextualPrompt, {
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            requestType: 'student_generate_error_drill',
            requestContext: resolvedContext,
            userId: auth.uid,
        });

        // Parse response
        let parsedResponse;
        try {
            let cleanResponse = response.trim();
            if (cleanResponse.startsWith('```json')) cleanResponse = cleanResponse.slice(7);
            if (cleanResponse.startsWith('```')) cleanResponse = cleanResponse.slice(3);
            if (cleanResponse.endsWith('```')) cleanResponse = cleanResponse.slice(0, -3);
            cleanResponse = cleanResponse.trim();

            parsedResponse = JSON.parse(cleanResponse);
        } catch {
            // Attempt repair
            try {
                const lastBracket = response.lastIndexOf('}');
                if (lastBracket > 0) {
                    let repaired = response.slice(0, lastBracket + 1);
                    const openBraces = (repaired.match(/{/g) || []).length;
                    const closeBraces = (repaired.match(/}/g) || []).length;
                    const openBrackets = (repaired.match(/\[/g) || []).length;
                    const closeBrackets = (repaired.match(/\]/g) || []).length;

                    for (let i = 0; i < openBrackets - closeBrackets; i++) repaired += ']';
                    for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';

                    parsedResponse = JSON.parse(repaired);
                }
            } catch {
                return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
            }
        }

        // Validate and format exercises
        const exercises: DrillExercise[] = (parsedResponse.exercises || []).map(
            (ex: Record<string, unknown>, index: number) => {
                // Handle ordering items
                let orderingItems;
                if (Array.isArray(ex.orderingItems)) {
                    orderingItems = (ex.orderingItems as (string | { id: string; text: string })[]).map(
                        (item, idx) => typeof item === 'string'
                            ? { id: `ord_${index}_${idx}`, text: item }
                            : item
                    );
                }

                return {
                    id: `err_ex_${index}_${Date.now()}`,
                    type: validateDrillType(ex.type as string, drillTypes),
                    prompt: ex.prompt || '',
                    correctAnswer: ex.correctAnswer || '',
                    alternatives: Array.isArray(ex.alternatives) ? ex.alternatives : [],
                    explanation: ex.explanation || '',
                    orderingItems,
                    matchingPairs: Array.isArray(ex.matchingPairs) ? ex.matchingPairs : undefined,
                    transformationType: ex.transformationType as string | undefined,
                    expansionElement: ex.expansionElement as string | undefined,
                    substitutionCue: ex.substitutionCue as string | undefined,
                };
            }
        );

        // Determine primary type
        const typeCounts: Record<string, number> = {};
        exercises.forEach(ex => {
            const t = ex.type || 'fill_gap';
            typeCounts[t] = (typeCounts[t] || 0) + 1;
        });
        const primaryType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'fill_gap';

        return NextResponse.json({
            success: true,
            drill: {
                id: `error_drill_${Date.now()}`,
                title: parsedResponse.title || `Error Correction Drill`,
                type: primaryType as DrillType,
                instructions: `Attack your weak points! These exercises target your recent errors.`,
                targetErrors: errorsToTarget.map(e => e.word),
                errorEntryIds: errorsToTarget.map(e => e.id).filter(Boolean),
                exercises,
                difficulty,
                isErrorBased: true,
            },
            errorsTargeted: errorsToTarget.length,
            categories: errorCategories,
        });

    } catch (error) {
        console.error('Error generating error drill:', error);
        return NextResponse.json(
            { error: 'Failed to generate error-based drill' },
            { status: 500 }
        );
    }
}

function mapErrorTypeToCategory(errorType: string): string {
    const mapping: Record<string, string> = {
        vocabulary: 'vocabulary',
        grammar: 'grammar',
        pronunciation: 'pronunciation',
        drill: 'drill',
    };
    return mapping[errorType] || 'other';
}

function validateDrillType(type: string, allowedTypes: string[]): DrillType {
    const validTypes: DrillType[] = [
        'minimal_pairs', 'fill_gap', 'pattern_drill', 'translation',
        'shadowing', 'error_correction', 'ordering', 'matching',
        'dictation', 'substitution_drill', 'transformation_drill',
        'backward_buildup', 'expansion_drill', 'chain_drill',
        'speed_drill', 'multiple_choice', 'free_response', 'true_false'
    ];

    const normalized = (type || '').toLowerCase().trim().replace(/-/g, '_').replace(/\s+/g, '_');

    if (validTypes.includes(normalized as DrillType)) {
        return normalized as DrillType;
    }

    return (allowedTypes[0] as DrillType) || 'fill_gap';
}
