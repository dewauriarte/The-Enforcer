import { db } from './config';
import {
    collection,
    getDocs,
    getDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
} from 'firebase/firestore';
import {
    Volume,
    Chapter,
    Lesson,
    Drill,
    Quiz,
    ResourceItem,
    SRSCard,
    MediaAsset,
    PerformTask,
    PerformTaskType,
} from '@/types';

// Helper function to safely convert date fields from Firebase
// Handles Timestamps, Date objects, numbers (milliseconds), and strings
function toDate(value: unknown): Date {
    if (!value) return new Date();

    // Firebase Timestamp
    if (value && typeof value === 'object' && 'toDate' in value && typeof (value as any).toDate === 'function') {
        return (value as Timestamp).toDate();
    }

    // Already a Date
    if (value instanceof Date) {
        return value;
    }

    // Number (milliseconds since epoch)
    if (typeof value === 'number') {
        return new Date(value);
    }

    // String (ISO format)
    if (typeof value === 'string') {
        return new Date(value);
    }

    // Object with seconds (Firebase Timestamp-like)
    if (typeof value === 'object' && 'seconds' in value) {
        return new Date((value as { seconds: number }).seconds * 1000);
    }

    return new Date();
}

function normalizeCourseId(value?: string): string {
    return String(value || '').trim().toLowerCase();
}

function isCourseMatch(itemCourseId: unknown, requestedCourseId?: string): boolean {
    const target = normalizeCourseId(requestedCourseId);
    if (!target) return true;

    const item = normalizeCourseId(String(itemCourseId || ''));
    if (!item) {
        // Legacy content without courseId is treated as English-only fallback.
        return target === 'en';
    }

    return item === target;
}

// ============================================
// VOLUMES
// ============================================

export async function getPublishedVolumes(courseId?: string): Promise<Volume[]> {
    try {
        // Simple query without orderBy to avoid compound index requirements
        // Fetching all volumes to bypass potential permission issues with filtered queries
        const snapshot = await getDocs(collection(db, 'volumes'));
        const volumes = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt),
            } as Volume;
        });

        // Filter and sort client-side
        return volumes
            .filter(v => v.status === 'published' && isCourseMatch((v as any).courseId, courseId))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
    } catch (error) {
        console.error('Error loading published volumes:', error);
        return [];
    }
}

export async function getVolumeById(volumeId: string): Promise<Volume | null> {
    const docRef = doc(db, 'volumes', volumeId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
    } as Volume;
}

// ============================================
// CHAPTERS
// ============================================

export async function getVolumeChapters(volumeId: string): Promise<Chapter[]> {
    try {
        const q = query(
            collection(db, 'chapters'),
            where('volumeId', '==', volumeId)
        );
        const snapshot = await getDocs(q);
        const chapters = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt),
            } as Chapter;
        });
        return chapters
            .filter(c => c.status === 'published')
            .sort((a, b) => (a.order || 0) - (b.order || 0));
    } catch (error) {
        console.error('Error loading chapters:', error);
        return [];
    }
}

export async function getChapterById(chapterId: string): Promise<Chapter | null> {
    const docRef = doc(db, 'chapters', chapterId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
    } as Chapter;
}

// ============================================
// LESSONS
// ============================================

export async function getChapterLessons(chapterId: string): Promise<Lesson[]> {
    try {
        const q = query(
            collection(db, 'lessons'),
            where('chapterId', '==', chapterId)
        );
        const snapshot = await getDocs(q);
        const lessons = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: toDate(data.createdAt),
                updatedAt: toDate(data.updatedAt),
            } as Lesson;
        });
        return lessons
            .filter(l => l.status === 'published')
            .sort((a, b) => (a.order || 0) - (b.order || 0));
    } catch (error) {
        console.error('Error loading lessons:', error);
        return [];
    }
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
    const docRef = doc(db, 'lessons', lessonId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
    } as Lesson;
}

// ============================================
// DRILLS
// ============================================

export async function getDrillsByVolume(volumeId: string): Promise<Drill[]> {
    const q = query(
        collection(db, 'drills'),
        where('volumeId', '==', volumeId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });
}

export async function getDrillById(drillId: string): Promise<Drill | null> {
    const docRef = doc(db, 'drills', drillId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
    } as Drill;
}

