import {
    DEFAULT_PRIMARY_MODEL,
    getReasoningConfig,
    getThinkingConfig,
    normalizeGeminiModelId,
    normalizeReasoningMode,
} from '@/lib/ai/models';

interface RuntimeAISettings {
    selectedModel?: unknown;
    reasoningMode?: unknown;
}

interface BaseGenerationConfig {
    temperature: number;
    topP: number;
    topK: number;
    maxOutputTokens: number;
    [key: string]: unknown;
}

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

export function resolveRuntimeModelConfig(
    settings: RuntimeAISettings,
    baseGenerationConfig: BaseGenerationConfig,
): {
    modelId: string;
    generationConfig: BaseGenerationConfig;
    modelConfig?: Record<string, unknown>;
} {
    const modelId = normalizeGeminiModelId(settings.selectedModel, DEFAULT_PRIMARY_MODEL);
    const reasoningMode = normalizeReasoningMode(settings.reasoningMode);
    const reasoning = getReasoningConfig(reasoningMode, modelId);
    const thinkingConfig = getThinkingConfig(reasoningMode, modelId);

    return {
        modelId,
        generationConfig: {
            ...baseGenerationConfig,
            temperature: clamp(baseGenerationConfig.temperature + reasoning.temperatureDelta, 0, 2),
            maxOutputTokens: Math.round(baseGenerationConfig.maxOutputTokens * reasoning.maxOutputTokensMultiplier),
        },
        modelConfig: thinkingConfig,
    };
}
