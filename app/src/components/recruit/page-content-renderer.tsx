'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { HtmlContentRenderer } from '@/components/ui/html-content-renderer';
import { Check, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageContentRendererProps {
    content: string;
    pageIndex: number;
    onInteractionChange?: (interaction: {
        scrolledToBottom: boolean;
        timeSpent: number;
    }) => void;
    className?: string;
}

/**
 * PageContentRenderer - Renders HTML content for a single page
 * 
 * Features:
 * - Renders TipTap HTML content with HtmlContentRenderer
 * - Detects scroll to bottom using IntersectionObserver
 * - Tracks time spent on page
 * - Emits interaction events for progress tracking
 */
export function PageContentRenderer({
    content,
    pageIndex,
    onInteractionChange,
    className,
}: PageContentRendererProps) {
    const [scrolledToBottom, setScrolledToBottom] = useState(false);
    const [timeSpent, setTimeSpent] = useState(0);
    const contentEndRef = useRef<HTMLDivElement>(null);
    const startTimeRef = useRef<number>(Date.now());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Track time spent on page
    useEffect(() => {
        // Reset timer when page changes
        startTimeRef.current = Date.now();
        setTimeSpent(0);
        setScrolledToBottom(false);

        // Update time every second
        intervalRef.current = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
            setTimeSpent(elapsed);
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [pageIndex]);

    // Emit interaction changes
    useEffect(() => {
        if (onInteractionChange) {
            onInteractionChange({
                scrolledToBottom,
                timeSpent,
            });
        }
    }, [scrolledToBottom, timeSpent, onInteractionChange]);

    // Detect scroll to bottom with IntersectionObserver
    useEffect(() => {
        const element = contentEndRef.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !scrolledToBottom) {
                        setScrolledToBottom(true);
                    }
                });
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 1.0, // Element must be fully visible
            }
        );

        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [scrolledToBottom]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={cn('relative', className)}>
            {/* Content */}
            <div className="prose-container min-h-[400px]">
                <HtmlContentRenderer content={content} className="px-1" />
                
                {/* Scroll detector element at the bottom */}
                <div
                    ref={contentEndRef}
                    className="h-4 w-full"
                    aria-hidden="true"
                />
            </div>

            {/* Interaction status indicator (sticky at bottom) */}
            <div className="sticky bottom-0 left-0 right-0 mt-8 mb-4">
                <div className="bg-zinc-900/95 backdrop-blur-sm border border-zinc-800 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Scroll status */}
                        <div className="flex items-center gap-3">
                            <div
                                className={cn(
                                    'flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all',
                                    scrolledToBottom
                                        ? 'bg-[#00ff41]/10 border-[#00ff41] text-[#00ff41]'
                                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                                )}
                            >
                                {scrolledToBottom ? (
                                    <Check className="h-4 w-4" strokeWidth={3} />
                                ) : (
                                    <div className="h-2 w-2 rounded-full bg-zinc-600" />
                                )}
                            </div>
                            <div>
                                <p className="text-xs font-mono text-zinc-400">
                                    Scroll to bottom
                                </p>
                                <p
                                    className={cn(
                                        'text-sm font-mono font-semibold',
                                        scrolledToBottom ? 'text-[#00ff41]' : 'text-zinc-500'
                                    )}
                                >
                                    {scrolledToBottom ? 'Complete' : 'In progress'}
                                </p>
                            </div>
                        </div>

                        {/* Time spent */}
                        <div className="flex items-center gap-3">
                            <div
                                className={cn(
                                    'flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all',
                                    timeSpent >= 30
                                        ? 'bg-[#00ff41]/10 border-[#00ff41] text-[#00ff41]'
                                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                                )}
                            >
                                {timeSpent >= 30 ? (
                                    <Check className="h-4 w-4" strokeWidth={3} />
                                ) : (
                                    <Clock className="h-4 w-4" />
                                )}
                            </div>
                            <div>
                                <p className="text-xs font-mono text-zinc-400">
                                    Time spent (min: 0:30)
                                </p>
                                <p
                                    className={cn(
                                        'text-sm font-mono font-semibold',
                                        timeSpent >= 30 ? 'text-[#00ff41]' : 'text-zinc-500'
                                    )}
                                >
                                    {formatTime(timeSpent)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Progress message */}
                    {scrolledToBottom && timeSpent >= 30 && (
                        <div className="mt-4 p-3 bg-[#00ff41]/10 border border-[#00ff41]/30 rounded-md">
                            <p className="text-xs font-mono text-[#00ff41] text-center">
                                ✓ Requirements met! You can mark this page as complete.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
