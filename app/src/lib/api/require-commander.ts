import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';

function tryDecodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const payload = parts[1] || '';
        const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
        const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
        const json = Buffer.from(padded, 'base64').toString('utf8');
        return JSON.parse(json);
    } catch {
        return null;
    }
}

export async function requireCommander(request: NextRequest): Promise<NextResponse | null> {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
    if (!token) {
        return NextResponse.json({ error: 'Unauthorized', reason: 'missing_token' }, { status: 401 });
    }

    try {
        const decoded = await adminAuth().verifyIdToken(token);
        const userSnap = await adminDb().collection('users').doc(decoded.uid).get();
        const role = userSnap.exists ? (userSnap.data() as any)?.role : undefined;
        if (role !== 'COMMANDER') {
            return NextResponse.json({ error: 'Forbidden', reason: 'insufficient_role' }, { status: 403 });
        }
        return null;
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[requireCommander] Auth error:', (err as any)?.code || message);
        const isProd = process.env.NODE_ENV === 'production';
        const tokenPayload = tryDecodeJwtPayload(token);
        const debug = isProd
            ? {}
            : {
                  debug: {
                      message,
                      code: (err as any)?.code,
                      tokenAud: tokenPayload ? (tokenPayload as any).aud : undefined,
                      tokenIss: tokenPayload ? (tokenPayload as any).iss : undefined,
                      tokenExp: tokenPayload ? (tokenPayload as any).exp : undefined,
                      adminProjectId: (adminAuth() as any)?.app?.options?.projectId,
                  },
              };
        const looksLikeMissingCreds =
            /default credentials/i.test(message) ||
            /Could not load the default credentials/i.test(message) ||
            /GOOGLE_APPLICATION_CREDENTIALS/i.test(message);

        if (looksLikeMissingCreds) {
            return NextResponse.json(
                { error: 'Server misconfigured', reason: 'firebase_admin_credentials_missing', ...debug },
                { status: 500 }
            );
        }

        return NextResponse.json({ error: 'Unauthorized', reason: 'invalid_token', ...debug }, { status: 401 });
    }
}
