import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { requireCommander } from '@/lib/api/require-commander';
import { adminDb } from '@/lib/firebase/admin-server';
import { DEFAULT_PRIMARY_MODEL, isGeminiModelId, normalizeGeminiModelId } from '@/lib/ai/models';

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const { apiKey, model } = await request.json();

        let keyToTest = apiKey;
        
        // If using existing key, fetch from Firebase
        if (apiKey === 'USE_EXISTING') {
            const settingsSnap = await adminDb().collection('settings').doc('ai').get();
            const settings = settingsSnap.exists ? (settingsSnap.data() as any) : {};
            if (!settings.apiKey) {
                return NextResponse.json(
                    { success: false, error: 'No API key configured' },
                    { status: 400 }
                );
            }
            keyToTest = settings.apiKey;
        }

        if (!keyToTest) {
            return NextResponse.json(
                { success: false, error: 'API key is required' },
                { status: 400 }
            );
        }

        // Initialize Gemini with the provided key
        const genAI = new GoogleGenerativeAI(keyToTest);
        const requestedModel = typeof model === 'string' ? model.trim() : '';
        if (requestedModel && !isGeminiModelId(requestedModel)) {
            return NextResponse.json(
                { success: false, error: `Unsupported model: ${requestedModel}` },
                { status: 400 }
            );
        }

        const modelToTest = normalizeGeminiModelId(requestedModel, DEFAULT_PRIMARY_MODEL);
        
        // Try to generate a simple response to validate the key
        const geminiModel = genAI.getGenerativeModel({ model: modelToTest });
        
        const result = await geminiModel.generateContent('Say "OK" to confirm API connection.');
        const response = await result.response;
        const text = response.text();

        if (text) {
            return NextResponse.json({
                success: true,
                message: 'API key is valid',
                model: modelToTest,
                response: text.substring(0, 100),
            });
        }

        return NextResponse.json(
            { success: false, error: 'No response from API' },
            { status: 400 }
        );
    } catch (error) {
        console.error('API key validation error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        // Parse common error types
        if (errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('invalid')) {
            return NextResponse.json(
                { success: false, error: 'Invalid API key' },
                { status: 401 }
            );
        }
        
        if (errorMessage.includes('quota') || errorMessage.includes('RATE_LIMIT')) {
            return NextResponse.json(
                { success: false, error: 'API quota exceeded or rate limited' },
                { status: 429 }
            );
        }
        
        if (errorMessage.includes('not found') || errorMessage.includes('MODEL_NOT_FOUND')) {
            return NextResponse.json(
                { success: false, error: 'Model not available. Try a different model.' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}
