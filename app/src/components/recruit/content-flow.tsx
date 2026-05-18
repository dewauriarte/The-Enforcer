'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
    HelpCircle,
    Zap,
    Globe,
    Image as ImageIcon,
    Mic,
    Play,
    ChevronRight,
    AlertCircle,
    CheckCircle2,
    Lock,
    Gamepad2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { groupAssignmentsByPhase, getAssignmentsAfterPage } from '@/types/content-assignment';
import type {
    ContentAssignment,
    AssignableContentType,
    DisplayPhase,
    ContentPage,
} from '@/types';

// ============================================
// CONFIG
// ============================================

const CONTENT_TYPE_CONFIG: Record<AssignableContentType, {
    label: string;
    icon: typeof HelpCircle;
    color: string;
    bgColor: string;
    borderColor: string;
    actionLabel: string;
}> = {
    quiz: {
        label: 'Quiz',
        icon: HelpCircle,
        color: 'text-[#ff0033]',
        bgColor: 'bg-[#ff0033]/10',
        borderColor: 'border-[#ff0033]/30',
        actionLabel: 'INICIAR',
    },
    drill: {
        label: 'Drill',
        icon: Zap,
        color: 'text-[#ffa500]',
        bgColor: 'bg-[#ffa500]/10',
        borderColor: 'border-[#ffa500]/30',
        actionLabel: 'PRACTICAR',
    },
    resource: {
        label: 'Recurso',
        icon: Globe,
        color: 'text-[#00f3ff]',
        bgColor: 'bg-[#00f3ff]/10',
        borderColor: 'border-[#00f3ff]/30',
        actionLabel: 'VER',
    },
    media: {
        label: 'Media',
        icon: ImageIcon,
        color: 'text-pink-400',
        bgColor: 'bg-pink-400/10',
        borderColor: 'border-pink-400/30',
        actionLabel: 'VER',
    },
    perform_task: {
        label: 'Perform',
        icon: Mic,
        color: 'text-[#00f3ff]',
        bgColor: 'bg-[#00f3ff]/10',
        borderColor: 'border-[#00f3ff]/30',
        actionLabel: 'INICIAR',
    },
    minigame: {
        label: 'Minigame',
        icon: Gamepad2,
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-400/10',
        borderColor: 'border-emerald-400/30',
        actionLabel: 'JUGAR',
    },
};

const PHASE_CONFIG: Record<DisplayPhase, {
    label: string;
    icon: typeof AlertCircle;
    color: string;
    borderColor: string;
}> = {
    before: {
        label: 'Antes de comenzar',
        icon: AlertCircle,
        color: 'text-green-400',
        borderColor: 'border-green-500/20',
    },
    during: {
        label: 'Actividad',
        icon: Play,
        color: 'text-yellow-400',
        borderColor: 'border-yellow-500/20',
    },
    after: {
        label: 'Al finalizar',
        icon: CheckCircle2,
        color: 'text-red-400',
        borderColor: 'border-red-500/20',
    },
};

// ============================================
// TYPES
// ============================================

interface ContentFlowProps {
    assignments: ContentAssignment[];
    courseId: string;
    /** Current page index (for showing "during" assignments) */
    currentPage?: number;
    /** Whether to show all assignments or only those relevant to current page */
    showAll?: boolean;
}

// ============================================
// ASSIGNMENT CARD
// ============================================

interface AssignmentCardProps {
    assignment: ContentAssignment;
    courseId: string;
}

