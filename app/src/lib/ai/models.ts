import type { GeminiModelId, GeminiModelInfo, ReasoningMode } from '@/types';

export const GEMINI_MODELS: GeminiModelInfo[] = [
    {
        id: 'gemini-3.1-pro-preview',
        name: 'Gemini 3.1 Pro (Preview)',
        shortName: '3.1 Pro',
        description: 'Most intelligent model for multimodal understanding, complex reasoning, and coding.',
        contextWindow: '1M+ tokens',
        inputPrice: '$2.00 (<=200K) / $4.00 (>200K)',
        outputPrice: '$12.00 (<=200K) / $18.00 (>200K)',
        capabilities: ['Multimodal', 'Agents', 'Coding', 'Reasoning', 'Long Context'],
        tier: 'paid',
        reasoningSupport: 'full',
        efficiency: {
            speed: 2,
            cost: 1,
            quality: 5,
        },
        recommendedUse: 'Deep analysis, high-stakes evaluation, and complex generation tasks.',
    },
    {
        id: 'gemini-3-flash-preview',
        name: 'Gemini 3 Flash (Preview)',
        shortName: '3 Flash',
        description: 'Balanced model for speed, scale, and quality in production workloads.',
        contextWindow: '1M+ tokens',
        inputPrice: '$0.50 (text/image) / $1.00 (audio)',
        outputPrice: '$3.00',
        capabilities: ['Fast', 'Multimodal', 'Grounding', 'Scalable'],
        tier: 'free',
        reasoningSupport: 'adaptive',
        efficiency: {
            speed: 4,
            cost: 4,
            quality: 4,
        },
        recommendedUse: 'Default production model with strong quality-latency balance.',
        recommended: true,
    },
    {
        id: 'gemini-3.1-flash-lite-preview',
        name: 'Gemini 3.1 Flash-Lite (Preview)',
        shortName: '3.1 Lite',
        description: 'Ultra-light model for high-throughput and low-cost inference.',
        contextWindow: '1M+ tokens',
        inputPrice: '$0.10 (text/image) / $0.30 (audio)',
        outputPrice: '$0.40',
        capabilities: ['Ultra Fast', 'Cost-Efficient', 'High Throughput'],
        tier: 'free',
        reasoningSupport: 'limited',
        efficiency: {
            speed: 5,
            cost: 5,
            quality: 3,
        },
        recommendedUse: 'Bulk generation, lightweight checks, and cost-sensitive flows.',
    },
    {
        id: 'gemini-2.5-pro',
        name: 'Gemini 2.5 Pro',
        shortName: '2.5 Pro',
        description: 'High-reasoning model for complex coding, math, and structured thinking.',
        contextWindow: '1M tokens',
        inputPrice: '$1.25 (<=200K) / $2.50 (>200K)',
        outputPrice: '$10.00 (<=200K) / $15.00 (>200K)',
        capabilities: ['Reasoning', 'Coding', 'Math', 'Long Context'],
        tier: 'free',
        reasoningSupport: 'full',
        efficiency: {
            speed: 2,
            cost: 2,
            quality: 5,
        },
        recommendedUse: 'Deep reasoning where quality is more important than latency.',
    },
    {
        id: 'gemini-2.5-flash',
        name: 'Gemini 2.5 Flash',
        shortName: '2.5 Flash',
        description: 'Strong price-performance model for general assistant and tutoring tasks.',
        contextWindow: '1M tokens',
        inputPrice: '$0.30 (text/image) / $1.00 (audio)',
        outputPrice: '$2.50',
        capabilities: ['Fast', 'Agents', 'Thinking', 'High Volume'],
        tier: 'free',
        reasoningSupport: 'adaptive',
        efficiency: {
            speed: 4,
            cost: 4,
            quality: 4,
        },
        recommendedUse: 'Reliable default for most learning interactions.',
        recommended: true,
    },
    {
        id: 'gemini-2.5-flash-lite',
        name: 'Gemini 2.5 Flash-Lite',
        shortName: '2.5 Lite',
        description: 'Fastest 2.5 model for inexpensive, high-frequency workloads.',
        contextWindow: '1M tokens',
        inputPrice: '$0.10 (text/image) / $0.30 (audio)',
        outputPrice: '$0.40',
        capabilities: ['Ultra Fast', 'Cost-Efficient', 'High Throughput'],
        tier: 'free',
        reasoningSupport: 'limited',
        efficiency: {
            speed: 5,
            cost: 5,
            quality: 3,
        },
        recommendedUse: 'Fallback, fast retries, and inexpensive repetitive operations.',
    },
];

