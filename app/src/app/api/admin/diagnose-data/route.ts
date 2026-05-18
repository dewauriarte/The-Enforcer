import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, getDocs } from 'firebase/firestore';
import { requireCommander } from '@/lib/api/require-commander';

// Diagnostic endpoint to see what values volumeId/chapterId/lessonId have

export async function GET(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const collectionsToCheck = ['drills', 'quizzes'];
        const results: Record<string, Array<{ id: string; title: string; volumeId: unknown; chapterId: unknown; lessonId: unknown }>> = {};

        for (const collectionName of collectionsToCheck) {
            results[collectionName] = [];
            const collectionRef = collection(db, collectionName);
            const snapshot = await getDocs(collectionRef);

            for (const docSnapshot of snapshot.docs) {
                const data = docSnapshot.data();
                results[collectionName].push({
                    id: docSnapshot.id,
                    title: data.title || 'No title',
                    volumeId: data.volumeId,
                    chapterId: data.chapterId,
                    lessonId: data.lessonId,
                });
            }
        }

        return NextResponse.json({
            success: true,
            data: results,
        });
    } catch (error) {
        console.error('Error diagnosing data:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to diagnose data' },
            { status: 500 }
        );
    }
}
