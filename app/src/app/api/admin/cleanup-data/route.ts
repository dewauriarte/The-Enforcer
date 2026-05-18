import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { collection, getDocs, updateDoc, doc, deleteField } from 'firebase/firestore';
import { requireCommander } from '@/lib/api/require-commander';

// This endpoint cleans up documents that have volumeId, chapterId, or lessonId
// set to empty strings or the literal string "undefined"

export async function POST(request: NextRequest) {
    try {
        const denied = await requireCommander(request);
        if (denied) return denied;

        const fieldsToCheck = ['volumeId', 'chapterId', 'lessonId'];
        const collectionsToClean = ['drills', 'quizzes', 'media', 'resources'];
        const results: Record<string, number> = {};

        for (const collectionName of collectionsToClean) {
            let cleanedCount = 0;
            const collectionRef = collection(db, collectionName);
            const snapshot = await getDocs(collectionRef);

            for (const docSnapshot of snapshot.docs) {
                const data = docSnapshot.data();
                const fieldsToRemove: string[] = [];

                for (const field of fieldsToCheck) {
                    const value = data[field];
                    // Check if value is empty string, "undefined", "null", or "none"
                    if (value === '' || value === 'undefined' || value === 'null' || value === 'none') {
                        fieldsToRemove.push(field);
                    }
                }

                if (fieldsToRemove.length > 0) {
                    const docRef = doc(db, collectionName, docSnapshot.id);
                    const updates: Record<string, ReturnType<typeof deleteField>> = {};
                    for (const field of fieldsToRemove) {
                        updates[field] = deleteField();
                    }
                    await updateDoc(docRef, updates);
                    cleanedCount++;
                }
            }

            results[collectionName] = cleanedCount;
        }

        return NextResponse.json({
            success: true,
            message: 'Data cleanup completed',
            cleaned: results,
        });
    } catch (error) {
        console.error('Error cleaning data:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to clean data' },
            { status: 500 }
        );
    }
}
