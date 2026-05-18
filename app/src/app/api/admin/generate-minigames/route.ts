import { NextRequest, NextResponse } from 'next/server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { requireCommander } from '@/lib/api/require-commander';
import type { AIRequestContext, CEFRLevel, MinigameType } from '@/types';

interface GenerateMinigamesRequest {
    type: MinigameType;
    cefrLevel: CEFRLevel;
    topic: string;
    count: number;
    customPrompt?: string;
    category?: string; // For fill_gap
    difficulty?: 1 | 2 | 3 | 4 | 5;
    aiContext?: AIRequestContext;
}

// ============================================================
// PROMPTS FOR EACH MINIGAME TYPE
// ============================================================

const SPEED_PAIRS_PROMPT = `You are an expert {targetLanguageName} pronunciation teacher creating minimal pairs exercises for students learning {targetLanguageName}.

Generate {count} minimal pairs for pronunciation practice.

CEFR Level: {cefrLevel}
Topic/Context: {topic}
Target Difficulty: {difficulty}/5 ({difficultyLabel})
{customPrompt}

REQUIREMENTS:
1. Each pair should have two {targetLanguageName} words with similar but distinct sounds
2. Focus on sounds that are commonly confused by learners of {targetLanguageName}
3. Include IPA notation for both sounds
4. Words should be appropriate for the CEFR level AND difficulty:
   - Difficulty 1-2: Common, everyday words
   - Difficulty 3: Mix of common and less common words
   - Difficulty 4-5: Include less common vocabulary, technical terms
5. Try to relate words to the topic when possible

OUTPUT FORMAT (JSON only, no markdown — all words MUST be in {targetLanguageName}):
{
    "items": [
        {
            "word1": "[word in {targetLanguageName}]",
            "word2": "[similar-sounding word in {targetLanguageName}]",
            "sound1": "/IPA/",
            "sound2": "/IPA/"
        }
    ]
}

**CRITICAL LANGUAGE RULE: All words and content MUST be in {targetLanguageName}. Do NOT use words from any other language.**`;

const FILL_GAP_PROMPT = `You are an expert {targetLanguageName} teacher creating fill-in-the-blank exercises for {targetLanguageName} learners.

Generate {count} fill-in-the-blank sentences.

CEFR Level: {cefrLevel}
Topic/Context: {topic}
Category Focus: {category}
Target Difficulty: {difficulty}/5 ({difficultyLabel})
{customPrompt}

REQUIREMENTS:
1. Each sentence should have exactly ONE blank marked with "_____"
2. The blank should test the specified category:
   - grammar: verb tenses, articles, pronouns, etc.
   - vocabulary: word choice, synonyms
   - preposition: correct preposition usage
   - verb: verb forms, conjugation
   - article: a/an/the usage
3. Provide helpful hints (1-2 per item)
4. Sentences should be natural and contextual
5. Difficulty MUST match the target difficulty {difficulty}/5:
   - Difficulty 1: Very simple, short sentences, basic vocabulary
   - Difficulty 2: Simple sentences, common vocabulary
   - Difficulty 3: Medium complexity, varied vocabulary
   - Difficulty 4: Complex sentences, less common vocabulary
   - Difficulty 5: Very complex, sophisticated vocabulary, idioms

OUTPUT FORMAT (JSON only, no markdown — all content MUST be in {targetLanguageName}):
{
    "items": [
        {
            "sentence": "[sentence in {targetLanguageName} with _____]",
            "correctAnswer": "[correct word in {targetLanguageName}]",
            "hints": ["[hint 1]", "[hint 2]"],
            "category": "[category]"
        }
    ]
}

**CRITICAL LANGUAGE RULE: Every sentence, answer, and hint MUST be in {targetLanguageName}. Do NOT use any other language.**`;

const ROLEPLAY_PROMPT = `You are an expert {targetLanguageName} conversation teacher creating roleplay scenarios for {targetLanguageName} learners.

Generate {count} roleplay scenarios for conversation practice.

CEFR Level: {cefrLevel}
Topic/Context: {topic}
Target Difficulty: {difficulty}/5 ({difficultyLabel})
{customPrompt}

REQUIREMENTS:
1. Each scenario should be realistic and practical
2. The AI persona should be clearly defined (who the AI pretends to be)
3. The initial prompt should be engaging and set up the conversation naturally
4. Target phrases should be useful expressions the student should practice
5. Difficulty MUST match {difficulty}/5:
   - Difficulty 1-2: Simple exchanges, basic phrases, predictable situations (beginner)
   - Difficulty 3: More complex negotiations, opinions (intermediate)
   - Difficulty 4-5: Nuanced discussions, debates, professional contexts (advanced)
6. Include 3-6 target phrases per scenario
7. Max turns should be 8-15 depending on complexity

DIFFICULTY TO LEVEL MAPPING:
- Difficulty 1-2 → "beginner"
- Difficulty 3 → "intermediate"  
- Difficulty 4-5 → "advanced"

OUTPUT FORMAT (JSON only, no markdown — all content MUST be in {targetLanguageName}):
{
    "items": [
        {
            "title": "[scenario title in {targetLanguageName}]",
            "description": "[scenario description in {targetLanguageName}]",
            "difficulty": "beginner|intermediate|advanced",
            "aiPersona": "[AI persona description — the persona speaks {targetLanguageName}]",
            "initialPrompt": "[opening line in {targetLanguageName}]",
            "targetPhrases": ["[phrase in {targetLanguageName}]", "[phrase in {targetLanguageName}]"],
            "maxTurns": 10
        }
    ]
}

**CRITICAL LANGUAGE RULE: Every title, description, persona, prompt, and target phrase MUST be in {targetLanguageName}. The roleplay conversation happens entirely in {targetLanguageName}. Do NOT use any other language.**`;

