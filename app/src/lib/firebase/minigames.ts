import { db } from './config';
import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';

export type MinigameId = 'speed_pairs' | 'fill_gap' | 'roleplay';

export async function getMinigameItems<T extends object>(
    game: MinigameId,
    courseId: string,
    limitCount: number
): Promise<T[]> {
    const primaryQ = query(
        collection(db, 'minigame_items'),
        where('game', '==', game),
        where('courseId', '==', courseId),
        where('status', '==', 'published'),
        limit(limitCount)
    );

    const primarySnap = await getDocs(primaryQ);
    if (!primarySnap.empty) {
        return primarySnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as T[];
    }

    const fallbackQ = query(
        collection(db, 'minigame_items'),
        where('game', '==', game),
        where('courseId', '==', 'global'),
        where('status', '==', 'published'),
        limit(limitCount)
    );

    const fallbackSnap = await getDocs(fallbackQ);
    return fallbackSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as T[];
}

export async function recordMinigameAttempt(
    userId: string,
    data: {
        courseId: string;
        game: MinigameId;
        score: number;
        elapsedSeconds: number;
        totalRounds: number;
        correctRounds: number;
        wrongItems?: unknown[];
    }
): Promise<string> {
    const docRef = await addDoc(collection(db, 'minigame_attempts'), {
        userId,
        ...data,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
}
