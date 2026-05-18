import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';
import type { AIRequestContext } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface AnalyzeMessageRequest {
    message: string;
    scenario?: string;
    aiContext?: AIRequestContext;
}

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function POST(request: NextRequest) {
    try {
        const token = getBearerToken(request);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        await adminAuth().verifyIdToken(token);

        const body: AnalyzeMessageRequest = await request.json();
        const message = String(body.message || '').trim();
        const scenario = String(body.scenario || '').trim();

        if (!message) {
            return NextResponse.json({ error: 'Missing required field: message' }, { status: 400 });
        }

        const resolvedContext = await resolveAIRequestContext({
            ...body.aiContext,
            screenType: body.aiContext?.screenType || 'minigame',
        });
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const settings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(settings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json({ error: 'AI not configured' }, { status: 503 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(settings, {
            temperature: 0.2,
            topP: 0.85,
            topK: 40,
            maxOutputTokens: 512,
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        const prompt = `You are a ${resolvedContext.targetLanguageName} tutor evaluating a short learner message for a roleplay minigame.

ROLEPLAY SCENARIO (optional): ${scenario || 'general'}

${languageBlock}

TASK:
1) Identify up to 3 grammar/wording errors (keep them short).
2) Provide the corrected version for each error.
3) Score the message 0-100 (A0-A1 friendly, focus on clarity).

OUTPUT JSON ONLY:
{
  "feedback": {
    "errors": ["incorrect snippet 1", "incorrect snippet 2"],
    "corrections": ["corrected snippet 1", "corrected snippet 2"],
    "score": 0-100
  }
}

Learner message:
"""${message}"""`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();
        const cleaned = text.replace(/```json\\n?|\\n?```/g, '').trim();

        let parsed: any;
        try {
            parsed = JSON.parse(cleaned);
        } catch {
            return NextResponse.json(
                { error: 'Failed to parse AI response', details: cleaned },
                { status: 500 }
            );
        }

        const feedback = parsed?.feedback || {};
        const errors = Array.isArray(feedback.errors) ? feedback.errors.map((s: any) => String(s)) : [];
        const corrections = Array.isArray(feedback.corrections) ? feedback.corrections.map((s: any) => String(s)) : [];
        const score = Math.max(0, Math.min(100, Number(feedback.score ?? 80)));

        return NextResponse.json({
            success: true,
            feedback: { errors, corrections, score },
        });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to analyze message', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

