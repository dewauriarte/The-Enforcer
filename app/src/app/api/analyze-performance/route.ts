import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { requireAuth } from '@/lib/api/require-auth';
import { adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';
import type { AIRequestContext } from '@/types';

export async function POST(req: NextRequest) {
    try {
        const auth = await requireAuth(req);
        if (!auth.ok) return auth.response;

        const body = await req.json();
        const { content, taskType, level, prompt, timeLimit, timeSpent, aiContext } = body as {
            content: string;
            taskType: string;
            level: string;
            prompt: string;
            timeLimit: number;
            timeSpent: number;
            aiContext?: AIRequestContext;
        };

        if (!content || !taskType || !level || !prompt) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'perform',
        });
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        const analysisPrompt = `You are analyzing a student's ${resolvedContext.targetLanguageName} performance under timed pressure. Be a tough but fair Drill Sergeant.

Task Type: ${taskType.toUpperCase()}
Level: ${level}
Prompt: "${prompt}"
Time Limit: ${timeLimit}s
Time Used: ${timeSpent}s

Student's ${taskType === 'speaking' ? 'Transcript' : 'Response'}:
"${content}"

${languageBlock}

Provide a detailed analysis in JSON format (ONLY return valid JSON, no markdown):
{
  "overallScore": <number 0-10>,
  "fluency": <number 0-10>,
  "accuracy": <number 0-10>,
  "taskAchievement": <number 0-10>,
  "wpm": <number, words per minute based on content length and time>,
  "errors": [
    {"type": "grammar|vocabulary|pronunciation|spelling", "error": "the incorrect part", "correction": "correct version", "explanation": "brief explanation"}
  ],
  "strengths": ["list of things done well"],
  "improvements": ["specific areas to improve"],
  "verdict": "Brutal but motivating feedback in 2-3 sentences, like a military drill sergeant"
}`;

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const aiSettings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(aiSettings.apiKey || process.env.GEMINI_API_KEY || '');
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI not configured' },
                { status: 503 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(aiSettings, {
            temperature: 0.3,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json',
        });

        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        const result = await model.generateContent(analysisPrompt);
        const response = await result.response;
        const text = response.text();

        // Parse the JSON response
        let analysis;
        try {
            analysis = JSON.parse(text);
        } catch {
            // If parsing fails, return raw text as verdict
            analysis = {
                overallScore: 5,
                fluency: 5,
                accuracy: 5,
                taskAchievement: 5,
                wpm: Math.round((content.split(' ').length / timeSpent) * 60),
                errors: [],
                strengths: [],
                improvements: [],
                verdict: text
            };
        }

        return NextResponse.json(analysis);

    } catch (error) {
        console.error('Analysis error:', error);
        return NextResponse.json(
            { 
                error: 'Failed to analyze performance',
                overallScore: 0,
                verdict: 'Error al analizar. Verifica que la API key de Gemini esté configurada.'
            },
            { status: 500 }
        );
    }
}
