import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { requireCommander } from '@/lib/api/require-commander';
import { FieldValue } from 'firebase-admin/firestore';
import { resolveRuntimeModelConfig } from '@/lib/ai/runtime-model';
import type { AIRequestContext } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface GenerateFlashcardsRequest {
    content: string;
    lessonId: string;
    lessonTitle: string;
    volumeId: string;
    chapterId: string;
    count?: number; // Number of flashcards to generate (default: 5)
    target?: 'user' | 'global';
    aiContext?: AIRequestContext;
}

export async function POST(request: NextRequest) {
    try {
        const body: GenerateFlashcardsRequest = await request.json();
        const { content, lessonId, lessonTitle, volumeId, chapterId, count = 5, target = 'user' } = body;

        if (!content || !lessonId) {
            return NextResponse.json(
                { error: 'Missing required fields: content, lessonId' },
                { status: 400 }
            );
        }

        const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
        const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const decoded = await adminAuth().verifyIdToken(token);
        const userId = decoded.uid;

        if (target === 'global') {
            const denied = await requireCommander(request);
            if (denied) return denied;
        }

        const settingsSnap = await adminDb().collection('settings').doc('ai').get();
        const settings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
        const apiKey = String(settings.apiKey || '');
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI not configured. Please add API key in settings.' },
                { status: 503 }
            );
        }

        const resolvedContext = await resolveAIRequestContext({
            ...body.aiContext,
            screenType: body.aiContext?.screenType || 'general',
        });
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        // Initialize Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        const runtimeModel = resolveRuntimeModelConfig(settings, {
            temperature: Number(settings.temperature ?? 0.7),
            topP: Number(settings.topP ?? 0.8),
            topK: Number(settings.topK ?? 40),
            maxOutputTokens: Number(settings.maxOutputTokens ?? 1024),
        });
        const model = genAI.getGenerativeModel({
            model: runtimeModel.modelId,
            generationConfig: runtimeModel.generationConfig,
            ...(runtimeModel.modelConfig || {}),
        });

        // Create prompt for flashcard generation
        const prompt = `You are an expert ${resolvedContext.targetLanguageName} language teacher creating spaced repetition flashcards.

Analyze this lesson content and extract ${count} important vocabulary items, grammar patterns, or key phrases for SRS (Spaced Repetition System) flashcards.

LESSON CONTENT:
${content.substring(0, 4000)} // Limit to avoid token limits

INSTRUCTIONS:
1. Extract ${count} items worth learning
2. For each item, create a fill-in-the-blank sentence (cloze deletion)
3. Provide a natural example sentence where one word/phrase is replaced with ___BLANK___
4. Include pronunciation guide (IPA) for vocabulary
5. Add a brief explanation/translation if needed
6. Make sure sentences are at appropriate difficulty level

OUTPUT FORMAT (JSON):
{
  "flashcards": [
    {
      "front": "I ___BLANK___ to play football every day when I was young.",
      "back": "used to",
      "hint": "Past habit expression",
      "pronunciation": "/juːst tuː/",
      "explanation": "Used for past habits that are no longer true",
      "difficulty": "easy|medium|hard"
    }
  ]
}

${languageBlock}

Return ONLY valid JSON, no markdown or extra text.`;

        // Generate flashcards
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Parse JSON response
        let flashcardsData;
        try {
            // Remove markdown code blocks if present
            const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
            flashcardsData = JSON.parse(cleanedText);
        } catch {
            console.error('Failed to parse AI response:', text);
            return NextResponse.json(
                { error: 'Failed to parse AI response', details: text },
                { status: 500 }
            );
        }

        // Create SRS cards in Firebase
        const createdCards = [];
        const db = adminDb();
        const collectionName = target === 'global' ? 'srs_cards_global' : 'srs_cards';
        for (const card of flashcardsData.flashcards) {
            try {
                const srsCard = {
                    userId: target === 'global' ? null : userId,
                    front: card.front,
                    back: card.back,
                    context: card.hint || '',
                    ipa: card.pronunciation || '',
                    volumeId,
                    chapterId,
                    lessonId,
                    sourceType: 'lesson_text',
                    sourceId: lessonId,
                    sourceTitle: lessonTitle,
                    difficulty: 1 as const,
                    nextReview: new Date(),
                    interval: 0,
                    easeFactor: 2.5,
                    repetitions: 0,
                    lapses: 0,
                    state: 'new' as const,
                    status: 'published' as const,
                    tags: ['ai-generated', `lesson-${lessonId}`, lessonTitle],
                    isAIGenerated: true as const,
                };

                const docRef = await db.collection(collectionName).add({
                    ...srsCard,
                    createdAt: FieldValue.serverTimestamp(),
                    updatedAt: FieldValue.serverTimestamp(),
                    createdBy: userId,
                });

                createdCards.push({ ...srsCard, id: docRef.id });
            } catch (cardError) {
                console.error('Failed to create SRS card:', cardError);
            }
        }

        return NextResponse.json({
            success: true,
            count: createdCards.length,
            cards: createdCards,
            message: `Successfully generated ${createdCards.length} flashcards from lesson content`,
        });

    } catch (error) {
        console.error('Error generating flashcards:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate flashcards',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
