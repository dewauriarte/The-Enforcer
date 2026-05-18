'use client';

import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageStepper } from './page-stepper';
import { PageContentRenderer } from './page-content-renderer';
import { ContentFlowBefore, ContentFlowDuring, ContentFlowAfter } from './content-flow';
import { cn } from '@/lib/utils';
import { ContentPage, ContentAssignment } from '@/types';
import { toast } from 'sonner';

interface ContentPaginationProps {
    pages: ContentPage[];
    currentPage: number;
    completedPages: number[];
    onPageChange: (pageIndex: number) => Promise<void>;
    onMarkComplete: () => Promise<{
        success: boolean;
        reason?: string;
        isFullyCompleted?: boolean;
    }>;
    onInteractionUpdate: (interaction: {
        scrolledToBottom: boolean;
        timeSpent: number;
    }) => void;
    isLoading?: boolean;
    className?: string;
    /** Content assignments to render within the paginated flow */
    assignments?: ContentAssignment[];
    /** Course ID for building assignment links */
    courseId?: string;
}

/**
 * ContentPagination - Main orchestrator component for paginated content
 * 
 * Combines:
 * - PageStepper: Timeline navigation
 * - PageContentRenderer: Content display with tracking
 * - Navigation buttons: Previous/Next with validation
 */
