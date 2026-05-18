import { useState, useEffect, useCallback, useRef } from 'react';
import { ContentPage, ContentPageProgress } from '@/types';
import {
    getContentPageProgress,
    initializeContentPageProgress,
    updatePageInteraction,
    setCurrentPage,
    markPageComplete,
    markContentFullyCompleted,
    canAdvanceToNextPage,
} from '@/lib/firebase/content-progress';
import { toast } from 'sonner';

interface UseContentPaginationOptions {
    userId: string;
    contentType: 'volume' | 'chapter' | 'lesson';
    contentId: string;
    pages: ContentPage[];
    minTimeSeconds?: number; // Default: 30 seconds
    autoSaveInterval?: number; // Default: 30000ms (30 seconds)
}

interface UseContentPaginationReturn {
    // State
    currentPage: number;
    completedPages: number[];
    isLoading: boolean;
    progress: ContentPageProgress | null;
    
    // Actions
    goToPage: (pageIndex: number) => Promise<void>;
    markComplete: () => Promise<{
        success: boolean;
        reason?: string;
        isFullyCompleted?: boolean;
    }>;
    updateInteraction: (interaction: {
        scrolledToBottom: boolean;
        timeSpent: number;
    }) => void;
    
    // Computed
    isFullyCompleted: boolean;
    completionPercentage: number;
}

/**
 * useContentPagination - Custom hook for managing paginated content
 * 
 * Features:
 * - Load progress from Firebase
 * - Navigate between pages with validation
 * - Track scroll and time interactions
 * - Auto-save progress every 30 seconds
 * - Mark pages as complete
 * - Mark entire content as fully completed
 */
export function useContentPagination({
    userId,
    contentType,
    contentId,
    pages,
    minTimeSeconds = 30,
    autoSaveInterval = 30000,
}: UseContentPaginationOptions): UseContentPaginationReturn {
    const [progress, setProgress] = useState<ContentPageProgress | null>(null);
    const [currentPage, setCurrentPageState] = useState(0);
    const [completedPages, setCompletedPages] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Track current interaction state for auto-save
    const currentInteractionRef = useRef<{
        scrolledToBottom: boolean;
        timeSpent: number;
    }>({
        scrolledToBottom: false,
        timeSpent: 0,
    });

    const totalPages = pages.length;

    // Load progress from Firebase on mount
    useEffect(() => {
        async function loadProgress() {
            try {
                setIsLoading(true);
                
                // Get or initialize progress
                let progressData = await getContentPageProgress(userId, contentType, contentId);
                
                if (!progressData) {
                    progressData = await initializeContentPageProgress(userId, contentType, contentId);
                }

                setProgress(progressData);
                setCurrentPageState(progressData.currentPage);
                setCompletedPages(progressData.completedPages);
            } catch (error) {
                console.error('Failed to load content progress:', error);
                toast.error('Failed to load progress');
            } finally {
                setIsLoading(false);
            }
        }

        loadProgress();
    }, [userId, contentType, contentId]);

    // Auto-save interaction data periodically
    useEffect(() => {
        if (!userId || !contentId || totalPages === 0) return;

        const intervalId = setInterval(async () => {
            const interaction = currentInteractionRef.current;
            
            // Only save if there's meaningful interaction
            if (interaction.timeSpent > 0) {
                try {
                    await updatePageInteraction(
                        userId,
                        contentType,
                        contentId,
                        currentPage,
                        interaction
                    );
                } catch (error) {
                    console.error('Failed to auto-save interaction:', error);
                }
            }
        }, autoSaveInterval);

        return () => clearInterval(intervalId);
    }, [userId, contentType, contentId, currentPage, totalPages, autoSaveInterval]);

    // Update interaction state (called by PageContentRenderer)
    const updateInteraction = useCallback((interaction: {
        scrolledToBottom: boolean;
        timeSpent: number;
    }) => {
        currentInteractionRef.current = interaction;
    }, []);

    // Navigate to a specific page
    const goToPage = useCallback(async (pageIndex: number) => {
        if (pageIndex < 0 || pageIndex >= totalPages) {
            throw new Error('Invalid page index');
        }

        try {
            setIsLoading(true);

            // Validate navigation
            const { canAdvance, reason } = await canAdvanceToNextPage(
                userId,
                contentType,
                contentId,
                currentPage,
                pageIndex
            );

            if (!canAdvance) {
                toast.error(reason || 'Cannot navigate to this page');
                return;
            }

            // Save current interaction before changing page
            const currentInteraction = currentInteractionRef.current;
            if (currentInteraction.timeSpent > 0) {
                await updatePageInteraction(
                    userId,
                    contentType,
                    contentId,
                    currentPage,
                    currentInteraction
                );
            }

            // Update current page in Firebase
            await setCurrentPage(userId, contentType, contentId, pageIndex);

            // Update local state
            setCurrentPageState(pageIndex);

            // Reset interaction ref for new page
            currentInteractionRef.current = {
                scrolledToBottom: false,
                timeSpent: 0,
            };

            // Reload progress
            const updatedProgress = await getContentPageProgress(userId, contentType, contentId);
            if (updatedProgress) {
                setProgress(updatedProgress);
            }
        } catch (error) {
            console.error('Failed to navigate to page:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [userId, contentType, contentId, currentPage, totalPages]);

    // Mark current page as complete
    const markComplete = useCallback(async () => {
        try {
            setIsLoading(true);

            // Save final interaction data
            const interaction = currentInteractionRef.current;
            await updatePageInteraction(
                userId,
                contentType,
                contentId,
                currentPage,
                interaction
            );

            // Mark page as complete
            const result = await markPageComplete(
                userId,
                contentType,
                contentId,
                currentPage,
                minTimeSeconds
            );

            if (!result.success) {
                return result;
            }

            // Reload progress
            const updatedProgress = await getContentPageProgress(userId, contentType, contentId);
            if (updatedProgress) {
                setProgress(updatedProgress);
                setCompletedPages(updatedProgress.completedPages);

                // Check if all pages are completed
                const allCompleted = updatedProgress.completedPages.length === totalPages;
                
                if (allCompleted && !updatedProgress.isFullyCompleted) {
                    // Mark entire content as fully completed
                    await markContentFullyCompleted(userId, contentType, contentId, totalPages);
                    
                    // Reload progress again
                    const finalProgress = await getContentPageProgress(userId, contentType, contentId);
                    if (finalProgress) {
                        setProgress(finalProgress);
                    }

                    return {
                        success: true,
                        isFullyCompleted: true,
                    };
                }
            }

            return {
                success: true,
                isFullyCompleted: false,
            };
        } catch (error) {
            console.error('Failed to mark page as complete:', error);
            return {
                success: false,
                reason: 'Failed to mark page as complete',
            };
        } finally {
            setIsLoading(false);
        }
    }, [userId, contentType, contentId, currentPage, minTimeSeconds, totalPages]);

    // Computed values
    const isFullyCompleted = progress?.isFullyCompleted ?? false;
    const completionPercentage = totalPages > 0
        ? Math.round((completedPages.length / totalPages) * 100)
        : 0;

    return {
        // State
        currentPage,
        completedPages,
        isLoading,
        progress,
        
        // Actions
        goToPage,
        markComplete,
        updateInteraction,
        
        // Computed
        isFullyCompleted,
        completionPercentage,
    };
}