export async function getAllPublishedDrills(limitCount?: number, courseId?: string): Promise<Drill[]> {
    let q = query(
        collection(db, 'drills'),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    if (limitCount && !courseId) {
        q = query(q, limit(limitCount));
    }

    const snapshot = await getDocs(q);
    const drills = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });

    const filtered = drills.filter((drill) => isCourseMatch((drill as any).courseId, courseId));
    return limitCount ? filtered.slice(0, limitCount) : filtered;
}

/**
 * Get drills filtered by session mode (ACQUIRE, FORGE, PERFORM)
 * For backwards compatibility, drills without sessionMode are treated as FORGE drills
 */
export async function getDrillsByMode(
    mode: 'ACQUIRE' | 'FORGE' | 'PERFORM',
    limitCount?: number
): Promise<Drill[]> {
    // First, get drills with explicit sessionMode
    let q = query(
        collection(db, 'drills'),
        where('status', '==', 'published'),
        where('sessionMode', '==', mode),
        orderBy('order', 'asc')
    );

    if (limitCount) {
        q = query(q, limit(limitCount));
    }

    const snapshot = await getDocs(q);
    const drills: Drill[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });

    // For FORGE mode, also include legacy drills without sessionMode
    if (mode === 'FORGE') {
        const allDrillsQ = query(
            collection(db, 'drills'),
            where('status', '==', 'published'),
            orderBy('order', 'asc')
        );
        const allSnapshot = await getDocs(allDrillsQ);

        allSnapshot.docs.forEach(doc => {
            const data = doc.data();
            // If no sessionMode is set, treat as FORGE (backwards compatibility)
            if (!data.sessionMode) {
                drills.push({
                    id: doc.id,
                    ...data,
                    sessionMode: 'FORGE', // Default to FORGE
                    createdAt: toDate(data.createdAt),
                    updatedAt: toDate(data.updatedAt),
                } as Drill);
            }
        });
    }

    // Remove duplicates and apply limit
    const uniqueDrills = drills.filter((drill, index, self) =>
        index === self.findIndex(d => d.id === drill.id)
    );

    return limitCount ? uniqueDrills.slice(0, limitCount) : uniqueDrills;
}

/**
 * Get drills filtered by lesson ID
 */
export async function getDrillsByLesson(lessonId: string): Promise<Drill[]> {
    const q = query(
        collection(db, 'drills'),
        where('lessonId', '==', lessonId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });
}

/**
 * Get FORGE drills filtered by activity type
 */
export async function getDrillsByActivityType(
    activityType: string,
    limitCount?: number
): Promise<Drill[]> {
    let q = query(
        collection(db, 'drills'),
        where('status', '==', 'published'),
        where('activityType', '==', activityType),
        orderBy('order', 'asc')
    );

    if (limitCount) {
        q = query(q, limit(limitCount));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });
}

// ============================================
// QUIZZES
// ============================================

export async function getQuizzesByVolume(volumeId: string): Promise<Quiz[]> {
    const q = query(
        collection(db, 'quizzes'),
        where('volumeId', '==', volumeId),
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Quiz;
    });
}

export async function getQuizById(quizId: string): Promise<Quiz | null> {
    const docRef = doc(db, 'quizzes', quizId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data();
    return {
        id: snapshot.id,
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
    } as Quiz;
}

export async function getQuizzesByLesson(lessonId: string): Promise<Quiz[]> {
    const q = query(
        collection(db, 'quizzes'),
        where('lessonId', '==', lessonId),
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Quiz;
    });
}

export async function getAllPublishedQuizzes(limitCount?: number, courseId?: string): Promise<Quiz[]> {
    let q = query(
        collection(db, 'quizzes'),
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
    );

    if (limitCount && !courseId) {
        q = query(q, limit(limitCount));
    }

    const snapshot = await getDocs(q);
    const quizzes = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Quiz;
    });

    const filtered = quizzes.filter((quiz) => isCourseMatch((quiz as any).courseId, courseId));
    return limitCount ? filtered.slice(0, limitCount) : filtered;
}

// ============================================
// RESOURCES
// ============================================

export async function getResourcesByLevel(cefrLevel?: string): Promise<ResourceItem[]> {
    let q;

    if (cefrLevel) {
        q = query(
            collection(db, 'resources'),
            where('status', '==', 'published'),
            where('cefrLevel', '==', cefrLevel),
            orderBy('order', 'asc')
        );
    } else {
        q = query(
            collection(db, 'resources'),
            where('status', '==', 'published'),
            orderBy('order', 'asc')
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as ResourceItem;
    });
}

