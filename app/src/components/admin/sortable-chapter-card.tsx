'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreVertical, Pencil, Copy, Trash2, Eye, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Chapter } from '@/types';

interface SortableChapterCardProps {
    id: string;
    chapter: Chapter;
    lessonCount: number;
    onEdit?: (chapter: Chapter) => void;
    onDelete: (chapter: Chapter) => void;
    onPreview?: (chapter: Chapter) => void;
}

export function SortableChapterCard({
    id,
    chapter,
    lessonCount,
    onEdit,
    onDelete,
    onPreview
}: SortableChapterCardProps) {
    const router = useRouter();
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

    const handleNavigate = () => {
        router.push(`/admin/curriculum/chapters/${chapter.id}`);
    };

    return (
        <div ref={setNodeRef} style={style}>
            <Card
                className={cn(
                    "transition-colors cursor-pointer group",
                    isDragging ? "border-terminal-cyan shadow-lg opacity-80" : "hover:border-terminal-cyan/50"
                )}
                onClick={handleNavigate}
            >
                <CardContent className="p-3 sm:p-4 flex items-start gap-3">
                    {/* Drag Handle */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="mt-1 text-muted-foreground/50 hover:text-foreground cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="font-mono text-base sm:text-lg font-bold text-yellow-400 select-none">
                                    {chapter.chapterNumber}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-mono font-medium text-sm sm:text-base leading-tight break-words select-none">
                                    {chapter.title}
                                </h3>
                                <p className="font-mono text-xs text-muted-foreground mt-1 leading-tight line-clamp-2 select-none">
                                    {chapter.description || 'No description'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-[calc(2rem+0.75rem)] sm:pl-[calc(2.5rem+0.75rem)]">
                            <Badge variant="outline" className="font-mono text-[10px] h-5 px-1.5 select-none">
                                {chapter.estimatedMinutes} min
                            </Badge>
                            <Badge variant="secondary" className="font-mono text-[10px] h-5 px-1.5 select-none">
                                {lessonCount} lessons
                            </Badge>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'font-mono text-[10px] h-5 px-1.5 select-none',
                                    chapter.status === 'published' && 'text-terminal-green',
                                    chapter.status === 'draft' && 'text-yellow-400'
                                )}
                            >
                                {chapter.status}
                            </Badge>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-1">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={handleNavigate}>
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Open Details
                                </DropdownMenuItem>
                                {onPreview && (
                                    <DropdownMenuItem onClick={() => onPreview(chapter)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Preview
                                    </DropdownMenuItem>
                                )}
                                {onEdit && (
                                    <DropdownMenuItem onClick={() => onEdit(chapter)}>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Edit
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem>
                                    <Copy className="mr-2 h-4 w-4" />
                                    Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => onDelete(chapter)}
                                    className="text-terminal-red focus:text-terminal-red"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
