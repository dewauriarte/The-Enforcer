import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import type { AIRequestContext, AISettings } from '@/types';
import { recordAIUsage } from '@/lib/ai/usage-analytics';
import {
    DEFAULT_FALLBACK_MODEL,
    DEFAULT_PRIMARY_MODEL,
    DEFAULT_REASONING_MODE,
    getReasoningConfig,
    getThinkingConfig,
    normalizeGeminiModelId,
    normalizeReasoningMode,
} from '@/lib/ai/models';

// ============================================
// Dynamic AI Settings Cache
// ============================================

let cachedSettings: AISettings | null = null;
let settingsLoadedAt: number = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Default settings when Firebase is not available (e.g., during build)
const DEFAULT_SETTINGS: AISettings = {
    id: 'ai',
    apiKey: process.env.GEMINI_API_KEY || '',
    selectedModel: DEFAULT_PRIMARY_MODEL,
    fallbackModel: DEFAULT_FALLBACK_MODEL,
    reasoningMode: DEFAULT_REASONING_MODE,
    temperature: 0.7,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 1024,
    isConfigured: !!process.env.GEMINI_API_KEY,
    updatedAt: new Date(),
    updatedBy: '',
};

/**
 * Get AI settings from Firebase (with caching) or fallback to env
 */
async function getSettings(): Promise<AISettings> {
    const now = Date.now();
    
    // Return cached settings if still valid
    if (cachedSettings && (now - settingsLoadedAt) < CACHE_TTL) {
        return cachedSettings;
    }
    
    // Try to load from Firebase (only on server side)
    if (typeof window === 'undefined') {
        try {
            const { adminDb } = await import('@/lib/firebase/admin-server');
            const snap = await adminDb().collection('settings').doc('ai').get();
            const data = snap.exists ? (snap.data() as any) : {};
            const selectedModel = normalizeGeminiModelId(data.selectedModel, DEFAULT_PRIMARY_MODEL);
            const fallbackModel = normalizeGeminiModelId(data.fallbackModel, DEFAULT_FALLBACK_MODEL);
            cachedSettings = {
                ...DEFAULT_SETTINGS,
                ...data,
                id: 'ai',
                selectedModel,
                fallbackModel,
                reasoningMode: normalizeReasoningMode(data.reasoningMode),
                isConfigured: Boolean(data.apiKey || DEFAULT_SETTINGS.apiKey),
                updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : (data.updatedAt || new Date()),
            } as AISettings;
            settingsLoadedAt = now;
            
            // Use env API key as fallback if Firebase key is empty
            if (!cachedSettings.apiKey && process.env.GEMINI_API_KEY) {
                cachedSettings.apiKey = process.env.GEMINI_API_KEY;
            }
            
            return cachedSettings;
        } catch (error) {
            console.warn('Failed to load AI settings from Firebase, using defaults:', error);
        }
    }
    
    // Fallback to env-based defaults
    return DEFAULT_SETTINGS;
}

/**
 * Clear the settings cache (call after updating settings)
 */
export function clearSettingsCache(): void {
    cachedSettings = null;
    settingsLoadedAt = 0;
}

// ============================================
// Legacy Static Client (for backward compatibility)
// ============================================

// Initialize Gemini client with env variable (legacy)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const PRO_MODEL = 'gemini-2.5-pro' as const;

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

// Get the Flash model for real-time feedback (legacy)
export const geminiFlash = genAI.getGenerativeModel({
    model: DEFAULT_PRIMARY_MODEL,
    generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 1024,
    },
});

// Get the Pro model for deeper analysis (legacy)
export const geminiPro = genAI.getGenerativeModel({
    model: PRO_MODEL,
    generationConfig: {
        temperature: 0.6,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2048,
    },
});

export default genAI;

// ============================================
// Dynamic Model Functions
// ============================================

/**
 * Get a Gemini model using dynamic settings from Firebase
 */
export async function getDynamicModel(
    useProModel: boolean = false
): Promise<GenerativeModel> {
    const settings = await getSettings();
    
    const client = new GoogleGenerativeAI(settings.apiKey);
    const selectedModel = normalizeGeminiModelId(settings.selectedModel, DEFAULT_PRIMARY_MODEL);
    const modelId = useProModel ? PRO_MODEL : selectedModel;
    const reasoningConfig = getReasoningConfig(settings.reasoningMode, modelId);
    const thinkingConfig = getThinkingConfig(settings.reasoningMode, modelId);
    
    return client.getGenerativeModel({
        model: modelId,
        generationConfig: {
            temperature: clamp(settings.temperature + reasoningConfig.temperatureDelta, 0, 2),
            topP: settings.topP,
            topK: settings.topK,
            maxOutputTokens: Math.round(settings.maxOutputTokens * reasoningConfig.maxOutputTokensMultiplier),
        },
        ...thinkingConfig,
    } as any);
}

/**
 * Generate text using dynamic settings
 */
