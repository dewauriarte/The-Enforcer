import { db } from './config';
import {
    collection,
    doc,
    addDoc,
    updateDoc,
    getDocs,
    getDoc,
    setDoc,
    query,
    where,
    orderBy,
    limit,
    increment,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore';
import {
    UserProgress,
    QuizAttempt,
    DrillAttempt,
    UserStats,
    Achievement,
    UserAchievement,
} from '@/types';

// ============================================
// USER PROGRESS
// ============================================

export async function recordProgress(
    userId: string,
    volumeId: string,
    chapterId?: string,
    lessonId?: string,
    score?: number,
    timeSpent: number = 0
): Promise<string> {
    // Check for existing progress
    const progressQuery = query(
        collection(db, 'user_progress'),
        where('userId', '==', userId),
        where('volumeId', '==', volumeId),
        ...(chapterId ? [where('chapterId', '==', chapterId)] : []),
        ...(lessonId ? [where('lessonId', '==', lessonId)] : [])
    );

    const existing = await getDocs(progressQuery);

    if (existing.size > 0) {
        // Update existing
        const docRef = doc(db, 'user_progress', existing.docs[0].id);
        await updateDoc(docRef, {
            score: score ?? existing.docs[0].data().score,
            timeSpent: increment(timeSpent),
            attempts: increment(1),
            completedAt: serverTimestamp(),
        });
        return existing.docs[0].id;
    } else {
        // Create new
        const progressData = {
            userId,
            volumeId,
            chapterId: chapterId || null,
            lessonId: lessonId || null,
            completedAt: serverTimestamp(),
            score: score ?? null,
            timeSpent,
            attempts: 1,
        };
        const docRef = await addDoc(collection(db, 'user_progress'), progressData);
        return docRef.id;
    }
}

export async function getUserProgress(
    userId: string,
    volumeId?: string
): Promise<UserProgress[]> {
    let q;

    if (volumeId) {
        q = query(
            collection(db, 'user_progress'),
            where('userId', '==', userId),
            where('volumeId', '==', volumeId),
            orderBy('completedAt', 'desc')
        );
    } else {
        q = query(
            collection(db, 'user_progress'),
            where('userId', '==', userId),
            orderBy('completedAt', 'desc')
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            completedAt: data.completedAt?.toDate() || null,
        } as UserProgress;
    });
}

// ============================================
// QUIZ ATTEMPTS
// ============================================

export async function recordQuizAttempt(
    userId: string,
    quizId: string,
    score: number,
    answers: { questionId: string; answer: string | string[]; correct: boolean }[],
    timeSpent: number
): Promise<string> {
    const attemptData = {
        userId,
        quizId,
        score,
        answers,
        timeSpent,
        completedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'quiz_attempts'), attemptData);
    return docRef.id;
}

export async function getUserQuizAttempts(
    userId: string,
    quizId?: string
): Promise<QuizAttempt[]> {
    let q;

    if (quizId) {
        q = query(
            collection(db, 'quiz_attempts'),
            where('userId', '==', userId),
            where('quizId', '==', quizId),
            orderBy('completedAt', 'desc')
        );
    } else {
        q = query(
            collection(db, 'quiz_attempts'),
            where('userId', '==', userId),
            orderBy('completedAt', 'desc'),
            limit(50)
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            completedAt: data.completedAt?.toDate() || new Date(),
        } as QuizAttempt;
    });
}

// ============================================
// DRILL ATTEMPTS
// ============================================

export async function recordDrillAttempt(
    userId: string,
    drillId: string,
    isCorrect: boolean,
    metadata?: {
        correctCount?: number;
        totalCount?: number;
        averageLatency?: number;
        selectedOption?: number;
        userResponse?: string;
        aiScore?: number;
        timeSpent?: number;
        errors?: { exerciseId: string; userAnswer: string; correctAnswer: string }[];
    }
): Promise<string> {
    const attemptData = {
        userId,
        drillId,
        isCorrect,
        correctCount: metadata?.correctCount ?? (isCorrect ? 1 : 0),
        totalCount: metadata?.totalCount ?? 1,
        averageLatency: metadata?.averageLatency ?? 0,
        selectedOption: metadata?.selectedOption ?? null,
        userResponse: metadata?.userResponse ?? null,
        aiScore: metadata?.aiScore ?? null,
        timeSpent: metadata?.timeSpent ?? 0,
        errors: metadata?.errors ?? [],
        completedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'drill_attempts'), attemptData);
    return docRef.id;
}

