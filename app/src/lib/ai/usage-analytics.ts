import type { AIRequestContext, GeminiModelId } from '@/types';

interface AIUsageEvent {
    requestType?: string;
    requestContext?: AIRequestContext;
    userId?: string;
    modelId: GeminiModelId;
    fallbackUsed: boolean;
    status: 'success' | 'error';
    durationMs: number;
    inputTokensEstimate: number;
    outputTokensEstimate: number;
    errorMessage?: string;
}

function estimateCostUsd(modelId: GeminiModelId, inputTokens: number, outputTokens: number): number {
    const rates: Record<string, { input: number; output: number }> = {
        'gemini-2.5-flash': { input: 0.3, output: 2.5 },
        'gemini-2.5-flash-lite': { input: 0.1, output: 0.4 },
        'gemini-2.5-pro': { input: 1.25, output: 10 },
        'gemini-3-flash-preview': { input: 0.3, output: 2.5 },
        'gemini-3.1-pro-preview': { input: 1.25, output: 10 },
        'gemini-3.1-flash-lite-preview': { input: 0.1, output: 0.4 },
    };

    const rate = rates[modelId] || rates['gemini-2.5-flash'];
    const inputCost = (inputTokens / 1_000_000) * rate.input;
    const outputCost = (outputTokens / 1_000_000) * rate.output;
    return Number((inputCost + outputCost).toFixed(8));
}

function monthKey(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

export async function recordAIUsage(event: AIUsageEvent): Promise<void> {
    if (typeof window !== 'undefined') return;

    try {
        const [{ adminDb }, firestoreAdmin] = await Promise.all([
            import('@/lib/firebase/admin-server'),
            import('firebase-admin/firestore'),
        ]);

        const db = adminDb();
        const now = new Date();
        const month = monthKey(now);
        const courseId = String(event.requestContext?.courseId || 'unknown').trim() || 'unknown';
        const costUsd = estimateCostUsd(event.modelId, event.inputTokensEstimate, event.outputTokensEstimate);

        const usageLog = {
            requestType: event.requestType || 'unknown',
            courseId,
            targetLanguage: event.requestContext?.targetLanguage || null,
            nativeLanguage: event.requestContext?.nativeLanguage || null,
            screenType: event.requestContext?.screenType || null,
            outputPolicy: event.requestContext?.outputPolicy || null,
            userId: event.userId || null,
            modelId: event.modelId,
            fallbackUsed: event.fallbackUsed,
            status: event.status,
            durationMs: event.durationMs,
            inputTokensEstimate: event.inputTokensEstimate,
            outputTokensEstimate: event.outputTokensEstimate,
            estimatedCostUsd: costUsd,
            errorMessage: event.errorMessage || null,
            createdAt: firestoreAdmin.Timestamp.fromDate(now),
        };

        await db.collection('ai_request_logs').add(usageLog);

        const metricsDocId = `${courseId}_${month}`;
        await db.collection('ai_metrics_monthly').doc(metricsDocId).set(
            {
                courseId,
                month,
                totalRequests: firestoreAdmin.FieldValue.increment(1),
                successfulRequests: firestoreAdmin.FieldValue.increment(event.status === 'success' ? 1 : 0),
                failedRequests: firestoreAdmin.FieldValue.increment(event.status === 'error' ? 1 : 0),
                inputTokensEstimate: firestoreAdmin.FieldValue.increment(event.inputTokensEstimate),
                outputTokensEstimate: firestoreAdmin.FieldValue.increment(event.outputTokensEstimate),
                estimatedCostUsd: firestoreAdmin.FieldValue.increment(costUsd),
                lastModelId: event.modelId,
                updatedAt: firestoreAdmin.Timestamp.fromDate(now),
            },
            { merge: true }
        );
    } catch (error) {
        console.warn('[recordAIUsage] Failed to persist analytics:', error);
    }
}
