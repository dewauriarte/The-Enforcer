import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin-server';

export type RequireAuthResult =
    | { ok: true; uid: string }
    | { ok: false; response: NextResponse };

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function requireAuth(request: NextRequest): Promise<RequireAuthResult> {
    const token = getBearerToken(request);
    if (!token) {
        return {
            ok: false,
            response: NextResponse.json({ error: 'Unauthorized', reason: 'missing_token' }, { status: 401 }),
        };
    }

    try {
        const decoded = await adminAuth().verifyIdToken(token);
        return { ok: true, uid: decoded.uid };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            ok: false,
            response: NextResponse.json(
                { error: 'Unauthorized', reason: 'invalid_token', details: message },
                { status: 401 }
            ),
        };
    }
}