export async function getResourcesByVolume(volumeId: string): Promise<ResourceItem[]> {
    const q = query(
        collection(db, 'resources'),
        where('volumeId', '==', volumeId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as ResourceItem;
    });
}

// ============================================
// SRS CARDS
// ============================================

async function getSRSCardDefinition(cardId: string): Promise<SRSCard | null> {
    const collectionsToTry = ['srs_cards_global', 'srs_cards', 'srsCards'] as const;

    for (const collectionName of collectionsToTry) {
        const ref = doc(db, collectionName, cardId);
        const snap = await getDoc(ref);
        if (!snap.exists()) continue;

        const data = snap.data();
        return {
            id: snap.id,
            ...data,
            nextReview: toDate((data as any).nextReview),
            createdAt: toDate((data as any).createdAt),
            updatedAt: toDate((data as any).updatedAt),
        } as SRSCard;
    }

    return null;
}

export async function getCardsForReview(
    userId: string,
    limitCount: number = 20
): Promise<SRSCard[]> {
    const now = new Date();

    const userProgressQ = query(
        collection(db, 'user_srs_cards'),
        where('userId', '==', userId),
        where('nextReview', '<=', now),
        orderBy('nextReview', 'asc'),
        limit(limitCount)
    );

    const progressSnapshot = await getDocs(userProgressQ);

    const progressItems = progressSnapshot.docs.map((progressDoc) => {
        const data = progressDoc.data() as any;
        return {
            originalCardId: String(data.originalCardId || ''),
            nextReview: toDate(data.nextReview),
            interval: Number(data.interval || 1),
            easeFactor: Number(data.easeFactor || 2.5),
            state: String(data.state || 'learning'),
            repetitions: Number(data.repetitions ?? data.reps ?? 0),
            lapses: Number(data.lapses ?? 0),
        };
    }).filter((p) => Boolean(p.originalCardId));

    const cards = await Promise.all(
        progressItems.map(async (progress) => {
            const baseCard = await getSRSCardDefinition(progress.originalCardId);
            if (!baseCard) return null;

            return {
                ...baseCard,
                id: progress.originalCardId,
                nextReview: progress.nextReview,
                interval: progress.interval,
                easeFactor: progress.easeFactor,
                repetitions: progress.repetitions,
                lapses: progress.lapses,
                state: progress.state as SRSCard['state'],
            } as SRSCard;
        })
    );

    return cards.filter((c): c is SRSCard => Boolean(c));
}

