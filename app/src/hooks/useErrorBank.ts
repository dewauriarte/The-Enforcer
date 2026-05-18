'use client';

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/firebase/config';
import {
    collection,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
} from 'firebase/firestore';
import { getErrorBankEntries, updateErrorBankEntry, ErrorBankEntry } from '@/lib/firebase/progress';
import type { DrillType, DrillExercise } from '@/types';
import { useAuth } from '@/lib/firebase/auth';
import { buildClientAIContext } from '@/lib/ai/client-context';

// Re-export the ErrorBankEntry type for consumers of this hook
export type { ErrorBankEntry } from '@/lib/firebase/progress';

// Generated drill from errors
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

interface UseErrorBankReturn {
    // State
    errors: ErrorBankEntry[];
    errorsDueForReview: ErrorBankEntry[];
    loading: boolean;
    generating: boolean;
    errorMessage: string | null;

    // Stats
    totalErrors: number;
    dueCount: number;
    masteredCount: number;

    // Actions
    refreshErrors: () => Promise<void>;
    getErrorsByCategory: (category: string) => ErrorBankEntry[];
    generateErrorDrill: (options?: GenerateDrillOptions) => Promise<ErrorBasedDrill | null>;
    updateErrorAfterReview: (entryId: string, rating: 1 | 2 | 3 | 4) => Promise<void>;
    getWeakestCategories: () => { category: string; count: number }[];
}

interface GenerateDrillOptions {
    category?: string;
    maxItems?: number;
    difficulty?: 1 | 2 | 3 | 4 | 5;
}

export function useErrorBank(userId: string | undefined): UseErrorBankReturn {
    const { user, appUser } = useAuth();
    const [errors, setErrors] = useState<ErrorBankEntry[]>([]);
    const [errorsDueForReview, setErrorsDueForReview] = useState<ErrorBankEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Real-time subscription to error bank
    useEffect(() => {
        if (!userId) {
            setLoading(false);
            return;
        }

        setLoading(true);

        // Subscribe to all errors
        const errorBankRef = collection(db, 'error_bank');
        const allErrorsQuery = query(
            errorBankRef,
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(100)
        );

        const unsubscribe = onSnapshot(allErrorsQuery, (snapshot) => {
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

            setErrors(fetchedErrors);

            // Filter errors due for review
            const now = new Date();
            const dueErrors = fetchedErrors.filter(e => e.nextReview <= now);
            setErrorsDueForReview(dueErrors);

            setLoading(false);
        }, (error) => {
            console.error('Error subscribing to error bank:', error);
            setErrorMessage('Failed to load errors');
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);

    // Refresh errors manually
    const refreshErrors = useCallback(async () => {
        if (!userId) return;

        try {
            setLoading(true);
            const allErrors = await getErrorBankEntries(userId, false);
            const dueErrors = await getErrorBankEntries(userId, true);

            setErrors(allErrors);
            setErrorsDueForReview(dueErrors);
        } catch (error) {
            console.error('Error refreshing error bank:', error);
            setErrorMessage('Failed to refresh errors');
        } finally {
            setLoading(false);
        }
    }, [userId]);

    // Get errors by category
    const getErrorsByCategory = useCallback((category: string): ErrorBankEntry[] => {
        return errors.filter(e => e.errorType === category);
    }, [errors]);

    // Get weakest categories (most errors)
    const getWeakestCategories = useCallback((): { category: string; count: number }[] => {
        const categoryCounts: Record<string, number> = {};

        errors.forEach(e => {
            const cat = e.errorType;
            categoryCounts[cat] = (categoryCounts[cat] || 0) + e.reviewCount;
        });

        return Object.entries(categoryCounts)
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);
    }, [errors]);

    // Generate error-based drill via API
    const generateErrorDrill = useCallback(async (
        options: GenerateDrillOptions = {}
    ): Promise<ErrorBasedDrill | null> => {
        if (!userId) {
            setErrorMessage('User not authenticated');
            return null;
        }

        if (errorsDueForReview.length === 0 && errors.length === 0) {
            setErrorMessage('No errors in Error Bank to practice');
            return null;
        }

        setGenerating(true);
        setErrorMessage(null);

        try {
            if (!user) {
                setErrorMessage('User not authenticated');
                return null;
            }

            const token = await user.getIdToken();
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
                    aiContext: buildClientAIContext({
                        appUser,
                        courseId: appUser?.activeCourseId,
                        screenType: 'drill',
                    }),
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                setErrorMessage(data.message || data.error || 'Failed to generate drill');
                return null;
            }

            return data.drill as ErrorBasedDrill;
        } catch (error) {
            console.error('Error generating error drill:', error);
            setErrorMessage('Network error generating drill');
            return null;
        } finally {
            setGenerating(false);
        }
    }, [userId, user, appUser, errorsDueForReview.length, errors.length]);

    // Update error after review (SRS scheduling)
    const updateErrorAfterReview = useCallback(async (
        entryId: string,
        rating: 1 | 2 | 3 | 4
    ): Promise<void> => {
        try {
            await updateErrorBankEntry(entryId, rating);
        } catch (error) {
            console.error('Error updating error bank entry:', error);
            setErrorMessage('Failed to update review status');
        }
    }, []);

    // Calculate stats
    const totalErrors = errors.length;
    const dueCount = errorsDueForReview.length;
    const masteredCount = errors.filter(e => e.interval >= 21).length; // 21+ day interval = mastered

    return {
        errors,
        errorsDueForReview,
        loading,
        generating,
        errorMessage,
        totalErrors,
        dueCount,
        masteredCount,
        refreshErrors,
        getErrorsByCategory,
        generateErrorDrill,
        updateErrorAfterReview,
        getWeakestCategories,
    };
}

export default useErrorBank;
