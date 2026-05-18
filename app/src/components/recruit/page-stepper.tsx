'use client';

import { Check, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ContentPage } from '@/types';

interface PageStepperProps {
    pages: ContentPage[];
    currentPage: number;
    completedPages: number[];
    onPageClick?: (pageIndex: number) => void;
    className?: string;
}

/**
 * PageStepper - Horizontal timeline stepper for paginated content
 * 
 * Visual representation of pages with states:
 * - Completed (green checkmark)
 * - Current (cyan highlight)
 * - Locked (gray lock icon)
 * 
 * Users can click on completed pages to navigate back
 */
export function PageStepper({
    pages,
    currentPage,
    completedPages,
    onPageClick,
    className,
}: PageStepperProps) {
    const totalPages = pages.length;
    const completionPercentage = Math.round((completedPages.length / totalPages) * 100);

    return (
        <div className={cn('space-y-4', className)}>
            {/* Progress bar */}
            <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">
                        Page {currentPage + 1} of {totalPages}
                    </span>
                    <span className="text-[#00ff41] font-mono">
                        {completionPercentage}% complete
                    </span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-[#00ff41] to-[#00f3ff] transition-all duration-500"
                        style={{ width: `${completionPercentage}%` }}
                    />
                </div>
            </div>

            {/* Stepper timeline */}
            <div className="relative">
                {/* Background line */}
                <div className="absolute top-6 left-0 right-0 h-0.5 bg-zinc-800" />
                
                {/* Progress line (completed portion) */}
                <div
                    className="absolute top-6 left-0 h-0.5 bg-[#00ff41] transition-all duration-500"
                    style={{
                        width: `${(completedPages.length / Math.max(1, totalPages - 1)) * 100}%`,
                    }}
                />

                {/* Steps */}
                <div className="relative flex justify-between">
                    {pages.map((page, index) => {
                        const isCompleted = completedPages.includes(index);
                        const isCurrent = index === currentPage;
                        const isLocked = !isCompleted && index > currentPage;
                        const canClick = isCompleted || index <= currentPage;

                        return (
                            <div
                                key={page.id}
                                className="flex flex-col items-center gap-2"
                                style={{ flex: 1 }}
                            >
                                {/* Step circle */}
                                <button
                                    onClick={() => {
                                        if (canClick && onPageClick) {
                                            onPageClick(index);
                                        }
                                    }}
                                    disabled={!canClick}
                                    className={cn(
                                        'relative z-10 w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300',
                                        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950',
                                        isCompleted && 'bg-[#00ff41]/10 border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/20',
                                        isCurrent && !isCompleted && 'bg-[#00f3ff]/10 border-[#00f3ff] text-[#00f3ff] animate-pulse',
                                        isLocked && 'bg-zinc-900 border-zinc-700 text-zinc-600 cursor-not-allowed',
                                        canClick && !isCurrent && 'cursor-pointer',
                                        !canClick && 'cursor-not-allowed'
                                    )}
                                    aria-label={`${page.label}${isCompleted ? ' (completed)' : ''}${isCurrent ? ' (current)' : ''}${isLocked ? ' (locked)' : ''}`}
                                >
                                    {isCompleted && <Check className="h-5 w-5" strokeWidth={3} />}
                                    {isCurrent && !isCompleted && (
                                        <div className="h-3 w-3 rounded-full bg-[#00f3ff]" />
                                    )}
                                    {isLocked && <Lock className="h-5 w-5" />}
                                    {!isCompleted && !isCurrent && !isLocked && (
                                        <span className="text-sm font-mono">{index + 1}</span>
                                    )}
                                </button>

                                {/* Step label */}
                                <div className="text-center max-w-[100px]">
                                    <p
                                        className={cn(
                                            'text-xs font-mono truncate',
                                            isCompleted && 'text-[#00ff41]',
                                            isCurrent && !isCompleted && 'text-[#00f3ff] font-semibold',
                                            isLocked && 'text-zinc-600',
                                            !isCompleted && !isCurrent && !isLocked && 'text-zinc-400'
                                        )}
                                        title={page.label}
                                    >
                                        {page.label}
                                    </p>
                                    {page.estimatedMinutes && (
                                        <p className="text-[10px] text-zinc-500 mt-0.5">
                                            {page.estimatedMinutes} min
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Mobile-friendly compact view (optional, shown on small screens) */}
            <div className="md:hidden flex items-center justify-center gap-1.5 py-2">
                {pages.map((page, index) => {
                    const isCompleted = completedPages.includes(index);
                    const isCurrent = index === currentPage;
                    const isLocked = !isCompleted && index > currentPage;

                    return (
                        <div
                            key={page.id}
                            className={cn(
                                'h-2 rounded-full transition-all duration-300',
                                isCompleted && 'bg-[#00ff41] w-8',
                                isCurrent && 'bg-[#00f3ff] w-12',
                                isLocked && 'bg-zinc-700 w-6',
                                !isCompleted && !isCurrent && !isLocked && 'bg-zinc-600 w-6'
                            )}
                            title={page.label}
                        />
                    );
                })}
            </div>
        </div>
    );
}