export async function getNewCards(
    volumeId?: string,
    limitCount: number = 10,
    userId?: string
): Promise<SRSCard[]> {
    const cards: SRSCard[] = [];

    const maxCandidates = Math.max(limitCount * 3, 30);

    const globalQueries = [
        volumeId
            ? query(
                collection(db, 'srs_cards_global'),
                where('status', '==', 'published'),
                where('volumeId', '==', volumeId),
                limit(maxCandidates)
            )
            : query(
                collection(db, 'srs_cards_global'),
                where('status', '==', 'published'),
                limit(maxCandidates)
            ),
        volumeId
            ? query(
                collection(db, 'srs_cards_global'),
                where('published', '==', true),
                where('volumeId', '==', volumeId),
                limit(maxCandidates)
            )
            : query(
                collection(db, 'srs_cards_global'),
                where('published', '==', true),
                limit(maxCandidates)
            ),
    ];

    const [globalByStatusSnap, globalByPublishedSnap] = await Promise.all([
        getDocs(globalQueries[0]),
        getDocs(globalQueries[1]),
    ]);

    const seenIds = new Set<string>();
    const pushCard = (card: SRSCard) => {
        if (seenIds.has(card.id)) return;
        seenIds.add(card.id);
        cards.push(card);
    };

    [...globalByStatusSnap.docs, ...globalByPublishedSnap.docs].forEach((d) => {
        const data = d.data();
        pushCard({
            id: d.id,
            ...data,
            nextReview: toDate((data as any).nextReview),
            createdAt: toDate((data as any).createdAt),
            updatedAt: toDate((data as any).updatedAt),
            interval: Number((data as any).interval ?? 0),
            easeFactor: Number((data as any).easeFactor ?? 2.5),
            repetitions: Number((data as any).repetitions ?? 0),
            lapses: Number((data as any).lapses ?? 0),
            state: ((data as any).state ?? 'new') as SRSCard['state'],
            tags: Array.isArray((data as any).tags) ? (data as any).tags : [],
            difficulty: ((data as any).difficulty ?? 1) as SRSCard['difficulty'],
            status: ((data as any).status ?? 'published') as SRSCard['status'],
            createdBy: String((data as any).createdBy ?? 'system'),
        } as SRSCard);
    });

    if (userId) {
        const userCardQueries = [
            volumeId
                ? query(
                    collection(db, 'srs_cards'),
                    where('userId', '==', userId),
                    where('status', '==', 'published'),
                    where('volumeId', '==', volumeId),
                    limit(maxCandidates)
                )
                : query(
                    collection(db, 'srs_cards'),
                    where('userId', '==', userId),
                    where('status', '==', 'published'),
                    limit(maxCandidates)
                ),
            volumeId
                ? query(
                    collection(db, 'srs_cards'),
                    where('userId', '==', userId),
                    where('published', '==', true),
                    where('volumeId', '==', volumeId),
                    limit(maxCandidates)
                )
                : query(
                    collection(db, 'srs_cards'),
                    where('userId', '==', userId),
                    where('published', '==', true),
                    limit(maxCandidates)
                ),
        ];

        const [userByStatusSnap, userByPublishedSnap] = await Promise.all([
            getDocs(userCardQueries[0]),
            getDocs(userCardQueries[1]),
        ]);

        [...userByStatusSnap.docs, ...userByPublishedSnap.docs].forEach((d) => {
            const data = d.data();
            pushCard({
                id: d.id,
                ...data,
                nextReview: toDate((data as any).nextReview),
                createdAt: toDate((data as any).createdAt),
                updatedAt: toDate((data as any).updatedAt),
                interval: Number((data as any).interval ?? 0),
                easeFactor: Number((data as any).easeFactor ?? 2.5),
                repetitions: Number((data as any).repetitions ?? 0),
                lapses: Number((data as any).lapses ?? 0),
                state: ((data as any).state ?? 'new') as SRSCard['state'],
                tags: Array.isArray((data as any).tags) ? (data as any).tags : [],
                difficulty: ((data as any).difficulty ?? 1) as SRSCard['difficulty'],
                status: ((data as any).status ?? 'published') as SRSCard['status'],
                createdBy: String((data as any).createdBy ?? userId),
            } as SRSCard);
        });

        const progressSnapshots = await Promise.all(
            cards.map(async (card) => {
                const snap = await getDoc(doc(db, 'user_srs_cards', `${userId}_${card.id}`));
                return { cardId: card.id, snap };
            })
        );

        const progressByCardId = new Map<string, any>();
        for (const item of progressSnapshots) {
            if (!item.snap.exists()) continue;
            progressByCardId.set(item.cardId, item.snap.data());
        }

        const filtered: SRSCard[] = [];
        for (const card of cards) {
            if (filtered.length >= limitCount) break;
            const progress = progressByCardId.get(card.id);
            if (!progress) {
                filtered.push(card);
                continue;
            }
            const progressState = String(progress.state || '');
            if (progressState === 'new') {
                filtered.push(card);
            }
        }

        return filtered;
    }

    return cards.slice(0, limitCount);
}

