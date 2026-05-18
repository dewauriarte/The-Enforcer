import { NextRequest, NextResponse } from 'next/server';
import { generateWithDynamicSettings } from '@/lib/ai/gemini';
import { buildLanguagePromptBlock, resolveAIRequestContext } from '@/lib/ai/context';
import { generateFeedbackPrompt } from '@/lib/ai/prompts';
import type { AIRequestContext, CEFRLevel, SessionMode } from '@/types';
import { requireAuth } from '@/lib/api/require-auth';

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        if (!auth.ok) return auth.response;

        const body = await request.json();
        const { userInput, userLevel, mode, targetStructure, previousErrors, aiContext } = body as {
            userInput: string;
            userLevel: CEFRLevel;
            mode: SessionMode;
            targetStructure?: string;
            previousErrors?: string[];
            aiContext?: AIRequestContext;
        };

        // Validate required fields
        if (!userInput || !userLevel || !mode) {
            return NextResponse.json(
                { error: 'Missing required fields: userInput, userLevel, mode' },
                { status: 400 }
            );
        }

        const resolvedContext = await resolveAIRequestContext({
            ...aiContext,
            screenType: aiContext?.screenType || 'feedback',
        });
        const languageBlock = buildLanguagePromptBlock(resolvedContext);

        // Generate the prompt
        const prompt = generateFeedbackPrompt({
            userLevel: userLevel as CEFRLevel,
            mode: mode as SessionMode,
            userInput,
            targetStructure,
            previousErrors,
            language: { targetLanguageName: resolvedContext.targetLanguageName },
        });

        const contextualPrompt = `${prompt}\n\n${languageBlock}`;

        // Call Gemini with dynamic settings + usage tracking
        const text = await generateWithDynamicSettings(contextualPrompt, {
            requestType: 'feedback',
            requestContext: resolvedContext,
            userId: auth.uid,
        });

        // Try to parse as JSON, or return raw text
        try {
            // Extract JSON from markdown code blocks if present
            const jsonMatch = text.match(/```json\n?([\s\S]*?)\n?```/) || text.match(/\{[\s\S]*\}/);
            const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;
            const feedback = JSON.parse(jsonStr);

            return NextResponse.json({
                success: true,
                feedback,
                rawResponse: text,
            });
        } catch {
            // If not valid JSON, return the raw text
            return NextResponse.json({
                success: true,
                feedback: null,
                rawResponse: text,
                parseError: 'Could not parse as JSON',
            });
        }
    } catch (error) {
        console.error('Gemini API error:', error);

        // Check if it's an API key error
        if (error instanceof Error && error.message.includes('API key')) {
            return NextResponse.json(
                { error: 'GEMINI_API_KEY not configured', details: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to generate feedback', details: String(error) },
            { status: 500 }
        );
    }
}
