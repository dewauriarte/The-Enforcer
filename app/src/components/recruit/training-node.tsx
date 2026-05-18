'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Zap, Target, Mic, Lock } from 'lucide-react';

export type TrainingItemType = 'drill' | 'quiz' | 'perform';

export interface TrainingNodeProps {
    id: string;
    title: string;
    type: TrainingItemType;
    subType?: string; // e.g. "fill_gap", "adaptive", "speaking"
    difficulty?: number;
    locked?: boolean;
    onClick?: () => void;
    size?: 'sm' | 'md' | 'lg';
}

const typeConfig: Record<TrainingItemType, {
    icon: typeof Zap;
    color: string;
    bg: string;
    border: string;
    glow: string;
    label: string;
}> = {
    drill: {
        icon: Zap,
        color: 'text-[#ffa500]',
        bg: 'bg-[#ffa500]/15',
        border: 'border-[#ffa500]',
        glow: 'shadow-[0_0_12px_rgba(255,165,0,0.25)]',
        label: 'DRILL',
    },
    quiz: {
        icon: Target,
        color: 'text-[#ff0033]',
        bg: 'bg-[#ff0033]/15',
        border: 'border-[#ff0033]',
        glow: 'shadow-[0_0_12px_rgba(255,0,51,0.25)]',
        label: 'QUIZ',
    },
    perform: {
        icon: Mic,
        color: 'text-[#9333ea]',
        bg: 'bg-[#9333ea]/15',
        border: 'border-[#9333ea]',
        glow: 'shadow-[0_0_12px_rgba(147,51,234,0.25)]',
        label: 'PERFORM',
    },
};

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

export const TrainingNode = memo(function TrainingNode({
    id,
    title,
    type,
    subType,
    difficulty,
    locked = false,
    onClick,
    size = 'md',
}: TrainingNodeProps) {
    const config = typeConfig[type];
    const Icon = config.icon;

    const handleClick = () => {
        if (locked || !onClick) return;
        onClick();
    };

    return (
        <div className="relative group">
            {/* Node circle */}
            <button
                onClick={handleClick}
                disabled={locked}
                className={cn(
                    'rounded-full border-2 flex items-center justify-center transition-all duration-300',
                    sizeClasses[size],
                    locked
                        ? 'bg-zinc-900/50 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-50'
                        : cn(config.bg, config.border, config.color, 'cursor-pointer hover:scale-105', config.glow)
                )}
                title={title}
            >
                {locked ? (
                    <Lock className={iconSizes[size]} />
                ) : (
                    <Icon className={iconSizes[size]} />
                )}
            </button>

            {/* Type label below node */}
            {!locked && (
                <div className="flex justify-center mt-1.5">
                    <span className={cn('text-[9px] font-mono font-bold tracking-wider', config.color)}>
                        {config.label}
                    </span>
                </div>
            )}

            {/* Difficulty dots */}
            {!locked && difficulty && (
                <div className="flex justify-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div
                            key={i}
                            className={cn(
                                'w-1.5 h-1.5 rounded-full',
                                i <= difficulty ? config.color.replace('text-', 'bg-') : 'bg-zinc-700'
                            )}
                        />
                    ))}
                </div>
            )}

            {/* Hover tooltip */}
            <div className={cn(
                'absolute left-1/2 -translate-x-1/2 -top-14 px-3 py-2',
                'bg-zinc-900 border border-zinc-700 rounded-lg',
                'text-xs text-white whitespace-nowrap max-w-[200px] truncate',
                'opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none',
                'z-10'
            )}>
                <div className="font-medium">{title}</div>
                {subType && (
                    <div className={cn('text-[10px] mt-0.5', config.color)}>
                        {subType.replace(/_/g, ' ').toUpperCase()}
                    </div>
                )}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-zinc-900 border-b border-r border-zinc-700 rotate-45 -mt-1" />
            </div>
        </div>
    );
});
