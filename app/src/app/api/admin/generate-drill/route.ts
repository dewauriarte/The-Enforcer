import { NextRequest, NextResponse } from 'next/server';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import type { AIRequestContext, DrillExercise, DrillType, ErrorCategory } from '@/types';
import { requireCommander } from '@/lib/api/require-commander';

interface GenerateDrillRequest {
    prompt: string;
    itemCount?: number;
    difficulty?: 1 | 2 | 3 | 4 | 5;
    drillTypes?: string[];
    targetCategory?: ErrorCategory;
    aiContext?: AIRequestContext;
}

const DRILL_GENERATION_PROMPT = `You are an expert {targetLanguageName} language teacher creating drill exercises for a military-style language training application.

Generate a MIXED set of drill exercises using A VARIETY of the allowed types listed below.
**ALL content (prompts, answers, explanations, examples) MUST be in {targetLanguageName}.**

PROMPT: {prompt}
NUMBER OF EXERCISES: {itemCount}
DIFFICULTY LEVEL: {difficulty}/5
TARGET ERROR CATEGORY: {targetCategory}

**CRITICAL - ALLOWED DRILL TYPES:**
{drillTypes}

**INSTRUCTIONS:**
1. You MUST use valid JSON format.
2. You MUST use **EXACTLY** the type codes allowed.
3. **CRITICAL: You MUST distribute the {itemCount} exercises across MULTIPLE different types from the allowed list.**
4. **DO NOT generate only one type of exercise.**
5. If "multiple_choice", include 3-4 wrong alternatives.
6. If "ordering", "orderingItems" must be the correct sequence of strings.
7. If "matching", "matchingPairs" must contain correct pairs.

**DRILL TYPE FORMATS (Use these JSON structures — examples show format only, YOUR content must be in {targetLanguageName}):**

1. "fill_gap": Complete the sentence. Use "___" for the gap.
   Format: {"type": "fill_gap", "prompt": "[sentence in {targetLanguageName} with ___]", "correctAnswer": "[correct word]", "explanation": "[explanation]", "alternatives": ["[wrong1]", "[wrong2]"]}

2. "pattern_drill": Substitution practice. Use the prompt as the CUE.
   Format: {"type": "pattern_drill", "prompt": "[cue in {targetLanguageName}]", "correctAnswer": "[full sentence in {targetLanguageName}]"}

3. "substitution_drill": Change one element in the sentence.
   **CRITICAL**: You MUST provide "substitutionCue" separate from the prompt.
   Format: {"type": "substitution_drill", "prompt": "[sentence in {targetLanguageName}]", "substitutionCue": "[new element]", "correctAnswer": "[modified sentence]"}

4. "transformation_drill": Change grammatical form (negative/question/tense).
   **CRITICAL**: "transformationType" must be one of: "affirmative", "negative", "question", "past", "present", "future".
   Format: {"type": "transformation_drill", "prompt": "[sentence in {targetLanguageName}]", "correctAnswer": "[transformed sentence]", "transformationType": "question"}

5. "expansion_drill": Expand the sentence with a new element.
   **CRITICAL**: You MUST provide "expansionElement" separate from the prompt.
   Format: {"type": "expansion_drill", "prompt": "[short sentence in {targetLanguageName}]", "expansionElement": "[word to add]", "correctAnswer": "[expanded sentence]"}

6. "speed_drill": Rapid fire conjugation or transformation.
   Format: {"type": "speed_drill", "prompt": "[verb/form cue in {targetLanguageName}]", "correctAnswer": "[correct form]"}

7. "ordering": Reorder words to form a sentence.
   Format: {"type": "ordering", "prompt": "[instruction in {targetLanguageName}]", "orderingItems": ["[word1]", "[word2]", "[word3]", "[word4]"], "correctAnswer": "[correct sentence]"}

8. "matching": Match pairs (collocations, synonyms, etc).
   Format: {"type": "matching", "prompt": "[instruction in {targetLanguageName}]", "matchingPairs": [{"left": "[term1]", "right": "[match1]"}, {"left": "[term2]", "right": "[match2]"}]}

9. "multiple_choice": Select the correct answer.
   Format: {"type": "multiple_choice", "prompt": "[question in {targetLanguageName}]", "correctAnswer": "[correct]", "alternatives": ["[wrong1]", "[wrong2]", "[wrong3]"]}

10. "true_false": Determine truth.
    Format: {"type": "true_false", "prompt": "[statement in {targetLanguageName}]", "correctAnswer": "true|false", "explanation": "[explanation]"}

11. "minimal_pairs": Distinguish sounds.
    Format: {"type": "minimal_pairs", "prompt": "[instruction in {targetLanguageName}]", "correctAnswer": "[word1]", "alternatives": ["[similar-sounding word]"]}

12. "dictation": Listen and write (Audio will be generated later, provide text).
    Format: {"type": "dictation", "prompt": "[instruction in {targetLanguageName}]", "correctAnswer": "[sentence in {targetLanguageName}]", "audioUrl": ""}

13. "speaking": Oral response to a prompt.
    Format: {"type": "speaking", "prompt": "[speaking task in {targetLanguageName}]", "correctAnswer": "[sample answer in {targetLanguageName}]"}

14. "free_response": Written response.
    Format: {"type": "free_response", "prompt": "[writing task in {targetLanguageName}]", "correctAnswer": "[sample answer in {targetLanguageName}]"}

15. "shadowing": Listen and repeat.
    Format: {"type": "shadowing", "prompt": "[instruction in {targetLanguageName}]", "correctAnswer": "[sentence to repeat in {targetLanguageName}]"}

16. "chain_drill": Connect sentences. Pattern to follow is in correctAnswer.
    Format: {"type": "chain_drill", "prompt": "[starter sentence in {targetLanguageName}]", "correctAnswer": "[continuation in {targetLanguageName}]"}

OUTPUT FORMAT - JSON ONLY:
{
  "title": "[Title in {targetLanguageName}]",
  "instructions": "[Instructions in {targetLanguageName}]",
  "exercises": [
    { ...exercise object... }
  ]
}

**CRITICAL LANGUAGE RULE: Every single piece of content — titles, prompts, answers, explanations, alternatives — MUST be in {targetLanguageName}. Do NOT use any other language.**`;

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const body: GenerateDrillRequest = await request.json();
        const {
            prompt,
            itemCount = 10,
            difficulty = 2,
            drillTypes = ['fill_gap', 'pattern_drill'],
            targetCategory = 'other',
            aiContext,
        } = body;

        if (!prompt) {
            return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
        }

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'drill',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        // Format drill types as a comma-separated list for strict enforcement
        const drillTypesFormatted = drillTypes.join(', ');

        const formattedPrompt = DRILL_GENERATION_PROMPT
            .replace(/\{targetLanguageName\}/g, resolvedContext.targetLanguageName)
            .replace('{prompt}', prompt)
            .replace(/{itemCount}/g, String(itemCount))
            .replace(/{difficulty}/g, String(difficulty))
            .replace('{drillTypes}', drillTypesFormatted)
            .replace(/{targetCategory}/g, targetCategory);

        const contextualPrompt = `${formattedPrompt}\n\n${languagePromptBlock}`;

        const response = await generateWithDynamicSettings(contextualPrompt, {
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            requestType: 'admin_generate_drill',
            requestContext: resolvedContext,
        });

        // Parse the JSON response
        let parsedResponse;
        try {
            // Clean the response
            let cleanResponse = response.trim();
            if (cleanResponse.startsWith('```json')) {
                cleanResponse = cleanResponse.slice(7);
            }
            if (cleanResponse.startsWith('```')) {
                cleanResponse = cleanResponse.slice(3);
            }
            if (cleanResponse.endsWith('```')) {
                cleanResponse = cleanResponse.slice(0, -3);
            }
            cleanResponse = cleanResponse.trim();

            try {
                parsedResponse = JSON.parse(cleanResponse);
            } catch {
                console.log('Initial parse failed, attempting to repair JSON...');
                const lastValidBracket = cleanResponse.lastIndexOf('}');
                if (lastValidBracket > 0) {
                    let repaired = cleanResponse.slice(0, lastValidBracket + 1);
                    const openBraces = (repaired.match(/{/g) || []).length;
                    const closeBraces = (repaired.match(/}/g) || []).length;
                    const openBrackets = (repaired.match(/\[/g) || []).length;
                    const closeBrackets = (repaired.match(/\]/g) || []).length;

                    for (let i = 0; i < openBrackets - closeBrackets; i++) repaired += ']';
                    for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';

                    parsedResponse = JSON.parse(repaired);
                    console.log(`Repaired JSON successfully with ${parsedResponse.exercises?.length || 0} exercises`);
                } else {
                    throw new Error('Cannot repair JSON');
                }
            }
        } catch (parseError) {
            console.error('Failed to parse AI response:', response.slice(0, 500) + '...');
            return NextResponse.json(
                { error: 'Failed to parse AI response.' },
                { status: 500 }
            );
        }

        // Validate exercises and standardize types
        const exercises: DrillExercise[] = (parsedResponse.exercises || []).map(
            (ex: any, index: number) => {
                const validatedType = validateDrillType(ex.type, drillTypes);

                // Handle Ordering Items: Convert strings to objects with IDs
                let orderingItems: { id: string; text: string }[] | undefined = undefined;
                if (Array.isArray(ex.orderingItems)) {
                    orderingItems = ex.orderingItems.map((item: string | { id: string; text: string }) => {
                        if (typeof item === 'string') {
                            return { id: crypto.randomUUID(), text: item };
                        }
                        return item;
                    });
                }

                return {
                    id: crypto.randomUUID(),
                    type: validatedType,
                    // Basic fields
                    prompt: ex.prompt || '',
                    correctAnswer: ex.correctAnswer || '',
                    alternatives: Array.isArray(ex.alternatives) ? ex.alternatives : [],
                    explanation: ex.explanation || '',

                    // Complex fields
                    orderingItems,
                    matchingPairs: Array.isArray(ex.matchingPairs) ? ex.matchingPairs : undefined,
                    transformationType: ex.transformationType || undefined,
                    expansionElement: ex.expansionElement || undefined,
                    substitutionCue: ex.substitutionCue || undefined,

                    // Media placeholders (AI can't generate files, but can provide URLs if needed later)
                    audioUrl: ex.audioUrl || undefined,
                };
            }
        );

        // Calculate primary type based on frequencies
        const typeCounts: Record<string, number> = {};
        exercises.forEach(ex => {
            const exType = ex.type || drillTypes[0] || 'fill_gap';
            typeCounts[exType] = (typeCounts[exType] || 0) + 1;
        });

        const primaryType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
            validateDrillType(parsedResponse.type, drillTypes);

        return NextResponse.json({
            title: parsedResponse.title || `Drill: ${prompt.slice(0, 50)}`,
            type: primaryType as DrillType,
            instructions: parsedResponse.instructions || 'Complete the exercises.',
            exercises,
        });

    } catch (error) {
        console.error('Error generating drill:', error);
        return NextResponse.json(
            { error: 'Failed to generate drill' },
            { status: 500 }
        );
    }
}

