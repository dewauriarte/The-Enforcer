import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin-server';
import { requireCommander } from '@/lib/api/require-commander';
import { FieldValue } from 'firebase-admin/firestore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function toJsonSafe(value: any): any {
    if (value == null) return value;
    if (Array.isArray(value)) return value.map(toJsonSafe);
    if (typeof value === 'object') {
        if (typeof value.toDate === 'function') {
            const d = value.toDate();
            return d instanceof Date ? d.toISOString() : d;
        }
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(value)) out[k] = toJsonSafe(v);
        return out;
    }
    return value;
}

function getBearerToken(request: NextRequest): string {
    const header = request.headers.get('authorization') || request.headers.get('Authorization') || '';
    return header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
}

export async function GET(request: NextRequest) {
    const denied = await requireCommander(request);
    if (denied) return denied;

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId') || '';
    const game = searchParams.get('game') || '';
    const status = searchParams.get('status') || '';
    const includeDeleted = searchParams.get('includeDeleted') === 'true';

    if (!courseId) {
        return NextResponse.json({ error: 'Missing courseId' }, { status: 400 });
    }

    const snap = await adminDb()
        .collection('minigame_items')
        .where('courseId', '==', courseId)
        .get();

    let items = snap.docs.map((d) => ({ id: d.id, ...toJsonSafe(d.data()) })) as any[];

    if (game && game !== 'all') items = items.filter((i) => i.game === game);
    if (status && status !== 'all') items = items.filter((i) => i.status === status);
    if (!includeDeleted) items = items.filter((i) => i.isDeleted !== true);

    items.sort((a, b) => {
        const aOrder = a.order ?? Number.MAX_SAFE_INTEGER;
        const bOrder = b.order ?? Number.MAX_SAFE_INTEGER;
        if (aOrder !== bOrder) return aOrder - bOrder;
        const aTime = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const bTime = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return bTime - aTime;
    });

    return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
    const denied = await requireCommander(request);
    if (denied) return denied;

    const token = getBearerToken(request);
    const decoded = await adminAuth().verifyIdToken(token);

    const body = await request.json().catch(() => ({}));
    const item = (body?.item ?? body) as Record<string, any>;
    const courseId = String(item?.courseId || '');
    const game = String(item?.game || '');

    if (!courseId || !game) {
        return NextResponse.json({ error: 'Missing courseId or game' }, { status: 400 });
    }

    const ref = await adminDb()
        .collection('minigame_items')
        .add({
            ...item,
            isDeleted: false,
            deletedAt: null,
            deletedBy: null,
            purgeAt: null,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
            createdBy: decoded.uid,
        });

    return NextResponse.json({ id: ref.id });
}