export async function generateWithDynamicSettings(
    prompt: string,
    options?: {
        useProModel?: boolean;
        temperature?: number;
        responseMimeType?: string;
        maxOutputTokens?: number;
        requestType?: string;
        requestContext?: AIRequestContext;
        userId?: string;
    }
): Promise<string> {
    const settings = await getSettings();
    
    const client = new GoogleGenerativeAI(settings.apiKey);
    const selectedModel = normalizeGeminiModelId(settings.selectedModel, DEFAULT_PRIMARY_MODEL);
    const modelId = options?.useProModel ? PRO_MODEL : selectedModel;
    const fallbackModel = normalizeGeminiModelId(settings.fallbackModel, DEFAULT_FALLBACK_MODEL);
    const reasoningConfig = getReasoningConfig(settings.reasoningMode, modelId);
    const thinkingConfig = getThinkingConfig(settings.reasoningMode, modelId);
    const maxOutputTokens = options?.maxOutputTokens ?? Math.round(settings.maxOutputTokens * reasoningConfig.maxOutputTokensMultiplier);
    const startedAt = Date.now();
    const inputTokensEstimate = Math.ceil(prompt.length / 4);
    
    const model = client.getGenerativeModel({
        model: modelId,
        generationConfig: {
            temperature: clamp((options?.temperature ?? settings.temperature) + reasoningConfig.temperatureDelta, 0, 2),
            topP: settings.topP,
            topK: settings.topK,
            maxOutputTokens,
            ...(options?.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
        },
        ...thinkingConfig,
    } as any);
    
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        await recordAIUsage({
            requestType: options?.requestType,
            requestContext: options?.requestContext,
            userId: options?.userId,
            modelId,
            fallbackUsed: false,
            status: 'success',
            durationMs: Date.now() - startedAt,
            inputTokensEstimate,
            outputTokensEstimate: Math.ceil(text.length / 4),
        });
        return text;
    } catch (error) {
        console.error('Gemini API error with primary model, trying fallback:', error);
        
        // Try fallback model
        if (fallbackModel && fallbackModel !== modelId) {
            const fallbackReasoning = getReasoningConfig(settings.reasoningMode, fallbackModel);
            const fallbackModelInstance = client.getGenerativeModel({
                model: fallbackModel,
                generationConfig: {
                    temperature: clamp((options?.temperature ?? settings.temperature) + fallbackReasoning.temperatureDelta, 0, 2),
                    topP: settings.topP,
                    topK: settings.topK,
                    maxOutputTokens: options?.maxOutputTokens ?? Math.round(settings.maxOutputTokens * fallbackReasoning.maxOutputTokensMultiplier),
                },
            });

            try {
                const fallbackResult = await fallbackModelInstance.generateContent(prompt);
                const fallbackResponse = await fallbackResult.response;
                const fallbackText = fallbackResponse.text();
                await recordAIUsage({
                    requestType: options?.requestType,
                    requestContext: options?.requestContext,
                    userId: options?.userId,
                    modelId: fallbackModel,
                    fallbackUsed: true,
                    status: 'success',
                    durationMs: Date.now() - startedAt,
                    inputTokensEstimate,
                    outputTokensEstimate: Math.ceil(fallbackText.length / 4),
                });
                return fallbackText;
            } catch (fallbackError) {
                await recordAIUsage({
                    requestType: options?.requestType,
                    requestContext: options?.requestContext,
                    userId: options?.userId,
                    modelId: fallbackModel,
                    fallbackUsed: true,
                    status: 'error',
                    durationMs: Date.now() - startedAt,
                    inputTokensEstimate,
                    outputTokensEstimate: Math.ceil(maxOutputTokens / 2),
                    errorMessage: fallbackError instanceof Error ? fallbackError.message : String(fallbackError),
                });
                throw fallbackError;
            }
        }

        await recordAIUsage({
            requestType: options?.requestType,
            requestContext: options?.requestContext,
            userId: options?.userId,
            modelId,
            fallbackUsed: false,
            status: 'error',
            durationMs: Date.now() - startedAt,
            inputTokensEstimate,
            outputTokensEstimate: Math.ceil(maxOutputTokens / 2),
            errorMessage: error instanceof Error ? error.message : String(error),
        });
        
        throw error;
    }
}

// ============================================
// Legacy Helper Function
// ============================================

/**
 * Helper function for text generation (legacy - uses env variable)
 */
export async function generateWithGemini(
    prompt: string, 
    options?: { 
        temperature?: number; 
        responseMimeType?: string;
        maxOutputTokens?: number;
    }
): Promise<string> {
    try {
        const model = genAI.getGenerativeModel({
            model: DEFAULT_PRIMARY_MODEL,
            generationConfig: {
                temperature: options?.temperature ?? 0.7,
                topP: 0.8,
                topK: 40,
                maxOutputTokens: options?.maxOutputTokens ?? 1024,
                ...(options?.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
            },
        });
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Gemini API error:', error);
        throw error;
    }
}