function AssignmentCard({ assignment, courseId }: AssignmentCardProps) {
    const config = CONTENT_TYPE_CONFIG[assignment.contentType];
    const Icon = config.icon;

    // Build the link based on content type
    const getLink = (): string | null => {
        switch (assignment.contentType) {
            case 'drill':
                return `/${courseId}/forge?drillId=${assignment.contentId}`;
            case 'quiz':
                return `/${courseId}/perform?quizId=${assignment.contentId}`;
            case 'perform_task':
                return `/${courseId}/perform?taskId=${assignment.contentId}`;
            case 'resource':
                // Resources are external links, handled differently
                return null;
            case 'media':
                // Media could be various types, link to a viewer or handled inline
                return null;
            default:
                return null;
        }
    };

    const link = getLink();

    const cardContent = (
        <Card className={cn(
            'transition-all group',
            'border-zinc-800 bg-zinc-900/50',
            link && 'hover:border-opacity-60 cursor-pointer',
            `hover:${config.borderColor}`,
        )}>
            <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-3">
                    {/* Icon */}
                    <div className={cn(
                        'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
                        config.bgColor,
                        'border',
                        config.borderColor,
                    )}>
                        <Icon className={cn('w-4 h-4', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn('text-[10px] font-bold tracking-wider uppercase', config.color)}>
                                {config.label}
                            </span>
                            {assignment.contentSubtype && (
                                <span className="text-[10px] text-zinc-500 px-1.5 py-0.5 bg-zinc-800 rounded">
                                    {assignment.contentSubtype}
                                </span>
                            )}
                            {assignment.isRequired && (
                                <Badge
                                    variant="outline"
                                    className="text-[9px] px-1 py-0 h-4 bg-red-500/10 text-red-400 border-red-500/30"
                                >
                                    Requerido
                                </Badge>
                            )}
                        </div>
                        <h4 className="text-sm font-medium text-zinc-100 mt-0.5 line-clamp-1">
                            {assignment.contentTitle}
                        </h4>
                    </div>

                    {/* Action */}
                    {link && (
                        <Button
                            size="sm"
                            className={cn(
                                'rounded-lg text-xs font-bold',
                                config.bgColor,
                                config.color,
                                'border',
                                config.borderColor,
                                `hover:opacity-80`,
                            )}
                        >
                            <Play className="w-3 h-3 mr-1" />
                            {config.actionLabel}
                        </Button>
                    )}

                    {!link && (
                        <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors flex-shrink-0" />
                    )}
                </div>
            </CardContent>
        </Card>
    );

    if (link) {
        return <Link href={link}>{cardContent}</Link>;
    }

    return cardContent;
}

// ============================================
// PHASE SECTION
// ============================================

interface PhaseSectionProps {
    phase: DisplayPhase;
    assignments: ContentAssignment[];
    courseId: string;
}

function PhaseSection({ phase, assignments, courseId }: PhaseSectionProps) {
    if (assignments.length === 0) return null;

    const config = PHASE_CONFIG[phase];
    const PhaseIcon = config.icon;

    return (
        <div className="space-y-2">
            <div className={cn(
                'flex items-center gap-2 py-2 px-1',
                'border-b',
                config.borderColor,
            )}>
                <PhaseIcon className={cn('w-4 h-4', config.color)} />
                <span className={cn('text-xs font-bold tracking-wider uppercase', config.color)}>
                    {config.label}
                </span>
                <span className="text-[10px] text-zinc-600 ml-auto">
                    {assignments.length} {assignments.length === 1 ? 'actividad' : 'actividades'}
                </span>
            </div>
            <div className="space-y-2">
                {assignments.map((assignment) => (
                    <AssignmentCard
                        key={assignment.id}
                        assignment={assignment}
                        courseId={courseId}
                    />
                ))}
            </div>
        </div>
    );
}

// ============================================
// MAIN COMPONENT: ContentFlow
// ============================================

/**
 * ContentFlow renders assigned content for a curriculum item (volume, chapter, or lesson).
 * 
 * It organizes assignments into three phases:
 * - **Before**: Shown before the content pages (pre-assessments, introductions)
 * - **During**: Intercalated between content pages
 * - **After**: Shown after the content pages (final exams, reviews)
 * 
 * Usage:
 * ```tsx
 * // Show "before" assignments section
 * <ContentFlow assignments={assignments} courseId={courseId} phase="before" />
 * 
 * // Show "during" assignments for a specific page
 * <ContentFlow assignments={assignments} courseId={courseId} phase="during" currentPage={2} />
 * 
 * // Show "after" assignments section
 * <ContentFlow assignments={assignments} courseId={courseId} phase="after" />
 * 
 * // Show all assignments
 * <ContentFlow assignments={assignments} courseId={courseId} showAll />
 * ```
 */
export function ContentFlow({
    assignments,
    courseId,
    currentPage,
    showAll = false,
}: ContentFlowProps) {
    const grouped = useMemo(() => groupAssignmentsByPhase(assignments), [assignments]);

    if (showAll) {
        const totalCount = assignments.length;
        if (totalCount === 0) return null;

        return (
            <div className="space-y-6">
                <PhaseSection phase="before" assignments={grouped.before} courseId={courseId} />
                <PhaseSection phase="during" assignments={grouped.during} courseId={courseId} />
                <PhaseSection phase="after" assignments={grouped.after} courseId={courseId} />
            </div>
        );
    }

    return null;
}

// ============================================
// INDIVIDUAL PHASE RENDERERS
// ============================================

interface ContentFlowPhaseProps {
    assignments: ContentAssignment[];
    courseId: string;
}

/**
 * Renders "before" phase assignments.
 * Place this component above the content pages.
 */
export function ContentFlowBefore({ assignments, courseId }: ContentFlowPhaseProps) {
    const grouped = useMemo(() => groupAssignmentsByPhase(assignments), [assignments]);
    if (grouped.before.length === 0) return null;

    return (
        <div className="mb-6">
            <PhaseSection phase="before" assignments={grouped.before} courseId={courseId} />
        </div>
    );
}

/**
 * Renders "during" phase assignments for a specific page.
 * Place this component after each content page.
 */
export function ContentFlowDuring({
    assignments,
    courseId,
    afterPage,
}: ContentFlowPhaseProps & { afterPage: number }) {
    const pageAssignments = useMemo(
        () => getAssignmentsAfterPage(assignments, afterPage),
        [assignments, afterPage],
    );

    if (pageAssignments.length === 0) return null;

    return (
        <div className="my-4 space-y-2">
            {pageAssignments.map((assignment) => (
                <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    courseId={courseId}
                />
            ))}
        </div>
    );
}

/**
 * Renders "after" phase assignments.
 * Place this component below the content pages.
 */
export function ContentFlowAfter({ assignments, courseId }: ContentFlowPhaseProps) {
    const grouped = useMemo(() => groupAssignmentsByPhase(assignments), [assignments]);
    if (grouped.after.length === 0) return null;

    return (
        <div className="mt-6">
            <PhaseSection phase="after" assignments={grouped.after} courseId={courseId} />
        </div>
    );
}
