import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { PerformEvaluation, PerformTaskType } from '@/types';

export async function recordPerformAttempt(
    userId: string,
    data: {
        taskId: string;
        taskType: PerformTaskType;
        prompt: string;
        userResponse: string;
        transcription?: string;
        wordCount: number;
        timeSpent: number;
        evaluation: PerformEvaluation;
    }
): Promise<string> {
    const ref = await addDoc(collection(db, 'perform_attempts'), {
        userId,
        ...data,
        completedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
    });
    return ref.id;
}

