import { db } from './config';
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    getDocs,
    getDoc,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
    serverTimestamp,
} from 'firebase/firestore';
import { Session, SessionMetrics, SessionMode, Attempt, AIFeedback } from '@/types';

// ============================================
// SESSIONS
// ============================================

export async function startSession(
    userId: string,
    mode: SessionMode,
    volumeId?: string,
    chapterId?: string
): Promise<string> {
    const sessionData = {
        userId,
        mode,
        volumeId: volumeId || null,
        chapterId: chapterId || null,
        startedAt: serverTimestamp(),
        endedAt: null,
        metrics: {
            wpm: 0,
            latency: 0,
            errorRate: 0,
            totalWords: 0,
            errorsCount: 0,
        },
    };

    const docRef = await addDoc(collection(db, 'sessions'), sessionData);
    return docRef.id;
}

export async function endSession(
    sessionId: string,
    metrics?: SessionMetrics
): Promise<void> {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, {
        endedAt: serverTimestamp(),
        ...(metrics ? { metrics } : {}),
    });
}

export async function updateSessionMetrics(
    sessionId: string,
    metrics: Partial<SessionMetrics>
): Promise<void> {
    const sessionRef = doc(db, 'sessions', sessionId);
    const updateData: Record<string, unknown> = {};
    
    Object.entries(metrics).forEach(([key, value]) => {
        updateData[`metrics.${key}`] = value;
    });

    await updateDoc(sessionRef, updateData);
}

export async function getSession(sessionId: string): Promise<Session | null> {
    const sessionRef = doc(db, 'sessions', sessionId);
    const snapshot = await getDoc(sessionRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        startedAt: data.startedAt?.toDate() || new Date(),
        endedAt: data.endedAt?.toDate() || null,
    } as Session;
}

export async function getUserSessions(
    userId: string,
    mode?: SessionMode,
    limitCount: number = 20
): Promise<Session[]> {
    let q = query(
        collection(db, 'sessions'),
        where('userId', '==', userId),
        orderBy('startedAt', 'desc'),
        limit(limitCount)
    );

    if (mode) {
        q = query(
            collection(db, 'sessions'),
            where('userId', '==', userId),
            where('mode', '==', mode),
            orderBy('startedAt', 'desc'),
            limit(limitCount)
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            startedAt: data.startedAt?.toDate() || new Date(),
            endedAt: data.endedAt?.toDate() || null,
        } as Session;
    });
}

export async function getTodaySessionStats(userId: string): Promise<{
    totalMinutes: number;
    acquireMinutes: number;
    forgeMinutes: number;
    performMinutes: number;
    sessionsCount: number;
}> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
        collection(db, 'sessions'),
        where('userId', '==', userId),
        where('startedAt', '>=', Timestamp.fromDate(today)),
        orderBy('startedAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const stats = {
        totalMinutes: 0,
        acquireMinutes: 0,
        forgeMinutes: 0,
        performMinutes: 0,
        sessionsCount: snapshot.size,
    };

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        const start = data.startedAt?.toDate();
        const end = data.endedAt?.toDate() || new Date();
        
        if (start) {
            const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
            stats.totalMinutes += minutes;

            switch (data.mode) {
                case 'ACQUIRE':
                    stats.acquireMinutes += minutes;
                    break;
                case 'FORGE':
                    stats.forgeMinutes += minutes;
                    break;
                case 'PERFORM':
                    stats.performMinutes += minutes;
                    break;
            }
        }
    });

    return stats;
}

export async function getWeeklyStats(userId: string): Promise<{
    dates: string[];
    acquire: number[];
    forge: number[];
    perform: number[];
}> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    weekAgo.setHours(0, 0, 0, 0);

    const q = query(
        collection(db, 'sessions'),
        where('userId', '==', userId),
        where('startedAt', '>=', Timestamp.fromDate(weekAgo)),
        orderBy('startedAt', 'asc')
    );

    const snapshot = await getDocs(q);
    
    // Initialize 7 days
    const result: { dates: string[]; acquire: number[]; forge: number[]; perform: number[] } = {
        dates: [],
        acquire: [],
        forge: [],
        perform: [],
    };

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        result.dates.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        result.acquire.push(0);
        result.forge.push(0);
        result.perform.push(0);
    }

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        const start = data.startedAt?.toDate();
        const end = data.endedAt?.toDate() || new Date();
        
        if (start) {
            const dayIndex = Math.floor((new Date().getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            const arrIndex = 6 - dayIndex;
            
            if (arrIndex >= 0 && arrIndex < 7) {
                const minutes = Math.round((end.getTime() - start.getTime()) / 60000);
                
                switch (data.mode) {
                    case 'ACQUIRE':
                        result.acquire[arrIndex] += minutes;
                        break;
                    case 'FORGE':
                        result.forge[arrIndex] += minutes;
                        break;
                    case 'PERFORM':
                        result.perform[arrIndex] += minutes;
                        break;
                }
            }
        }
    });

    return result;
}

// ============================================
// ATTEMPTS
// ============================================

export async function addAttempt(
    sessionId: string,
    transcriptOrData: string | {
        type?: string;
        promptId?: string;
        content?: string;
        score?: number;
        timeSpent?: number;
        wpm?: number;
        errors?: number;
    },
    audioUrl: string | null = null,
    feedback: AIFeedback | null = null
): Promise<string> {
    let attemptData: Record<string, unknown>;
    
    if (typeof transcriptOrData === 'object') {
        attemptData = {
            sessionId,
            ...transcriptOrData,
            audioUrl,
            feedback,
            timestamp: serverTimestamp(),
        };
    } else {
        attemptData = {
            sessionId,
            transcript: transcriptOrData,
            audioUrl,
            feedback,
            timestamp: serverTimestamp(),
        };
    }

    const docRef = await addDoc(collection(db, 'attempts'), attemptData);
    return docRef.id;
}

export async function getSessionAttempts(sessionId: string): Promise<Attempt[]> {
    const q = query(
        collection(db, 'attempts'),
        where('sessionId', '==', sessionId),
        orderBy('timestamp', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            timestamp: data.timestamp?.toDate() || new Date(),
        } as Attempt;
    });
}
