import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';
import type { AIRequestContext } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RoleplayMessage {
    role: 'user' | 'ai' | 'system';
    content: string;
}

interface RoleplayResponseRequest {
    scenario?: string;
    conversation: RoleplayMessage[];
    persona?: string;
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

        const body: RoleplayResponseRequest = await request.json();
        const scenario = String(body.scenario || '').trim();
        const persona = String(body.persona || 'Friendly native speaker').trim();
        const conversation = Array.isArray(body.conversation) ? body.conversation : [];

        const resolvedContext = await resolveAIRequestContext({
            ...body.aiContext,
            screenType: body.aiContext?.screenType || 'minigame',
        });
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        if (!conversation.length) {
            return NextResponse.json({ error: 'Missing required field: conversation' }, { status: 400 });
        }

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const settings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(settings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json({ error: 'AI not configured' }, { status: 503 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(settings, {
            temperature: 0.8,
            topP: 0.9,
            topK: 40,
            maxOutputTokens: 256,
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        const formattedConversation = conversation
            .slice(-20)
            .map((m) => {
                const role = m.role === 'ai' ? 'ASSISTANT' : m.role === 'user' ? 'USER' : 'SYSTEM';
                return `${role}: ${String(m.content || '').trim()}`;
            })
            .join('\n');

        const prompt = `You are roleplaying as: ${persona}.

Scenario: ${scenario || 'general'}

Rules:
1) Keep responses short (1-2 sentences).
2) Stay in character.
3) Ask a follow-up question to continue the conversation.
4) Do not provide meta commentary or scoring.
5) Speak in ${resolvedContext.targetLanguageName} unless the scenario explicitly requires another language.

${languageBlock}

Conversation so far:
${formattedConversation}

Respond as ASSISTANT only (plain text, no JSON, no markdown).`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();
        const response = text.replace(/```[\s\S]*?```/g, '').trim();

        if (!response) {
            return NextResponse.json({ error: 'No response produced' }, { status: 500 });
        }

        return NextResponse.json({ success: true, response });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to generate roleplay response', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