export async function getUserDrillAttempts(
    userId: string,
    drillId?: string
): Promise<DrillAttempt[]> {
    let q;

    if (drillId) {
        q = query(
            collection(db, 'drill_attempts'),
            where('userId', '==', userId),
            where('drillId', '==', drillId),
            orderBy('completedAt', 'desc')
        );
    } else {
        q = query(
            collection(db, 'drill_attempts'),
            where('userId', '==', userId),
            orderBy('completedAt', 'desc'),
            limit(50)
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            completedAt: data.completedAt?.toDate() || new Date(),
        } as DrillAttempt;
    });
}

// ============================================
// USER STATS & GAMIFICATION
// ============================================

export async function getUserStats(userId: string): Promise<UserStats | null> {
    const statsRef = doc(db, 'user_stats', userId);
    const snapshot = await getDoc(statsRef);

    if (!snapshot.exists()) {
        // Create default stats
        const defaultStats: Omit<UserStats, 'userId'> = {
            currentStreak: 0,
            longestStreak: 0,
            totalPoints: 0,
            totalChunks: 0,
            weeklyPoints: 0,
            level: 'bronze',
            lastActiveDate: new Date(),
        };
        await setDoc(statsRef, { userId, ...defaultStats, lastActiveDate: serverTimestamp() });
        return { userId, ...defaultStats };
    }

    const data = snapshot.data();
    return {
        ...data,
        lastActiveDate: data.lastActiveDate?.toDate() || new Date(),
    } as UserStats;
}

export async function updateUserStats(
    userId: string,
    updates: Partial<Omit<UserStats, 'userId'>>
): Promise<void> {
    const statsRef = doc(db, 'user_stats', userId);
    await updateDoc(statsRef, {
        ...updates,
        lastActiveDate: serverTimestamp(),
    });
}

export async function addPoints(userId: string, points: number): Promise<void> {
    const statsRef = doc(db, 'user_stats', userId);
    await updateDoc(statsRef, {
        totalPoints: increment(points),
        weeklyPoints: increment(points),
        lastActiveDate: serverTimestamp(),
    });
}

export async function incrementStreak(userId: string): Promise<number> {
    const stats = await getUserStats(userId);
    if (!stats) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActive = new Date(stats.lastActiveDate);
    lastActive.setHours(0, 0, 0, 0);

    const dayDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

    let newStreak = stats.currentStreak;

    if (dayDiff === 0) {
        // Same day - no change
        return newStreak;
    } else if (dayDiff === 1) {
        // Next day - increment
        newStreak = stats.currentStreak + 1;
    } else {
        // Streak broken - reset
        newStreak = 1;
    }

    const longestStreak = Math.max(newStreak, stats.longestStreak);

    await updateUserStats(userId, {
        currentStreak: newStreak,
        longestStreak,
    });

    return newStreak;
}

// ============================================
// ACHIEVEMENTS
// ============================================

export async function getAchievements(): Promise<Achievement[]> {
    const snapshot = await getDocs(collection(db, 'achievements'));
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    })) as Achievement[];
}

export async function getUserAchievements(userId: string): Promise<UserAchievement[]> {
    const q = query(
        collection(db, 'user_achievements'),
        where('userId', '==', userId),
        orderBy('unlockedAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            unlockedAt: data.unlockedAt?.toDate() || new Date(),
        } as UserAchievement;
    });
}

