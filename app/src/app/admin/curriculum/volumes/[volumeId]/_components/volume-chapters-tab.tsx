'use client';

import Link from 'next/link';
import { Plus, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { SortableChapterCard } from '@/components/admin/sortable-chapter-card';
import type { Chapter, Lesson } from '@/types';

interface VolumeChaptersTabProps {
    chapters: Chapter[];
    lessons: Lesson[];
    onCreateChapter: () => void;
    onEditChapter: (chapter: Chapter) => void;
    onDeleteChapter: (chapter: Chapter) => void;
    onPreviewChapter: (chapter: Chapter) => void;
    onChapterDragEnd: (event: DragEndEvent) => void;
}

export function VolumeChaptersTab({
    chapters,
    lessons,
    onCreateChapter,
    onEditChapter,
    onDeleteChapter,
    onPreviewChapter,
    onChapterDragEnd,
}: VolumeChaptersTabProps) {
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
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <h2 className="font-mono text-lg font-bold">Chapters</h2>
                <Button onClick={onCreateChapter} className="font-mono text-xs w-full sm:w-auto">
                    <Plus className="mr-2 h-4 w-4" />
                    New Chapter
                </Button>
            </div>

            {chapters.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No chapters yet</p>
                        <Button onClick={onCreateChapter} className="font-mono text-xs">
                            <Plus className="mr-2 h-4 w-4" />
                            Create First Chapter
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="space-y-2">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={onChapterDragEnd}
                    >
                        <SortableContext
                            items={chapters.map(c => c.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            {chapters.map((chapter) => {
                                const chapterLessons = lessons.filter(l => l.chapterId === chapter.id);
                                return (
                                    <SortableChapterCard
                                        key={chapter.id}
                                        id={chapter.id}
                                        chapter={chapter}
                                        lessonCount={chapterLessons.length}
                                        onEdit={onEditChapter}
                                        onDelete={onDeleteChapter}
                                        onPreview={onPreviewChapter}
                                    />
                                );
                            })}
                        </SortableContext>
                    </DndContext>
                </div>
            )}
        </div>
    );
}
