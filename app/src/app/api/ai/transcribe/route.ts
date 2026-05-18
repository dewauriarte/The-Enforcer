import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminDb } from '@/lib/firebase/admin-server';
import { requireAuth } from '@/lib/api/require-auth';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import type { AIRequestContext } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface TranscribeRequest {
    audioBase64: string;
    mimeType: string;
    language?: string;
    aiContext?: AIRequestContext;
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        if (!auth.ok) return auth.response;

        const body: TranscribeRequest = await request.json();
        const audioBase64 = String(body.audioBase64 || '').trim();
        const mimeType = String(body.mimeType || '').trim();
        const requestedLanguage = String(body.language || '').trim().toLowerCase();

        if (!audioBase64 || !mimeType) {
            return NextResponse.json({ error: 'Missing required fields: audioBase64, mimeType' }, { status: 400 });
        }

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const settings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(settings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json({ error: 'AI not configured' }, { status: 503 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(settings, {
            temperature: 0.2,
            topP: 0.8,
            topK: 40,
            maxOutputTokens: 1024,
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        const resolvedContext = await resolveAIRequestContext({
            ...body.aiContext,
            targetLanguage: body.aiContext?.targetLanguage || requestedLanguage || undefined,
            screenType: body.aiContext?.screenType || 'perform',
        });
        const languageCode = requestedLanguage || resolvedContext.targetLanguage;
        const languageName = resolvedContext.targetLanguageName || languageCode.toUpperCase();
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        const prompt = `You are a precise speech-to-text transcriber.
Transcribe the learner audio into plain text in ${languageName} (${languageCode}).

${languageBlock}

Rules:
1) Output ONLY the transcript text (no markdown, no JSON).
2) Keep words exactly as spoken; do not translate, rewrite, or summarize.
3) Do not add commentary or timestamps.
4) If parts are unclear, omit them rather than guessing.`;

        const result = await model.generateContent([
            { text: prompt },
            { inlineData: { mimeType, data: audioBase64 } },
        ]);

        const text = result.response.text().trim();
        if (!text) {
            return NextResponse.json({ error: 'No transcript produced' }, { status: 500 });
        }

        return NextResponse.json({ success: true, transcript: text });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to transcribe', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