export async function unlockAchievement(
    userId: string,
    achievementId: string
): Promise<string | null> {
    // Check if already unlocked
    const existingQuery = query(
        collection(db, 'user_achievements'),
        where('userId', '==', userId),
        where('achievementId', '==', achievementId)
    );
    const existing = await getDocs(existingQuery);

    if (existing.size > 0) return null;

    // Unlock it
    const docRef = await addDoc(collection(db, 'user_achievements'), {
        userId,
        achievementId,
        unlockedAt: serverTimestamp(),
    });

    return docRef.id;
}

// ============================================
// INPUT HOURS TRACKING
// ============================================

export async function addInputTime(
    userId: string,
    type: 'listening' | 'reading',
    minutes: number
): Promise<void> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const docId = `${userId}_${today}_${type}`;
    const inputRef = doc(db, 'input_hours', docId);

    const existing = await getDoc(inputRef);

    if (existing.exists()) {
        await updateDoc(inputRef, {
            minutes: increment(minutes),
            updatedAt: serverTimestamp(),
        });
    } else {
        await setDoc(inputRef, {
            userId,
            type,
            date: today,
            minutes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    }
}

export async function getTotalInputHours(userId: string): Promise<{
    listening: number;
    reading: number;
    total: number;
}> {
    const q = query(
        collection(db, 'input_hours'),
        where('userId', '==', userId)
    );

    const snapshot = await getDocs(q);

    let listening = 0;
    let reading = 0;

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.type === 'listening') {
            listening += data.minutes || 0;
        } else if (data.type === 'reading') {
            reading += data.minutes || 0;
        }
    });

    return {
        listening: Math.round(listening / 60 * 10) / 10, // hours with 1 decimal
        reading: Math.round(reading / 60 * 10) / 10,
        total: Math.round((listening + reading) / 60 * 10) / 10,
    };
}

// ============================================
// ERROR BANK (SRS vocabulary/mistakes)
// ============================================

export interface ErrorBankEntry {
    id?: string;
    userId: string;
    word: string;
    context: string;
    errorType: 'vocabulary' | 'grammar' | 'pronunciation' | 'drill';
    sourceLesson: string;
    createdAt: Date;
    reviewCount: number;
    nextReview: Date;
    interval: number;
    easeFactor: number;
}

export async function addToErrorBank(
    userId: string,
    entry: {
        word: string;
        context: string;
        errorType: 'vocabulary' | 'grammar' | 'pronunciation' | 'drill';
        sourceLesson: string;
    }
): Promise<string> {
    const makeHash = (input: string) => {
        let hash = 5381;
        for (let i = 0; i < input.length; i++) {
            hash = ((hash << 5) + hash) ^ input.charCodeAt(i);
        }
        return (hash >>> 0).toString(16);
    };

    const upsertCorrectionCard = async () => {
        const word = String(entry.word || '').trim();
        const context = String(entry.context || '').trim();
        if (!word || !context) return;

        const key = makeHash(`${userId}|${word.toLowerCase()}|${context.toLowerCase()}`);
        const cardId = `err_${userId}_${key}`;
        const cardRef = doc(db, 'srs_cards', cardId);

        await setDoc(
            cardRef,
            {
                userId,
                front: word,
                back: context,
                context: entry.errorType,
                tags: ['error-bank', entry.errorType, entry.sourceLesson].filter(Boolean),
                difficulty: 2,
                nextReview: serverTimestamp(),
                interval: 0,
                easeFactor: 2.5,
                repetitions: 0,
                lapses: 0,
                state: 'new',
                status: 'published',
                updatedAt: serverTimestamp(),
                createdAt: serverTimestamp(),
                createdBy: userId,
            },
            { merge: true }
        );
    };

    // Check if already exists
    const existingQuery = query(
        collection(db, 'error_bank'),
        where('userId', '==', userId),
        where('word', '==', entry.word)
    );
    const existing = await getDocs(existingQuery);

    if (existing.size > 0) {
        // Update review count
        const docRef = doc(db, 'error_bank', existing.docs[0].id);
        await updateDoc(docRef, {
            reviewCount: increment(1),
            context: entry.context, // Update context
        });
        await upsertCorrectionCard();
        return existing.docs[0].id;
    }

    // Create new entry
    const entryData = {
        userId,
        ...entry,
        createdAt: serverTimestamp(),
        reviewCount: 1,
        nextReview: serverTimestamp(),
        interval: 1,
        easeFactor: 2.5,
    };

    const docRef = await addDoc(collection(db, 'error_bank'), entryData);
    await upsertCorrectionCard();
    return docRef.id;
}

