'use client';

import { memo } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    CheckCircle,
    Lock,
    Star,
} from 'lucide-react';

export type NodeState = 'completed' | 'current' | 'unlocked' | 'locked';

export interface ModeProgress {
    acquire: boolean;
    forge: boolean;
    perform: boolean;
}

export interface LessonNodeProps {
    id: string;
    title: string;
    lessonNumber: number;
    state: NodeState;
    modeProgress: ModeProgress;
    onClick?: () => void;
    size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
};

const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
};

export const LessonNode = memo(function LessonNode({
    id,
    title,
    lessonNumber,
    state,
    modeProgress,
    onClick,
    size = 'md',
}: LessonNodeProps) {
    const router = useRouter();

    const handleClick = () => {
        if (state === 'locked') return;
        if (onClick) {
            onClick();
        } else {
            router.push(`/lesson/${id}`);
        }
    };

    // Calculate completion level
    const completedModes = [modeProgress.acquire, modeProgress.forge, modeProgress.perform].filter(Boolean).length;
    const isFullyComplete = completedModes === 3;

    // State-based styling
    const stateStyles = {
        completed: 'bg-[#00ff41]/20 border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/30',
        current: 'bg-[#00f3ff]/20 border-[#00f3ff] text-[#00f3ff] animate-pulse-glow hover:bg-[#00f3ff]/30',
        unlocked: 'bg-zinc-800/50 border-zinc-600 text-zinc-300 hover:bg-zinc-700/50 hover:border-[#00f3ff]',
        locked: 'bg-zinc-900/50 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-50',
    };

    return (
        <div className="relative group">
            {/* Main Circle Node */}
            <button
                onClick={handleClick}
                disabled={state === 'locked'}
                className={cn(
                    'rounded-full border-2 flex items-center justify-center transition-all duration-300',
                    'font-mono font-bold text-lg',
                    sizeClasses[size],
                    stateStyles[state],
                    state !== 'locked' && 'cursor-pointer'
                )}
                title={title}
            >
                {state === 'completed' && isFullyComplete ? (
                    <Star className={cn(iconSizes[size], 'fill-current')} />
                ) : state === 'completed' ? (
                    <CheckCircle className={iconSizes[size]} />
                ) : state === 'locked' ? (
                    <Lock className={iconSizes[size]} />
                ) : (
                    <span>{lessonNumber}</span>
                )}
            </button>

            {/* Mode Progress Indicators (below the node) */}
            {state !== 'locked' && (
                <div className="flex justify-center gap-1 mt-2">
                    <div
                        className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            modeProgress.acquire
                                ? 'bg-[#00f3ff]'
                                : 'bg-zinc-700 border border-zinc-600'
                        )}
                        title="ACQUIRE"
                    />
                    <div
                        className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            modeProgress.forge
                                ? 'bg-[#ffa500]'
                                : 'bg-zinc-700 border border-zinc-600'
                        )}
                        title="FORGE"
                    />
                    <div
                        className={cn(
                            'w-2 h-2 rounded-full transition-all',
                            modeProgress.perform
                                ? 'bg-[#ff0033]'
                                : 'bg-zinc-700 border border-zinc-600'
                        )}
                        title="PERFORM"
                    />
                </div>
            )}

            {/* Hover tooltip */}
            <div className={cn(
                'absolute left-1/2 -translate-x-1/2 -top-12 px-3 py-1.5',
                'bg-zinc-900 border border-zinc-700 rounded-lg',
                'text-xs text-white whitespace-nowrap',
                'opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none',
                'z-10'
            )}>
                {title}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-zinc-900 border-b border-r border-zinc-700 rotate-45 -mt-1" />
            </div>
        </div>
    );
});

// Chapter divider component
export interface ChapterDividerProps {
    chapterNumber: number;
    title: string;
    isCompleted?: boolean;
    completedCount?: number;
    totalCount?: number;
}

export const ChapterDivider = memo(function ChapterDivider({
    chapterNumber,
    title,
    isCompleted = false,
    completedCount,
    totalCount,
}: ChapterDividerProps) {
    return (
        <div className="flex items-center gap-4 py-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
            <div className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full border',
                isCompleted
                    ? 'bg-[#00ff41]/10 border-[#00ff41]/30 text-[#00ff41]'
                    : 'bg-zinc-900/50 border-zinc-700 text-zinc-400'
            )}>
                <span className="text-xs font-mono">CAPÍTULO {chapterNumber}</span>
                <span className="text-sm font-bold">{title}</span>
                {totalCount != null && totalCount > 0 && (
                    <span className={cn(
                        'text-[10px] font-mono',
                        isCompleted ? 'text-[#00ff41]/70' : 'text-zinc-500'
                    )}>
                        {completedCount}/{totalCount}
                    </span>
                )}
                {isCompleted && <CheckCircle className="w-4 h-4" />}
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
        </div>
    );
});

// Volume header component
export interface VolumeHeaderProps {
    volumeNumber: number;
    title: string;
    cefrStart: string;
    cefrEnd: string;
    isCompleted?: boolean;
    completedLessons?: number;
    totalLessons?: number;
}

export const VolumeHeader = memo(function VolumeHeader({
    volumeNumber,
    title,
    cefrStart,
    cefrEnd,
    isCompleted = false,
    completedLessons = 0,
    totalLessons = 0,
}: VolumeHeaderProps) {
    const progressPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return (
        <div className={cn(
            'relative p-6 rounded-lg border mb-8',
            isCompleted
                ? 'bg-[#00ff41]/5 border-[#00ff41]/30'
                : 'bg-zinc-900/30 border-zinc-800'
        )}>
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <span className={cn(
                            'px-2 py-0.5 text-xs font-mono rounded',
                            isCompleted
                                ? 'bg-[#00ff41]/20 text-[#00ff41]'
                                : 'bg-[#00f3ff]/20 text-[#00f3ff]'
                        )}>
                            VOLUMEN {volumeNumber}
                        </span>
                        <span className="text-xs text-zinc-500">
                            {cefrStart} → {cefrEnd}
                        </span>
                    </div>
                    <h2 className="text-xl font-bold text-white">{title}</h2>
                </div>
                {isCompleted && (
                    <div className="flex items-center gap-2 text-[#00ff41]">
                        <CheckCircle className="w-6 h-6" />
                        <span className="text-sm font-mono">COMPLETADO</span>
                    </div>
                )}
            </div>

            {/* Volume progress bar */}
            {totalLessons > 0 && (
                <div className="mt-4 pt-3 border-t border-zinc-800/50">
                    <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className={cn(
                                    'h-full rounded-full transition-all duration-500',
                                    isCompleted ? 'bg-[#00ff41]' : 'bg-[#00f3ff]'
                                )}
                                style={{ width: `${progressPct}%` }}
                            />
                        </div>
                        <span className={cn(
                            'text-[10px] font-mono whitespace-nowrap',
                            isCompleted ? 'text-[#00ff41]' : 'text-zinc-500'
                        )}>
                            {completedLessons}/{totalLessons}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
});

// CSS for pulse glow animation (add to globals.css)
// @keyframes pulse-glow {
//   0%, 100% { box-shadow: 0 0 0 0 rgba(0, 243, 255, 0.4); }
//   50% { box-shadow: 0 0 20px 5px rgba(0, 243, 255, 0.2); }
// }
// .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
