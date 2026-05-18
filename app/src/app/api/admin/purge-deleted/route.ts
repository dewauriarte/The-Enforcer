import { NextRequest, NextResponse } from 'next/server';
import { requireCommander } from '@/lib/api/require-commander';
import { adminDb, getAdminApp } from '@/lib/firebase/admin-server';
import { getStorage } from 'firebase-admin/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function extractFirebaseStorageObjectPath(url: string): string | null {
    try {
        const match = url.match(/\/o\/([^?]+)/);
        if (!match?.[1]) return null;
        return decodeURIComponent(match[1]);
    } catch {
        return null;
    }
}

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const url = new URL(request.url);
        const limitParam = url.searchParams.get('limit');
        const limit = Math.max(1, Math.min(500, Number(limitParam || 200)));

        const db = adminDb();
        const now = new Date();

        const collections: Array<{
            name: string;
            deleteMediaBlob?: boolean;
        }> = [
            { name: 'volumes' },
            { name: 'chapters' },
            { name: 'lessons' },
            { name: 'drills' },
            { name: 'quizzes' },
            { name: 'resources' },
            { name: 'media', deleteMediaBlob: true },
        ];

        const bucket = getStorage(getAdminApp()).bucket();

        const results: Record<string, { purged: number; attempted: number; errors: number }> = {};

        for (const col of collections) {
            let purged = 0;
            let attempted = 0;
            let errors = 0;

            const snap = await db
                .collection(col.name)
                .where('isDeleted', '==', true)
                .where('purgeAt', '<=', now)
                .limit(limit)
                .get();

            for (const docSnap of snap.docs) {
                attempted++;
                try {
                    if (col.deleteMediaBlob) {
                        const data = docSnap.data() as any;
                        const mediaUrl: string | undefined = data?.url;
                        if (mediaUrl && typeof mediaUrl === 'string' && mediaUrl.includes('firebasestorage.googleapis.com')) {
                            const objectPath = extractFirebaseStorageObjectPath(mediaUrl);
                            if (objectPath) {
                                await bucket.file(objectPath).delete({ ignoreNotFound: true } as any);
                            }
                        }
                    }
                    await docSnap.ref.delete();
                    purged++;
                } catch {
                    errors++;
                }
            }

            results[col.name] = { purged, attempted, errors };
        }

        return NextResponse.json({
            success: true,
            now,
            limit,
            results,
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: 'Failed to purge deleted content', details: String(error) },
            { status: 500 }
        );
    }
}