export async function getErrorBankEntries(
    userId: string,
    forReview: boolean = false
): Promise<ErrorBankEntry[]> {
    let q;

    if (forReview) {
        const now = new Date();
        q = query(
            collection(db, 'error_bank'),
            where('userId', '==', userId),
            where('nextReview', '<=', Timestamp.fromDate(now)),
            orderBy('nextReview', 'asc'),
            limit(20)
        );
    } else {
        q = query(
            collection(db, 'error_bank'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(50)
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            nextReview: data.nextReview?.toDate() || new Date(),
        } as ErrorBankEntry;
    });
}

export async function updateErrorBankEntry(
    entryId: string,
    rating: 1 | 2 | 3 | 4 // Again, Hard, Good, Easy
): Promise<void> {
    const entryRef = doc(db, 'error_bank', entryId);
    const snapshot = await getDoc(entryRef);

    if (!snapshot.exists()) return;

    const data = snapshot.data();
    let interval = data.interval || 1;
    let easeFactor = data.easeFactor || 2.5;

    switch (rating) {
        case 1: // Again
            interval = 1;
            easeFactor = Math.max(1.3, easeFactor - 0.2);
            break;
        case 2: // Hard
            interval = Math.max(1, Math.floor(interval * 1.2));
            easeFactor = Math.max(1.3, easeFactor - 0.15);
            break;
        case 3: // Good
            interval = Math.floor(interval * easeFactor);
            break;
        case 4: // Easy
            interval = Math.floor(interval * easeFactor * 1.3);
            easeFactor = easeFactor + 0.15;
            break;
    }

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    await updateDoc(entryRef, {
        interval,
        easeFactor,
        nextReview: Timestamp.fromDate(nextReview),
        reviewCount: increment(1),
    });
}
// ============================================
// SRS CARD UPDATES
// ============================================

/**
 * Update an SRS card after review using FSRS-like algorithm
 * Used by FORGE module for global SRS cards
 */
export async function updateSRSCard(
    cardId: string,
    rating: 1 | 2 | 3 | 4, // 1=Again, 2=Hard, 3=Good, 4=Easy
    userId: string
): Promise<void> {
    // First check if user has a personalized copy of this card
    const userCardRef = doc(db, 'user_srs_cards', `${userId}_${cardId}`);
    const userCardSnap = await getDoc(userCardRef);

    let interval: number;
    let easeFactor: number;
    let state: string;
    let repetitions: number;
    let lapses: number;

    if (userCardSnap.exists()) {
        // Update existing user card
        const data = userCardSnap.data();
        interval = data.interval || 1;
        easeFactor = data.easeFactor || 2.5;
        state = data.state || 'learning';
        repetitions = data.repetitions ?? data.reps ?? 0;
        lapses = data.lapses ?? 0;
    } else {
        // Get original card data and create user copy
        const globalCardRef = doc(db, 'srs_cards_global', cardId);
        const globalCardSnap = await getDoc(globalCardRef);

        if (!globalCardSnap.exists()) {
            // Try legacy srs_cards collection
            const legacyCardRef = doc(db, 'srs_cards', cardId);
            const legacyCardSnap = await getDoc(legacyCardRef);

            if (!legacyCardSnap.exists()) {
                throw new Error(`SRS card not found: ${cardId}`);
            }

            const data = legacyCardSnap.data();
            interval = data.interval || 1;
            easeFactor = data.easeFactor || 2.5;
            state = 'learning';
            repetitions = data.repetitions ?? data.reps ?? 0;
            lapses = data.lapses ?? 0;
        } else {
            const data = globalCardSnap.data();
            interval = data.interval || 1;
            easeFactor = data.easeFactor || 2.5;
            state = 'learning';
            repetitions = data.repetitions ?? data.reps ?? 0;
            lapses = data.lapses ?? 0;
        }
    }

    // Apply FSRS-like algorithm
    switch (rating) {
        case 1: // Again - reset
            interval = 1;
            easeFactor = Math.max(1.3, easeFactor - 0.2);
            state = 'relearning';
            repetitions = 0;
            lapses += 1;
            break;
        case 2: // Hard
            interval = Math.max(1, Math.floor(interval * 1.2));
            easeFactor = Math.max(1.3, easeFactor - 0.15);
            repetitions += 1;
            break;
        case 3: // Good
            if (state === 'learning' || state === 'relearning') {
                interval = repetitions === 0 ? 1 : repetitions === 1 ? 4 : 7;
            } else {
                interval = Math.floor(interval * easeFactor);
            }
            state = interval > 7 ? 'review' : 'learning';
            repetitions += 1;
            break;
        case 4: // Easy
            interval = Math.floor(interval * easeFactor * 1.3);
            easeFactor = Math.min(3.0, easeFactor + 0.15);
            state = 'review';
            repetitions += 1;
            break;
    }

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    // Save to user's personalized card collection
    await setDoc(userCardRef, {
        originalCardId: cardId,
        userId,
        interval,
        easeFactor,
        state,
        repetitions,
        lapses,
        nextReview: Timestamp.fromDate(nextReview),
        lastRating: rating,
        lastReview: Timestamp.now(),
        updatedAt: Timestamp.now(),
    }, { merge: true });
}

