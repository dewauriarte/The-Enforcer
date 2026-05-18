import { NextRequest, NextResponse } from 'next/server';
import { requireCommander } from '@/lib/api/require-commander';
import { adminDb } from '@/lib/firebase/admin-server';

function toPlainObject(input: unknown): unknown {
    if (!input || typeof input !== 'object') return input;

    if (Array.isArray(input)) {
        return input.map(toPlainObject);
    }

    const maybeTimestamp = input as { toDate?: () => Date };
    if (typeof maybeTimestamp.toDate === 'function') {
        return maybeTimestamp.toDate().toISOString();
    }

    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
        result[key] = toPlainObject(value);
    }
    return result;
}

export async function GET(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const searchParams = request.nextUrl.searchParams;
        const courseId = String(searchParams.get('courseId') || '').trim();
        const metricsLimit = Math.min(Math.max(Number(searchParams.get('metricsLimit') || 24), 1), 100);
        const logsLimit = Math.min(Math.max(Number(searchParams.get('logsLimit') || 15), 1), 200);

        const [metricsSnap, logsSnap] = await Promise.all([
            adminDb().collection('ai_metrics_monthly').orderBy('month', 'desc').limit(100).get(),
            adminDb().collection('ai_request_logs').orderBy('createdAt', 'desc').limit(300).get(),
        ]);

        const metrics = metricsSnap.docs
            .map((docSnap): Record<string, unknown> & { id: string } => ({
                id: docSnap.id,
                ...(toPlainObject(docSnap.data()) as Record<string, unknown>),
            }))
            .filter((metric) => !courseId || String(metric.courseId || '') === courseId)
            .slice(0, metricsLimit);

        const logs = logsSnap.docs
            .map((docSnap): Record<string, unknown> & { id: string } => ({
                id: docSnap.id,
                ...(toPlainObject(docSnap.data()) as Record<string, unknown>),
            }))
            .filter((log) => !courseId || String(log.courseId || '') === courseId)
            .slice(0, logsLimit);

        return NextResponse.json({ metrics, logs });
    } catch (error) {
        console.error('[ai-analytics] Failed to load analytics:', error);
        return NextResponse.json(
            {
                error: 'Failed to load AI analytics',
                details: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}