export const DEFAULT_PRIMARY_MODEL: GeminiModelId = 'gemini-2.5-flash';
export const DEFAULT_FALLBACK_MODEL: GeminiModelId = 'gemini-2.5-flash-lite';
export const DEFAULT_REASONING_MODE: ReasoningMode = 'medium';

const MODEL_SET = new Set<GeminiModelId>(GEMINI_MODELS.map((model) => model.id));

export function isGeminiModelId(value: string): value is GeminiModelId {
    return MODEL_SET.has(value as GeminiModelId);
}

export function getGeminiModelInfo(modelId: GeminiModelId): GeminiModelInfo {
    return GEMINI_MODELS.find((model) => model.id === modelId) || GEMINI_MODELS.find((model) => model.id === DEFAULT_PRIMARY_MODEL)!;
}

export function getFreeTierModels(): GeminiModelInfo[] {
    return GEMINI_MODELS.filter((model) => model.tier === 'free');
}

export function normalizeGeminiModelId(value: unknown, fallback: GeminiModelId = DEFAULT_PRIMARY_MODEL): GeminiModelId {
    const candidate = String(value || '').trim();
    return isGeminiModelId(candidate) ? candidate : fallback;
}

export function normalizeReasoningMode(value: unknown): ReasoningMode {
    const candidate = String(value || '').trim().toLowerCase();
    const validModes: ReasoningMode[] = ['off', 'low', 'medium', 'high'];
    if (validModes.includes(candidate as ReasoningMode)) return candidate as ReasoningMode;
    // Migrate legacy values
    if (candidate === 'balanced') return 'medium';
    if (candidate === 'deep') return 'high';
    return DEFAULT_REASONING_MODE;
}

export function getReasoningConfig(mode: ReasoningMode, modelId: GeminiModelId): { temperatureDelta: number; maxOutputTokensMultiplier: number } {
    const model = getGeminiModelInfo(modelId);

    if (model.reasoningSupport === 'none' || mode === 'off') {
        return { temperatureDelta: -0.15, maxOutputTokensMultiplier: 1 };
    }

    if (mode === 'high') {
        return {
            temperatureDelta: -0.05,
            maxOutputTokensMultiplier: model.reasoningSupport === 'full' ? 1.35 : 1.2,
        };
    }

    if (mode === 'low') {
        return {
            temperatureDelta: -0.1,
            maxOutputTokensMultiplier: model.reasoningSupport === 'limited' ? 1.0 : 1.05,
        };
    }

    // medium (default)
    return {
        temperatureDelta: -0.1,
        maxOutputTokensMultiplier: model.reasoningSupport === 'limited' ? 1.05 : 1.15,
    };
}

/**
 * Returns thinkingConfig for the Gemini API based on model generation.
 * - Gemini 3.x models use `thinkingLevel`: MINIMAL, LOW, MEDIUM, HIGH
 * - Gemini 2.5 models use `thinkingBudget`: 0, 2048, 8192, 24576
 */
export function getThinkingConfig(mode: ReasoningMode, modelId: GeminiModelId): Record<string, unknown> | undefined {
    const model = getGeminiModelInfo(modelId);
    if (model.reasoningSupport === 'none') return undefined;

    const isGen3 = modelId.startsWith('gemini-3');

    if (isGen3) {
        // Gemini 3+ uses thinkingLevel
        const levelMap: Record<ReasoningMode, string> = {
            off: 'MINIMAL',
            low: 'LOW',
            medium: 'MEDIUM',
            high: 'HIGH',
        };
        return { thinkingConfig: { thinkingLevel: levelMap[mode] } };
    }

    // Gemini 2.5 uses thinkingBudget
    const budgetMap: Record<ReasoningMode, number> = {
        off: 0,
        low: 2048,
        medium: 8192,
        high: 24576,
    };
    return { thinkingConfig: { thinkingBudget: budgetMap[mode] } };
}