export async function getSRSCardsByVolume(
    volumeId: string,
    limitCount: number = 50
): Promise<SRSCard[]> {
    const cards: SRSCard[] = [];

    // Get from global cards
    const globalQ = query(
        collection(db, 'srs_cards_global'),
        where('volumeId', '==', volumeId),
        where('status', '==', 'published'),
        limit(limitCount)
    );

    const globalSnapshot = await getDocs(globalQ);
    globalSnapshot.docs.forEach(doc => {
        const data = doc.data();
        cards.push({
            id: doc.id,
            ...data,
            nextReview: toDate(data.nextReview),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as SRSCard);
    });

    return cards;
}

export async function getSRSCardsByCategory(
    category: string,
    volumeId?: string,
    limitCount: number = 20
): Promise<SRSCard[]> {
    const cards: SRSCard[] = [];

    // Get from global cards
    let globalQ;
    if (volumeId) {
        globalQ = query(
            collection(db, 'srs_cards_global'),
            where('category', '==', category),
            where('volumeId', '==', volumeId),
            where('status', '==', 'published'),
            limit(limitCount)
        );
    } else {
        globalQ = query(
            collection(db, 'srs_cards_global'),
            where('category', '==', category),
            where('status', '==', 'published'),
            limit(limitCount)
        );
    }

    const globalSnapshot = await getDocs(globalQ);
    globalSnapshot.docs.forEach(doc => {
        const data = doc.data();
        cards.push({
            id: doc.id,
            ...data,
            nextReview: toDate(data.nextReview),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as SRSCard);
    });

    return cards;
}

// ============================================
// MEDIA ASSETS
// ============================================

export async function getMediaByType(type?: string): Promise<MediaAsset[]> {
    let q;

    if (type) {
        q = query(
            collection(db, 'media'),
            where('status', '==', 'published'),
            where('type', '==', type),
            orderBy('createdAt', 'desc')
        );
    } else {
        q = query(
            collection(db, 'media'),
            where('status', '==', 'published'),
            orderBy('createdAt', 'desc')
        );
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as MediaAsset;
    });
}

// ============================================
// PERFORM TASKS (for PERFORM mode)
// ============================================

/**
 * Get all published perform tasks (speaking and writing)
 */
export async function getPublishedPerformTasks(
    type?: PerformTaskType,
    limitCount?: number,
    courseId?: string
): Promise<PerformTask[]> {
    let q;

    if (type) {
        q = query(
            collection(db, 'perform_tasks'),
            where('status', '==', 'published'),
            where('type', '==', type),
            orderBy('order', 'asc')
        );
    } else {
        q = query(
            collection(db, 'perform_tasks'),
            where('status', '==', 'published'),
            orderBy('order', 'asc')
        );
    }

    if (limitCount && !courseId) {
        q = query(q, limit(limitCount));
    }

    const snapshot = await getDocs(q);
    const tasks = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as PerformTask;
    });

    const filtered = tasks.filter((task) => isCourseMatch((task as any).courseId, courseId));
    return limitCount ? filtered.slice(0, limitCount) : filtered;
}

/**
 * Get perform tasks filtered by lesson ID
 */
export async function getPerformTasksByLesson(lessonId: string): Promise<PerformTask[]> {
    const q = query(
        collection(db, 'perform_tasks'),
        where('lessonId', '==', lessonId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as PerformTask;
    });
}

/**
 * Get perform tasks filtered by chapter ID
 */
export async function getPerformTasksByChapter(chapterId: string): Promise<PerformTask[]> {
    const q = query(
        collection(db, 'perform_tasks'),
        where('chapterId', '==', chapterId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as PerformTask;
    });
}

/**
 * Get perform tasks filtered by CEFR level
 */
export async function getPerformTasksByLevel(
    cefrLevel: string,
    type?: PerformTaskType
): Promise<PerformTask[]> {
    let q = query(
        collection(db, 'perform_tasks'),
        where('status', '==', 'published'),
        where('cefrLevel', '==', cefrLevel),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    let tasks = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as PerformTask;
    });

    // Filter by type if specified (Firestore doesn't support complex queries easily)
    if (type) {
        tasks = tasks.filter(t => t.type === type);
    }

    return tasks;
}

// ============================================
// CHAPTER-LEVEL CONTENT (for Recruit view)
// ============================================

export async function getDrillsByChapter(chapterId: string): Promise<Drill[]> {
    const q = query(
        collection(db, 'drills'),
        where('chapterId', '==', chapterId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Drill;
    });
}

export async function getQuizzesByChapter(chapterId: string): Promise<Quiz[]> {
    const q = query(
        collection(db, 'quizzes'),
        where('chapterId', '==', chapterId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as Quiz;
    });
}

export async function getResourcesByChapter(chapterId: string): Promise<ResourceItem[]> {
    const q = query(
        collection(db, 'resources'),
        where('chapterId', '==', chapterId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as ResourceItem;
    });
}

export async function getMediaByVolume(volumeId: string): Promise<MediaAsset[]> {
    const q = query(
        collection(db, 'media'),
        where('volumeId', '==', volumeId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as MediaAsset;
    });
}

export async function getMediaByChapter(chapterId: string): Promise<MediaAsset[]> {
    const q = query(
        collection(db, 'media'),
        where('chapterId', '==', chapterId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as MediaAsset;
    });
}

export async function getMediaByLesson(lessonId: string): Promise<MediaAsset[]> {
    const q = query(
        collection(db, 'media'),
        where('lessonId', '==', lessonId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as MediaAsset;
    });
}

export async function getResourcesByLesson(lessonId: string): Promise<ResourceItem[]> {
    const q = query(
        collection(db, 'resources'),
        where('lessonId', '==', lessonId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
        } as ResourceItem;
    });
}