export function ContentPagination({
    pages,
    currentPage,
    completedPages,
    onPageChange,
    onMarkComplete,
    onInteractionUpdate,
    isLoading = false,
    className,
    assignments,
    courseId,
}: ContentPaginationProps) {
    const [isMarkingComplete, setIsMarkingComplete] = useState(false);
    const [pageInteraction, setPageInteraction] = useState({
        scrolledToBottom: false,
        timeSpent: 0,
    });

    const totalPages = pages.length;
    const isFirstPage = currentPage === 0;
    const isLastPage = currentPage === totalPages - 1;
    const isCurrentPageCompleted = completedPages.includes(currentPage);
    const canMarkComplete = pageInteraction.scrolledToBottom && pageInteraction.timeSpent >= 30;
    const allPagesCompleted = completedPages.length === totalPages;

    // Handle interaction updates from PageContentRenderer
    const handleInteractionChange = useCallback((interaction: {
        scrolledToBottom: boolean;
        timeSpent: number;
    }) => {
        setPageInteraction(interaction);
        onInteractionUpdate(interaction);
    }, [onInteractionUpdate]);

    // Navigate to previous page
    const handlePrevious = async () => {
        if (isFirstPage || isLoading) return;
        try {
            await onPageChange(currentPage - 1);
        } catch (error) {
            console.error('Failed to navigate to previous page:', error);
            toast.error('Failed to navigate to previous page');
        }
    };

    // Navigate to next page (if allowed)
    const handleNext = async () => {
        if (isLastPage || isLoading) return;

        // Check if current page is completed
        if (!isCurrentPageCompleted) {
            toast.error('Please complete the current page before advancing');
            return;
        }

        try {
            await onPageChange(currentPage + 1);
        } catch (error) {
            console.error('Failed to navigate to next page:', error);
            toast.error('Failed to navigate to next page');
        }
    };

    // Mark current page as complete
    const handleMarkComplete = async () => {
        if (isMarkingComplete) return;

        setIsMarkingComplete(true);
        try {
            const result = await onMarkComplete();
            
            if (result.success) {
                toast.success('Page marked as complete!');
                
                // If all pages are completed, show celebration
                if (result.isFullyCompleted) {
                    toast.success('🎉 Congratulations! You have completed all pages!', {
                        duration: 5000,
                    });
                }
            } else {
                toast.error(result.reason || 'Failed to mark page as complete');
            }
        } catch (error) {
            console.error('Failed to mark page as complete:', error);
            toast.error('Failed to mark page as complete');
        } finally {
            setIsMarkingComplete(false);
        }
    };

    // Navigate to a specific page (clicking on stepper)
    const handlePageClick = async (pageIndex: number) => {
        if (pageIndex === currentPage || isLoading) return;

        // Allow clicking on completed pages or current page
        const canNavigate = completedPages.includes(pageIndex) || pageIndex <= currentPage;
        
        if (!canNavigate) {
            toast.error('Complete previous pages to unlock this page');
            return;
        }

        try {
            await onPageChange(pageIndex);
        } catch (error) {
            console.error('Failed to navigate to page:', error);
            toast.error('Failed to navigate to page');
        }
    };

    if (pages.length === 0) {
        return (
            <div className={cn('flex items-center justify-center py-16', className)}>
                <p className="text-zinc-500 font-mono text-sm">No pages available</p>
            </div>
        );
    }

    const currentPageData = pages[currentPage];
    const hasAssignments = assignments && assignments.length > 0 && courseId;

    return (
        <div className={cn('space-y-8', className)}>
            {/* "Before" assignments - shown above the stepper */}
            {hasAssignments && (
                <ContentFlowBefore assignments={assignments} courseId={courseId} />
            )}

            {/* Stepper navigation */}
            <PageStepper
                pages={pages}
                currentPage={currentPage}
                completedPages={completedPages}
                onPageClick={handlePageClick}
            />

            {/* Content renderer */}
            <PageContentRenderer
                content={currentPageData.content}
                pageIndex={currentPage}
                onInteractionChange={handleInteractionChange}
            />

            {/* "During" assignments - shown after the current page content */}
            {hasAssignments && (
                <ContentFlowDuring
                    assignments={assignments}
                    courseId={courseId}
                    afterPage={currentPage}
                />
            )}

            {/* Bottom navigation */}
            <div className="sticky bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-sm border-t border-zinc-800 py-4">
                <div className="flex items-center justify-between gap-4">
                    {/* Previous button */}
                    <Button
                        variant="outline"
                        onClick={handlePrevious}
                        disabled={isFirstPage || isLoading}
                        className={cn(
                            'min-w-[120px]',
                            'border-zinc-700 hover:bg-zinc-800',
                            'disabled:opacity-50 disabled:cursor-not-allowed'
                        )}
                    >
                        <ChevronLeft className="h-4 w-4 mr-2" />
                        Previous
                    </Button>

                    {/* Center: Mark complete button (only if not completed) */}
                    {!isCurrentPageCompleted && (
                        <Button
                            onClick={handleMarkComplete}
                            disabled={!canMarkComplete || isMarkingComplete || isLoading}
                            className={cn(
                                'flex-1 max-w-md',
                                'bg-[#00ff41] hover:bg-[#00ff41]/90 text-black font-semibold',
                                'disabled:opacity-50 disabled:cursor-not-allowed'
                            )}
                        >
                            {isMarkingComplete ? (
                                <>Processing...</>
                            ) : (
                                <>
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    {isLastPage ? 'Complete & Finish' : 'Mark Complete & Next'}
                                </>
                            )}
                        </Button>
                    )}

                    {/* Center: Status message if completed */}
                    {isCurrentPageCompleted && (
                        <div className="flex-1 max-w-md flex items-center justify-center gap-2 text-[#00ff41] font-mono text-sm">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Page completed</span>
                        </div>
                    )}

                    {/* Next button */}
                    <Button
                        variant="outline"
                        onClick={handleNext}
                        disabled={isLastPage || isLoading || !isCurrentPageCompleted}
                        className={cn(
                            'min-w-[120px]',
                            'border-zinc-700 hover:bg-zinc-800',
                            'disabled:opacity-50 disabled:cursor-not-allowed'
                        )}
                    >
                        Next
                        <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                </div>

                {/* Completion message for all pages */}
                {allPagesCompleted && (
                    <div className="mt-4 p-4 bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-lg">
                        <p className="text-center text-[#00ff41] font-mono text-sm">
                            🎉 Congratulations! You have completed all {totalPages} pages.
                        </p>
                    </div>
                )}
            </div>

            {/* "After" assignments - shown below the navigation */}
            {hasAssignments && (
                <ContentFlowAfter assignments={assignments} courseId={courseId} />
            )}
        </div>
    );
}
