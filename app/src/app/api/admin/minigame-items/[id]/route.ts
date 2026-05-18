import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { requireCommander } from '@/lib/api/require-commander';
import { FieldValue } from 'firebase-admin/firestore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await requireCommander(request);
    if (denied) return denied;

    const token = getBearerToken(request);
    const decoded = await adminAuth().verifyIdToken(token);
    const { id } = await params;

    const body = await request.json().catch(() => ({}));
    const updates = (body?.item ?? body) as Record<string, any>;

    await adminDb()
        .collection('minigame_items')
        .doc(id)
        .set(
            {
                ...updates,
                updatedAt: FieldValue.serverTimestamp(),
                updatedBy: decoded.uid,
            },
            { merge: true }
        );

    return NextResponse.json({ ok: true });
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await requireCommander(request);
    if (denied) return denied;

    const { id } = await params;
    await adminDb().collection('minigame_items').doc(id).delete();
    return NextResponse.json({ ok: true });
}

