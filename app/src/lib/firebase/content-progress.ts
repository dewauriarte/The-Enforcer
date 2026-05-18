import { db } from './config';
import {
    collection,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    query,
    where,
    getDocs,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore';
import { ContentPageProgress, PageInteraction } from '@/types';

// ============================================
// CONTENT PAGE PROGRESS (Paginated Content)
// ============================================

/**
 * Generate a deterministic document ID for content page progress
 */
function getContentProgressDocId(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string
): string {
    return `${userId}_${contentType}_${contentId}`;
}

/**
 * Get user's progress for paginated content
 * Returns null if no progress exists yet
 */
export async function getContentPageProgress(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string
): Promise<ContentPageProgress | null> {
    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
        return null;
    }

    const data = snapshot.data();
    return {
        id: snapshot.id,
        userId: data.userId,
        contentType: data.contentType,
        contentId: data.contentId,
        currentPage: data.currentPage ?? 0,
        completedPages: data.completedPages ?? [],
        lastPageVisited: data.lastPageVisited ?? 0,
        isFullyCompleted: data.isFullyCompleted ?? false,
        completedAt: data.completedAt?.toDate() || undefined,
        pageInteractions: (data.pageInteractions ?? []).map((interaction: any) => ({
            pageIndex: interaction.pageIndex,
            scrolledToBottom: interaction.scrolledToBottom ?? false,
            timeSpent: interaction.timeSpent ?? 0,
            visitedAt: interaction.visitedAt?.toDate() || new Date(),
            lastUpdatedAt: interaction.lastUpdatedAt?.toDate() || undefined,
        })),
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
    };
}

/**
 * Initialize progress for new paginated content
 * Creates a new document if none exists
 */
export async function initializeContentPageProgress(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string
): Promise<ContentPageProgress> {
    const existing = await getContentPageProgress(userId, contentType, contentId);
    if (existing) {
        return existing;
    }

    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);

    const newProgress: Omit<ContentPageProgress, 'id' | 'createdAt' | 'updatedAt'> & {
        createdAt: any;
        updatedAt: any;
    } = {
        userId,
        contentType,
        contentId,
        currentPage: 0,
        completedPages: [],
        lastPageVisited: 0,
        isFullyCompleted: false,
        pageInteractions: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, newProgress);

    return {
        id: docId,
        ...newProgress,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
}

/**
 * Update page interaction (scroll state and time spent)
 * Call this periodically (e.g., every 30 seconds) to save progress
 */
export async function updatePageInteraction(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    pageIndex: number,
    interaction: {
        scrolledToBottom?: boolean;
        timeSpent?: number;
    }
): Promise<void> {
    // Ensure progress exists
    await initializeContentPageProgress(userId, contentType, contentId);

    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
        return;
    }

    const data = snapshot.data();
    const pageInteractions: PageInteraction[] = data.pageInteractions ?? [];

    // Find existing interaction for this page
    const existingIndex = pageInteractions.findIndex(i => i.pageIndex === pageIndex);

    if (existingIndex >= 0) {
        // Update existing interaction
        const existing = pageInteractions[existingIndex];
        pageInteractions[existingIndex] = {
            pageIndex,
            scrolledToBottom: interaction.scrolledToBottom ?? existing.scrolledToBottom,
            timeSpent: interaction.timeSpent ?? existing.timeSpent,
            visitedAt: existing.visitedAt instanceof Date ? existing.visitedAt : (existing.visitedAt as any)?.toDate?.() || new Date(),
            lastUpdatedAt: new Date(),
        };
    } else {
        // Create new interaction
        pageInteractions.push({
            pageIndex,
            scrolledToBottom: interaction.scrolledToBottom ?? false,
            timeSpent: interaction.timeSpent ?? 0,
            visitedAt: new Date(),
            lastUpdatedAt: new Date(),
        });
    }

    // Convert dates to Timestamps for Firestore
    const firestoreInteractions = pageInteractions.map(i => ({
        pageIndex: i.pageIndex,
        scrolledToBottom: i.scrolledToBottom,
        timeSpent: i.timeSpent,
        visitedAt: i.visitedAt instanceof Date ? Timestamp.fromDate(i.visitedAt) : i.visitedAt,
        lastUpdatedAt: i.lastUpdatedAt ? (i.lastUpdatedAt instanceof Date ? Timestamp.fromDate(i.lastUpdatedAt) : i.lastUpdatedAt) : undefined,
    }));

    await updateDoc(docRef, {
        pageInteractions: firestoreInteractions,
        lastPageVisited: pageIndex,
        updatedAt: serverTimestamp(),
    });
}