// ============================================================
// API HANDLER
// ============================================================

export async function POST(request: NextRequest) {
    console.log('[generate-minigames] Request received');
    try {
        // Auth check - must be commander or higher
        console.log('[generate-minigames] Checking auth...');
        const denied = await requireCommander(request);
        if (denied) {
            console.log('[generate-minigames] Auth denied');
            return denied;
        }
        console.log('[generate-minigames] Auth passed');

        const body: GenerateMinigamesRequest = await request.json();
        const {
            type,
            cefrLevel = 'A1',
            topic = 'general',
            count = 10,
            customPrompt = '',
            category = 'grammar',
            difficulty = 2,
            aiContext,
        } = body;

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'minigame',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        // Validate inputs
        if (!type || !['speed_pairs', 'fill_gap', 'roleplay'].includes(type)) {
            return NextResponse.json(
                { error: 'Invalid type. Must be speed_pairs, fill_gap, or roleplay' },
                { status: 400 }
            );
        }

        if (count < 1 || count > 20) {
            return NextResponse.json(
                { error: 'Count must be between 1 and 20' },
                { status: 400 }
            );
        }

        // Difficulty labels for prompt
        const difficultyLabels: Record<number, string> = {
            1: 'Very Easy',
            2: 'Easy',
            3: 'Medium',
            4: 'Hard',
            5: 'Very Hard',
        };
        const difficultyLabel = difficultyLabels[difficulty] || 'Medium';

        // Select and format the appropriate prompt
        let basePrompt: string;
        switch (type) {
            case 'speed_pairs':
                basePrompt = SPEED_PAIRS_PROMPT;
                break;
            case 'fill_gap':
                basePrompt = FILL_GAP_PROMPT;
                break;
            case 'roleplay':
                basePrompt = ROLEPLAY_PROMPT;
                break;
            default:
                basePrompt = SPEED_PAIRS_PROMPT;
        }

        const formattedPrompt = basePrompt
            .replace(/\{targetLanguageName\}/g, resolvedContext.targetLanguageName)
            .replace(/{count}/g, String(count))
            .replace(/{cefrLevel}/g, cefrLevel)
            .replace(/{topic}/g, topic)
            .replace(/{category}/g, category)
            .replace(/{difficulty}/g, String(difficulty))
            .replace(/{difficultyLabel}/g, difficultyLabel)
            .replace('{customPrompt}', customPrompt ? `\nADDITIONAL INSTRUCTIONS: ${customPrompt}` : '');

        const contextualPrompt = `${formattedPrompt}\n\n${languagePromptBlock}`;

        // Generate with AI
        const response = await generateWithDynamicSettings(contextualPrompt, {
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            requestType: 'admin_generate_minigames',
            requestContext: resolvedContext,
        });

        // Parse the JSON response
        let parsedResponse;
        try {
            let cleanResponse = response.trim();
            
            // Remove markdown code blocks if present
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
                // Try to repair truncated JSON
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
                    console.log(`Repaired JSON with ${parsedResponse.items?.length || 0} items`);
                } else {
                    throw new Error('Cannot repair JSON');
                }
            }
        } catch {
            console.error('Failed to parse AI response:', response.slice(0, 500));
            return NextResponse.json(
                { error: 'Failed to parse AI response. Try reducing the count or simplifying the prompt.' },
                { status: 500 }
            );
        }

        // Validate and normalize items based on type
        const items = (parsedResponse.items || []).map((item: any, index: number) => {
            const base = {
                id: `generated_${Date.now()}_${index}`,
                game: type,
            };

            switch (type) {
                case 'speed_pairs':
                    return {
                        ...base,
                        word1: item.word1 || '',
                        word2: item.word2 || '',
                        sound1: item.sound1 || '',
                        sound2: item.sound2 || '',
                    };
                case 'fill_gap':
                    return {
                        ...base,
                        sentence: item.sentence || '',
                        correctAnswer: item.correctAnswer || '',
                        hints: Array.isArray(item.hints) ? item.hints : [],
                        category: item.category || category,
                    };
                case 'roleplay':
                    return {
                        ...base,
                        title: item.title || '',
                        description: item.description || '',
                        difficulty: item.difficulty || 'beginner',
                        aiPersona: item.aiPersona || '',
                        initialPrompt: item.initialPrompt || '',
                        targetPhrases: Array.isArray(item.targetPhrases) ? item.targetPhrases : [],
                        maxTurns: item.maxTurns || 10,
                    };
                default:
                    return base;
            }
        });

        if (!items.length) {
            const isProd = process.env.NODE_ENV === 'production';
            return NextResponse.json(
                {
                    error: 'AI returned no items. Try reducing count or simplifying the prompt.',
                    reason: 'empty_output',
                    ...(isProd ? {} : { debug: { rawPreview: response.slice(0, 500) } }),
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            type,
            count: items.length,
            items,
        });

    } catch (error) {
        console.error('Error generating minigames:', error);
        return NextResponse.json(
            { error: 'Failed to generate minigames' },
            { status: 500 }
        );
    }
}
