import { NextRequest, NextResponse } from 'next/server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { requireCommander } from '@/lib/api/require-commander';
import type { AIRequestContext, CEFRLevel, PerformTaskType } from '@/types';

interface GeneratePerformRequest {
    type: PerformTaskType;
    cefrLevel: CEFRLevel;
    topic: string;
    count: number;
    customPrompt?: string;
    difficulty?: 1 | 2 | 3 | 4 | 5;
    aiContext?: AIRequestContext;
}

// ============================================================
// PROMPTS FOR PERFORM TASKS
// ============================================================

const SPEAKING_TASK_PROMPT = `You are an expert {targetLanguageName} teacher creating speaking tasks for {targetLanguageName} learners in a military-style intensive language training program.

Generate {count} speaking tasks for oral practice.

CEFR Level: {cefrLevel}
Topic/Context: {topic}
Target Difficulty: {difficulty}/5 ({difficultyLabel})
{customPrompt}

REQUIREMENTS:
1. Each task should have a clear, actionable prompt that tells the student exactly what to speak about
2. Include specific instructions (e.g., "Use at least 3 past tense verbs")
3. Provide assessment criteria (rubric) with 3-5 points
4. Set appropriate time limits based on difficulty:
   - Difficulty 1: 30-60 seconds
   - Difficulty 2: 60-90 seconds
   - Difficulty 3: 90-120 seconds
   - Difficulty 4: 120-180 seconds
   - Difficulty 5: 180-300 seconds
5. ALL tasks MUST have difficulty: {difficulty}
6. Include target words per minute (WPM):
   - Difficulty 1: 60-80 WPM
   - Difficulty 2: 80-100 WPM
   - Difficulty 3: 100-120 WPM
   - Difficulty 4: 120-140 WPM
   - Difficulty 5: 140-160 WPM

TASK TYPES TO VARY:
- Description: Describe a person, place, object, or experience
- Narration: Tell a story or recount an event
- Opinion: Express and justify an opinion
- Comparison: Compare two things
- Instructions: Explain how to do something
- Role-play monologue: Pretend you're leaving a voicemail, giving a presentation, etc.

OUTPUT FORMAT (JSON only, no markdown — all text content MUST be in {targetLanguageName}):
{
    "tasks": [
        {
            "type": "speaking",
            "title": "[title in {targetLanguageName}]",
            "prompt": "[detailed prompt in {targetLanguageName}]",
            "instructions": "[specific instructions in {targetLanguageName}]",
            "rubric": ["[criterion 1]", "[criterion 2]", "[criterion 3]"],
            "timeLimit": 90,
            "difficulty": {difficulty},
            "targetWpm": 90,
            "topic": "[topic]"
        }
    ]
}

**CRITICAL LANGUAGE RULE: Every single piece of content — titles, prompts, instructions, rubric criteria — MUST be in {targetLanguageName}. Do NOT use any other language.**`;

const WRITING_TASK_PROMPT = `You are an expert {targetLanguageName} teacher creating writing tasks for {targetLanguageName} learners in a military-style intensive language training program.

Generate {count} writing tasks for written practice.

CEFR Level: {cefrLevel}
Topic/Context: {topic}
Target Difficulty: {difficulty}/5 ({difficultyLabel})
{customPrompt}

REQUIREMENTS:
1. Each task should have a clear, actionable prompt that tells the student exactly what to write
2. Include specific instructions (e.g., "Include a greeting and closing")
3. Provide assessment criteria (rubric) with 3-5 points
4. Set appropriate time limits based on difficulty:
   - Difficulty 1: 5-10 minutes (300-600 seconds)
   - Difficulty 2: 10-15 minutes (600-900 seconds)
   - Difficulty 3: 15-20 minutes (900-1200 seconds)
   - Difficulty 4: 20-30 minutes (1200-1800 seconds)
   - Difficulty 5: 30-45 minutes (1800-2700 seconds)
5. Set word count limits based on difficulty:
   - Difficulty 1: 30-50 words
   - Difficulty 2: 50-80 words
   - Difficulty 3: 80-150 words
   - Difficulty 4: 150-250 words
   - Difficulty 5: 250-400 words
6. ALL tasks MUST have difficulty: {difficulty}

TASK TYPES TO VARY:
- Email: Formal or informal email
- Message: Text message, chat, note
- Description: Describe a person, place, event
- Story: Short narrative or anecdote
- Opinion: Essay or blog post expressing views
- Review: Product, restaurant, movie review
- Letter: Formal letter, complaint, application
- Report: Summary or brief report

OUTPUT FORMAT (JSON only, no markdown — all text content MUST be in {targetLanguageName}):
{
    "tasks": [
        {
            "type": "writing",
            "title": "[title in {targetLanguageName}]",
            "prompt": "[detailed prompt in {targetLanguageName}]",
            "instructions": "[specific instructions in {targetLanguageName}]",
            "rubric": ["[criterion 1]", "[criterion 2]", "[criterion 3]"],
            "timeLimit": 600,
            "difficulty": {difficulty},
            "minWords": 60,
            "maxWords": 100,
            "topic": "[topic]"
        }
    ]
}

**CRITICAL LANGUAGE RULE: Every single piece of content — titles, prompts, instructions, rubric criteria — MUST be in {targetLanguageName}. Do NOT use any other language.**`;

