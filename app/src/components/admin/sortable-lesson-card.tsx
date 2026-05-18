'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreHorizontal, Pencil, Copy, Trash2, ChevronRight, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Lesson, SessionMode } from '@/types';

interface SortableLessonCardProps {
    id: string;
    lesson: Lesson;
    onDelete: (lesson: Lesson) => void;
}

const getModeColor = (mode: SessionMode) => {
    switch (mode) {
        case 'ACQUIRE': return 'text-blue-400 bg-blue-400/10';
        case 'FORGE': return 'text-yellow-400 bg-yellow-400/10';
        case 'PERFORM': return 'text-terminal-red bg-terminal-red/10';
    }
};

export function SortableLessonCard({
    id,
    lesson,
    onDelete
}: SortableLessonCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 2 : 1,
        position: 'relative' as const,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <Card
                className={cn(
                    "transition-colors group",
                    isDragging ? "border-purple-400 shadow-lg opacity-80" : "hover:border-purple-400/50"
                )}
            >
                <CardContent className="p-3 sm:p-4 flex items-start gap-3">
                    {/* Drag Handle */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="mt-1 text-muted-foreground/50 hover:text-foreground cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
                    >
                        <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Content */}
                    <Link
                        href={`/admin/curriculum/lessons/${lesson.id}`}
                        className="flex-1 min-w-0 flex flex-col gap-2"
                        onClick={(e) => {
                            // Prevent navigation if dragging
                            if (isDragging) e.preventDefault();
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <div className={cn(
                                "w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                                getModeColor(lesson.mode)
                            )}>
                                <span className="font-mono text-base sm:text-lg font-bold">
                                    {lesson.lessonNumber}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-mono font-medium text-sm sm:text-base leading-tight break-words">
                                    {lesson.title}
                                </h3>
                                <p className="font-mono text-xs text-muted-foreground mt-1 leading-tight line-clamp-2">
                                    {lesson.description || 'No description'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-[calc(2rem+0.75rem)] sm:pl-[calc(2.5rem+0.75rem)]">
                            <Badge
                                variant="outline"
                                className={cn('font-mono text-[10px] h-5 px-1.5', getModeColor(lesson.mode))}
                            >
                                {lesson.mode}
                            </Badge>
                            {lesson.estimatedMinutes && (
                                <Badge variant="secondary" className="font-mono text-[10px] h-5 px-1.5">
                                    {lesson.estimatedMinutes} min
                                </Badge>
                            )}
                            <Badge
                                variant="outline"
                                className={cn(
                                    'font-mono text-[10px] h-5 px-1.5',
                                    lesson.status === 'published' && 'text-terminal-green',
                                    lesson.status === 'draft' && 'text-yellow-400'
                                )}
                            >
                                {lesson.status}
                            </Badge>
                        </div>
                    </Link>

                    {/* Actions */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-1 shrink-0">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/curriculum/lessons/${lesson.id}`}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Copy className="mr-2 h-4 w-4" />
                                <span className="mr-2">Duplicate</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => onDelete(lesson)}
                                className="text-terminal-red focus:text-terminal-red"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </CardContent>
            </Card>
        </div>
    );
}
