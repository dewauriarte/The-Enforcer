import { create } from 'zustand';
import { db } from '@/lib/firebase/config';
import {
    collection,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    type Unsubscribe,
} from 'firebase/firestore';
import { getErrorBankEntries, updateErrorBankEntry, ErrorBankEntry } from '@/lib/firebase/progress';
import type { DrillType, DrillExercise } from '@/types';

export type { ErrorBankEntry } from '@/lib/firebase/progress';

export interface ErrorBasedDrill {
    id: string;
    title: string;
    type: DrillType;
    instructions: string;
    targetErrors: string[];
    errorEntryIds: string[];
    exercises: DrillExercise[];
    difficulty: number;
    isErrorBased: true;
}

interface GenerateDrillOptions {
    category?: string;
    maxItems?: number;
    difficulty?: 1 | 2 | 3 | 4 | 5;
}

interface ErrorBankState {
    // State
    errors: ErrorBankEntry[];
    errorsDueForReview: ErrorBankEntry[];
    loading: boolean;
    generating: boolean;
    errorMessage: string | null;

    // Computed (stored for selector efficiency)
    totalErrors: number;
    dueCount: number;
    masteredCount: number;

    // Internal
    _unsubscribe: Unsubscribe | null;
    _userId: string | null;

    // Actions
    subscribe: (userId: string) => void;
    unsubscribe: () => void;
    refreshErrors: (userId: string) => Promise<void>;
    generateErrorDrill: (
        userId: string,
        getToken: () => Promise<string>,
        aiContext: unknown,
        options?: GenerateDrillOptions
    ) => Promise<ErrorBasedDrill | null>;
    updateErrorAfterReview: (entryId: string, rating: 1 | 2 | 3 | 4) => Promise<void>;

    // Derived selectors
    getErrorsByCategory: (category: string) => ErrorBankEntry[];
    getWeakestCategories: () => { category: string; count: number }[];
}

function computeStats(errors: ErrorBankEntry[]) {
    return {
        totalErrors: errors.length,
        dueCount: errors.filter(e => e.nextReview <= new Date()).length,
        masteredCount: errors.filter(e => e.interval >= 21).length,
    };
}

export const useErrorBankStore = create<ErrorBankState>()((set, get) => ({
    errors: [],
    errorsDueForReview: [],
    loading: true,
    generating: false,
    errorMessage: null,
    totalErrors: 0,
    dueCount: 0,
    masteredCount: 0,
    _unsubscribe: null,
    _userId: null,

    subscribe: (userId: string) => {
        // Avoid duplicate subscriptions
        const { _userId, _unsubscribe } = get();
        if (_userId === userId && _unsubscribe) return;

        // Clean up previous subscription
        _unsubscribe?.();

        set({ loading: true, _userId: userId });

        const errorBankRef = collection(db, 'error_bank');
        const allErrorsQuery = query(
            errorBankRef,
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(100)
        );

        const unsub = onSnapshot(allErrorsQuery, (snapshot) => {
            const fetchedErrors: ErrorBankEntry[] = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    userId: data.userId,
                    word: data.word,
                    context: data.context,
                    errorType: data.errorType,
                    sourceLesson: data.sourceLesson,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    reviewCount: data.reviewCount || 1,
                    nextReview: data.nextReview?.toDate() || new Date(),
                    interval: data.interval || 1,
                    easeFactor: data.easeFactor || 2.5,
                };
            });

            const now = new Date();
            const dueErrors = fetchedErrors.filter(e => e.nextReview <= now);

            set({
                errors: fetchedErrors,
                errorsDueForReview: dueErrors,
                loading: false,
                ...computeStats(fetchedErrors),
            });
        }, (error) => {
            console.error('Error subscribing to error bank:', error);
            set({ errorMessage: 'Failed to load errors', loading: false });
        });

        set({ _unsubscribe: unsub });
    },

    unsubscribe: () => {
        const { _unsubscribe } = get();
        _unsubscribe?.();
        set({ _unsubscribe: null, _userId: null });
    },

    refreshErrors: async (userId: string) => {
        try {
            set({ loading: true });
            const allErrors = await getErrorBankEntries(userId, false);
            const dueErrors = await getErrorBankEntries(userId, true);

            set({
                errors: allErrors,
                errorsDueForReview: dueErrors,
                ...computeStats(allErrors),
            });
        } catch (error) {
            console.error('Error refreshing error bank:', error);
            set({ errorMessage: 'Failed to refresh errors' });
        } finally {
            set({ loading: false });
        }
    },

    generateErrorDrill: async (userId, getToken, aiContext, options = {}) => {
        const { errorsDueForReview, errors } = get();

        if (errorsDueForReview.length === 0 && errors.length === 0) {
            set({ errorMessage: 'No errors in Error Bank to practice' });
            return null;
        }

        set({ generating: true, errorMessage: null });

        try {
            const token = await getToken();
            const response = await fetch('/api/student/generate-error-drill', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    userId,
                    category: options.category,
                    maxItems: options.maxItems || 15,
                    difficulty: options.difficulty || 3,
                    aiContext,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                set({ errorMessage: data.message || data.error || 'Failed to generate drill' });
                return null;
            }

            return data.drill as ErrorBasedDrill;
        } catch (error) {
            console.error('Error generating error drill:', error);
            set({ errorMessage: 'Network error generating drill' });
            return null;
        } finally {
            set({ generating: false });
        }
    },

    updateErrorAfterReview: async (entryId, rating) => {
        try {
            await updateErrorBankEntry(entryId, rating);
        } catch (error) {
            console.error('Error updating error bank entry:', error);
            set({ errorMessage: 'Failed to update review status' });
        }
    },

    getErrorsByCategory: (category: string) => {
        return get().errors.filter(e => e.errorType === category);
    },

    getWeakestCategories: () => {
        const categoryCounts: Record<string, number> = {};
        get().errors.forEach(e => {
            categoryCounts[e.errorType] = (categoryCounts[e.errorType] || 0) + e.reviewCount;
        });
        return Object.entries(categoryCounts)
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);
    },
}));