function validateDrillType(type: string, allowedTypes: string[]): DrillType {
    if (!type) {
        const normalizedAllowed = allowedTypes.map((t) =>
            String(t || '').toLowerCase().trim().replace(/[\s-]+/g, '_')
        );
        return (normalizedAllowed[0] as DrillType) || 'fill_gap';
    }

    // Normalize: lowercase, trim, replace dashes/spaces with underscores
    const normalized = String(type || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
    const normalizedAllowed = allowedTypes.map((t) =>
        String(t || '').toLowerCase().trim().replace(/[\s-]+/g, '_')
    );

    const validTypes: DrillType[] = [
        'minimal_pairs', 'fill_gap', 'pattern_drill', 'translation',
        'shadowing', 'error_correction', 'ordering', 'matching',
        'dictation', 'substitution_drill', 'transformation_drill',
        'backward_buildup', 'expansion_drill', 'chain_drill',
        'speed_drill', 'multiple_choice', 'free_response', 'speaking', 'true_false'
    ];

    if (validTypes.includes(normalized as DrillType) && normalizedAllowed.includes(normalized)) {
        return normalized as DrillType;
    }

    // Common variations fallback
    if (normalizedAllowed.includes('multiple_choice') && (normalized.includes('choice') || normalized.includes('multiple'))) return 'multiple_choice';
    if (normalizedAllowed.includes('true_false') && (normalized.includes('true') || normalized.includes('false'))) return 'true_false';
    if (normalizedAllowed.includes('fill_gap') && (normalized.includes('fill') || normalized.includes('gap'))) return 'fill_gap';
    if (normalizedAllowed.includes('pattern_drill') && normalized.includes('pattern')) return 'pattern_drill';
    if (normalizedAllowed.includes('translation') && normalized.includes('translat')) return 'translation';
    if (normalizedAllowed.includes('error_correction') && (normalized.includes('error') || normalized.includes('correct'))) return 'error_correction';
    if (normalizedAllowed.includes('matching') && normalized.includes('match')) return 'matching';
    if (normalizedAllowed.includes('ordering') && normalized.includes('order')) return 'ordering';
    if (normalizedAllowed.includes('speaking') && (normalized.includes('speak') || normalized.includes('oral'))) return 'speaking';

    return (normalizedAllowed[0] as DrillType) || 'fill_gap';
}