/**
 * Update specific mode completion status for a lesson
 */
export async function updateLessonModeStatus(
    userId: string,
    volumeId: string,
    chapterId: string,
    lessonId: string,
    mode: 'acquire' | 'forge' | 'perform',
    completed: boolean,
    score?: number
): Promise<void> {
    const q = query(
        collection(db, 'user_progress'),
        where('userId', '==', userId),
        where('lessonId', '==', lessonId)
    );

    const snapshot = await getDocs(q);

    const updateData: Record<string, unknown> = {
        [`${mode}Completed`]: completed,
        updatedAt: serverTimestamp(),
    };

    if (score !== undefined) {
        updateData[`${mode}Score`] = score;
    }

    if (snapshot.size > 0) {
        await updateDoc(doc(db, 'user_progress', snapshot.docs[0].id), updateData);
    } else {
        await addDoc(collection(db, 'user_progress'), {
            userId,
            volumeId,
            chapterId,
            lessonId,
            createdAt: serverTimestamp(),
            ...updateData
        });
    }
}

/**
 * Get detailed progress for a specific lesson
 */
export async function getLessonProgressDetails(
    userId: string,
    lessonId: string
): Promise<{
    acquireCompleted: boolean;
    forgeCompleted: boolean;
    performCompleted: boolean;
    forgeScore: number;
    performScore: number;
} | null> {
    const q = query(
        collection(db, 'user_progress'),
        where('userId', '==', userId),
        where('lessonId', '==', lessonId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const data = snapshot.docs[0].data();
    return {
        acquireCompleted: data.acquireCompleted || false,
        forgeCompleted: data.forgeCompleted || false,
        performCompleted: data.performCompleted || false,
        forgeScore: data.forgeScore || 0,
        performScore: data.performScore || 0,
    };
}

/**
 * Get user's personalized SRS card data
 * Returns review progress for a specific card
 */
export async function getUserSRSCardProgress(
    userId: string,
    cardId: string
): Promise<{
    interval: number;
    easeFactor: number;
    state: string;
    repetitions: number;
    lapses: number;
    nextReview: Date;
} | null> {
    const userCardRef = doc(db, 'user_srs_cards', `${userId}_${cardId}`);
    const snapshot = await getDoc(userCardRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        interval: data.interval || 1,
        easeFactor: data.easeFactor || 2.5,
        state: data.state || 'new',
        repetitions: data.repetitions ?? data.reps ?? 0,
        lapses: data.lapses ?? 0,
        nextReview: data.nextReview?.toDate() || new Date(),
    };
}