// ============================================================
// API HANDLER
// ============================================================

export async function POST(request: NextRequest) {
    try {
        // Auth check - must be commander or higher
        const denied = await requireCommander(request);
        if (denied) return denied;

        const body: GeneratePerformRequest = await request.json();
        const {
            type,
            cefrLevel = 'A1',
            topic = 'general',
            count = 5,
            customPrompt = '',
            difficulty = 2,
            aiContext,
        } = body;

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'perform',
        });
        const languagePromptBlock = buildLanguagePromptBlock(resolvedContext);

        // Validate inputs
        if (!type || !['speaking', 'writing'].includes(type)) {
            return NextResponse.json(
                { error: 'Invalid type. Must be speaking or writing' },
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

        // Select the appropriate prompt
        const basePrompt = type === 'speaking' ? SPEAKING_TASK_PROMPT : WRITING_TASK_PROMPT;

        const formattedPrompt = basePrompt
            .replace(/\{targetLanguageName\}/g, resolvedContext.targetLanguageName)
            .replace(/{count}/g, String(count))
            .replace(/{cefrLevel}/g, cefrLevel)
            .replace(/{topic}/g, topic)
            .replace(/{difficulty}/g, String(difficulty))
            .replace(/{difficultyLabel}/g, difficultyLabel)
            .replace('{customPrompt}', customPrompt ? `\nADDITIONAL INSTRUCTIONS: ${customPrompt}` : '');

        const contextualPrompt = `${formattedPrompt}\n\n${languagePromptBlock}`;

        // Generate with AI
        const response = await generateWithDynamicSettings(contextualPrompt, {
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            requestType: 'admin_generate_perform',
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
                    console.log(`Repaired JSON with ${parsedResponse.tasks?.length || 0} tasks`);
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

        // Validate and normalize tasks
        const tasks = (parsedResponse.tasks || []).map((task: any, index: number) => {
            return {
                id: `generated_${Date.now()}_${index}`,
                type: type,
                title: task.title || `${type} Task ${index + 1}`,
                prompt: task.prompt || '',
                instructions: task.instructions || '',
                rubric: Array.isArray(task.rubric) ? task.rubric : [],
                cefrLevel: cefrLevel,
                timeLimit: task.timeLimit || (type === 'speaking' ? 90 : 600),
                difficulty: difficulty, // Always use the requested difficulty
                topic: task.topic || topic,
                // Speaking-specific
                targetWpm: type === 'speaking' ? (task.targetWpm || 100) : undefined,
                // Writing-specific
                minWords: type === 'writing' ? (task.minWords || 50) : undefined,
                maxWords: type === 'writing' ? (task.maxWords || 150) : undefined,
            };
        });

        if (!tasks.length) {
            const isProd = process.env.NODE_ENV === 'production';
            return NextResponse.json(
                {
                    error: 'AI returned no tasks. Try reducing count or simplifying the prompt.',
                    reason: 'empty_output',
                    ...(isProd ? {} : { debug: { rawPreview: response.slice(0, 500) } }),
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            type,
            count: tasks.length,
            tasks,
        });

    } catch (error) {
        console.error('Error generating perform tasks:', error);
        return NextResponse.json(
            { error: 'Failed to generate perform tasks' },
            { status: 500 }
        );
    }
}
