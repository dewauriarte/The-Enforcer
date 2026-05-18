import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, Pencil, Trash2, GripVertical, MoreVertical } from 'lucide-react';
import { Quiz, Chapter, Lesson } from '@/types';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const quizTypeLabels: Record<string, string> = {
    initial: 'Placement / Initial',
    final: 'Final Exam',
    lesson_quiz: 'Lesson Check',
    review: 'Review / Practice',
};

const quizTypeColors: Record<string, string> = {
    initial: 'text-yellow-400 bg-yellow-400/10',
    final: 'text-terminal-red bg-terminal-red/10',
    review: 'text-green-400 bg-green-400/10',
    lesson_quiz: 'text-pink-400 bg-pink-400/10',
};

interface SortableQuizCardProps {
    quiz: Quiz;
    id?: string;
    chapter?: Chapter;
    lesson?: Lesson;
    onEdit: (quiz: Quiz) => void;
    onDelete: (quiz: Quiz) => void;
    onPreview?: (quiz: Quiz) => void;
}

export function SortableQuizCard({ quiz, id, chapter, lesson, onEdit, onDelete, onPreview }: SortableQuizCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: id || quiz.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="relative group">
            <Card
                className={cn(
                    "hover:border-green-400/50 transition-colors cursor-pointer",
                    isDragging && "border-green-400/50"
                )}
                onClick={() => onPreview?.(quiz)}
            >
                <CardContent className="p-3 sm:p-4 flex items-start gap-3">
                    {/* Drag Handle */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none shrink-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <GripVertical className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-green-400/10 flex items-center justify-center shrink-0 mt-0.5">
                                <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-mono font-medium text-sm sm:text-base leading-tight break-words select-none">{quiz.title}</h3>
                                <p className="font-mono text-xs text-muted-foreground mt-1 select-none leading-tight line-clamp-2">
                                    {quizTypeLabels[quiz.type] || quiz.type} • {quiz.questions?.length || 0} questions
                                    {chapter && ` • Ch ${chapter.chapterNumber}`}
                                    {lesson && ` • L${lesson.lessonNumber}`}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-[calc(2rem+0.75rem)] sm:pl-[calc(2.5rem+0.75rem)]">
                            <Badge
                                variant="outline"
                                className={cn('font-mono text-[10px] h-5 px-1.5 select-none', quizTypeColors[quiz.type])}
                            >
                                {quizTypeLabels[quiz.type] || quiz.type}
                            </Badge>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'font-mono text-[10px] h-5 px-1.5 select-none',
                                    quiz.status === 'published' && 'text-terminal-green',
                                    quiz.status === 'draft' && 'text-yellow-400'
                                )}
                            >
                                {quiz.status}
                            </Badge>
                        </div>
                    </div>

                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-1">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit(quiz)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => onDelete(quiz)}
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
