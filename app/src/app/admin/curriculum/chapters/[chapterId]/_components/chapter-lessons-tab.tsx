'use client';

import { Plus, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableLessonCard } from '@/components/admin/sortable-lesson-card';
import type { Lesson, SessionMode } from '@/types';

interface ChapterLessonsTabProps {
    lessons: Lesson[];
    onCreateLesson: (mode: SessionMode) => void;
    onDeleteLesson: (lesson: Lesson) => void;
    onLessonDragEnd: (event: DragEndEvent) => void;
}

export function ChapterLessonsTab({
    lessons,
    onCreateLesson,
    onDeleteLesson,
    onLessonDragEnd,
}: ChapterLessonsTabProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-mono text-lg font-bold">Lessons</h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button className="font-mono text-xs w-full sm:w-auto">
                                <Plus className="mr-2 h-4 w-4" />
                                New Lesson
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onCreateLesson('ACQUIRE')}>
                                <span className="text-blue-400 font-mono font-bold mr-2">ACQUIRE</span>
                                Learn new content
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onCreateLesson('FORGE')}>
                                <span className="text-yellow-400 font-mono font-bold mr-2">FORGE</span>
                                Practice skills
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onCreateLesson('PERFORM')}>
                                <span className="text-terminal-red font-mono font-bold mr-2">PERFORM</span>
                                Test mastery
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {lessons.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No lessons yet</p>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button className="font-mono text-xs">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create First Lesson
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => onCreateLesson('ACQUIRE')}>
                                    <span className="text-blue-400 font-mono">ACQUIRE</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onCreateLesson('FORGE')}>
                                    <span className="text-yellow-400 font-mono">FORGE</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onCreateLesson('PERFORM')}>
                                    <span className="text-terminal-red font-mono">PERFORM</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </Card>
            ) : (
                <div className="space-y-2">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={onLessonDragEnd}
                    >
                        <SortableContext
                            items={lessons.map(l => l.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            {lessons.map((lesson) => (
                                <SortableLessonCard
                                    key={lesson.id}
                                    id={lesson.id}
                                    lesson={lesson}
                                    onDelete={onDeleteLesson}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>
            )}
        </div>
    );
}
