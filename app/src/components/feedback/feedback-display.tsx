'use client';

import type { AIFeedback } from '@/types';

interface FeedbackDisplayProps {
    feedback: AIFeedback;
    compact?: boolean;
    className?: string;
}

/**
 * Compact inline feedback display for embedding in drill/session views.
 * Shows error count, top errors, and overall score at a glance.
 */
export function FeedbackDisplay({ feedback, compact, className }: FeedbackDisplayProps) {
    const { assessment, errors, verdict } = feedback;
    const errorCount = errors?.length || 0;

    if (compact) {
        return (
            <div className={`flex items-center gap-3 font-mono text-xs ${className || ''}`}>
                {assessment && (
                    <span
                        className="font-bold"
                        style={{
                            color: assessment.overallRating >= 4 ? '#00ff41'
                                : assessment.overallRating >= 2 ? '#ffa500'
                                : '#ff0033'
                        }}
                    >
                        {assessment.overallRating}/5
                    </span>
                )}
                {errorCount > 0 && (
                    <span className="text-[#ff0033]">
                        {errorCount} error{errorCount !== 1 ? 's' : ''}
                    </span>
                )}
                {errorCount === 0 && (
                    <span className="text-[#00ff41]">Clean</span>
                )}
            </div>
        );
    }

    return (
        <div className={`font-mono space-y-2 ${className || ''}`}>
            {/* Score + error summary row */}
            <div className="flex items-center gap-4 text-xs">
                {assessment && (
                    <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Score:</span>
                        <span
                            className="font-bold"
                            style={{
                                color: assessment.overallRating >= 4 ? '#00ff41'
                                    : assessment.overallRating >= 2 ? '#ffa500'
                                    : '#ff0033'
                            }}
                        >
                            {assessment.overallRating}/5
                        </span>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-500">Fluency: {assessment.fluencyScore}/10</span>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-500">Accuracy: {assessment.accuracyScore}/10</span>
                    </div>
                )}
            </div>

            {/* Error pills */}
            {errors && errors.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {errors.slice(0, 5).map((error, i) => (
                        <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-sm bg-[#ff0033]/10 text-[#ff0033] border border-[#ff0033]/20"
                        >
                            <span className="font-bold">S{error.severity}</span>
                            <span className="text-zinc-400">{error.category}</span>
                        </span>
                    ))}
                    {errors.length > 5 && (
                        <span className="text-xs text-zinc-500">+{errors.length - 5} more</span>
                    )}
                </div>
            )}

            {/* Verdict */}
            {verdict && (
                <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                    {verdict}
                </p>
            )}
        </div>
    );
}