/**
 * Mark a page as completed
 * Only marks complete if validation criteria are met:
 * - Scrolled to bottom
 * - Minimum time spent (default: 30 seconds)
 */
export async function markPageComplete(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    pageIndex: number,
    minTimeSeconds: number = 30
): Promise<{
    success: boolean;
    reason?: string;
    isFullyCompleted?: boolean;
}> {
    const progress = await getContentPageProgress(userId, contentType, contentId);

    if (!progress) {
        return {
            success: false,
            reason: 'Progress not initialized',
        };
    }

    // Check if already completed
    if (progress.completedPages.includes(pageIndex)) {
        return {
            success: true,
            reason: 'Already completed',
        };
    }

    // Find interaction for this page
    const interaction = progress.pageInteractions.find(i => i.pageIndex === pageIndex);

    if (!interaction) {
        return {
            success: false,
            reason: 'No interaction data found for this page',
        };
    }

    // Validate completion criteria
    if (!interaction.scrolledToBottom) {
        return {
            success: false,
            reason: 'Must scroll to bottom',
        };
    }

    if (interaction.timeSpent < minTimeSeconds) {
        return {
            success: false,
            reason: `Must spend at least ${minTimeSeconds} seconds on this page`,
        };
    }

    // Mark as completed
    const completedPages = [...progress.completedPages, pageIndex];
    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);

    await updateDoc(docRef, {
        completedPages,
        updatedAt: serverTimestamp(),
    });

    return {
        success: true,
    };
}

/**
 * Navigate to a different page
 * Updates currentPage
 */
export async function setCurrentPage(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    pageIndex: number
): Promise<void> {
    await initializeContentPageProgress(userId, contentType, contentId);

    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);

    await updateDoc(docRef, {
        currentPage: pageIndex,
        lastPageVisited: pageIndex,
        updatedAt: serverTimestamp(),
    });
}

/**
 * Check if user can advance to the next page
 * Returns true if current page is completed OR user is navigating backwards
 */
export async function canAdvanceToNextPage(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    currentPage: number,
    nextPage: number
): Promise<{
    canAdvance: boolean;
    reason?: string;
}> {
    const progress = await getContentPageProgress(userId, contentType, contentId);

    if (!progress) {
        // Allow starting at page 0
        return {
            canAdvance: nextPage === 0,
            reason: nextPage === 0 ? undefined : 'Progress not initialized',
        };
    }

    // Allow navigating backwards
    if (nextPage < currentPage) {
        return { canAdvance: true };
    }

    // Allow navigating to already completed pages
    if (progress.completedPages.includes(nextPage)) {
        return { canAdvance: true };
    }

    // Must complete current page to advance forward
    if (!progress.completedPages.includes(currentPage)) {
        return {
            canAdvance: false,
            reason: 'Must complete current page before advancing',
        };
    }

    // Only allow advancing one page at a time
    if (nextPage > currentPage + 1) {
        return {
            canAdvance: false,
            reason: 'Can only advance one page at a time',
        };
    }

    return { canAdvance: true };
}

/**
 * Mark entire content as fully completed
 * Call this when all pages are completed
 */
export async function markContentFullyCompleted(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    totalPages: number
): Promise<void> {
    const progress = await getContentPageProgress(userId, contentType, contentId);

    if (!progress) {
        throw new Error('Progress not initialized');
    }

    // Verify all pages are completed
    const allPagesCompleted = Array.from({ length: totalPages }, (_, i) => i)
        .every(page => progress.completedPages.includes(page));

    if (!allPagesCompleted) {
        throw new Error('Not all pages are completed');
    }

    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);

    await updateDoc(docRef, {
        isFullyCompleted: true,
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

/**
 * Get completion percentage for content
 * Returns value between 0-100
 */
export async function getContentCompletionPercentage(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string,
    totalPages: number
): Promise<number> {
    const progress = await getContentPageProgress(userId, contentType, contentId);

    if (!progress || totalPages === 0) {
        return 0;
    }

    return Math.round((progress.completedPages.length / totalPages) * 100);
}

/**
 * Reset progress for content (for debugging or re-reading)
 */
export async function resetContentPageProgress(
    userId: string,
    contentType: 'volume' | 'chapter' | 'lesson',
    contentId: string
): Promise<void> {
    const docId = getContentProgressDocId(userId, contentType, contentId);
    const docRef = doc(db, 'content_page_progress', docId);

    await setDoc(docRef, {
        userId,
        contentType,
        contentId,
        currentPage: 0,
        completedPages: [],
        lastPageVisited: 0,
        isFullyCompleted: false,
        pageInteractions: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}
