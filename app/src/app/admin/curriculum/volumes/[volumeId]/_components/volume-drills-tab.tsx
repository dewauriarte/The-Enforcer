'use client';

import { Plus, Wand2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import type { Drill, Chapter, Lesson } from '@/types';

interface VolumeDrillsTabProps {
    drills: Drill[];
    chapters: Chapter[];
    lessons: Lesson[];
    onCreateDrill: () => void;
    onEditDrill: (drill: Drill) => void;
    onDeleteDrill: (drill: Drill) => void;
    onPreviewDrill: (drill: Drill) => void;
    onOpenAIGenerator: () => void;
    onDrillDragEnd: (event: DragEndEvent) => void;
}

export function VolumeDrillsTab({
    drills,
    chapters,
    lessons,
    onCreateDrill,
    onEditDrill,
    onDeleteDrill,
    onPreviewDrill,
    onOpenAIGenerator,
    onDrillDragEnd,
}: VolumeDrillsTabProps) {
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
                <h2 className="font-mono text-lg font-bold flex items-center gap-2">
                    <Zap className="h-5 w-5 text-orange-400" />
                    Drills
                </h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Button
                        className="font-mono text-xs bg-purple-600 hover:bg-purple-700 text-white border-0 w-full sm:w-auto"
                        onClick={onOpenAIGenerator}
                    >
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate with AI
                    </Button>
                    <Button
                        className="font-mono text-xs w-full sm:w-auto"
                        onClick={onCreateDrill}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        New Drill
                    </Button>
                </div>
            </div>

            {drills.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <Zap className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No drills in this volume</p>
                        <Button
                            className="font-mono text-xs"
                            onClick={onCreateDrill}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Create First Drill
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onDrillDragEnd}
                >
                    <SortableContext
                        items={drills.map(d => `tab-${d.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {drills.map((drill) => {
                                const chapter = chapters.find(c => c.id === drill.chapterId);
                                const lesson = lessons.find(l => l.id === drill.lessonId);
                                return (
                                    <SortableDrillCard
                                        key={drill.id}
                                        id={`tab-${drill.id}`}
                                        drill={drill}
                                        chapter={chapter}
                                        lesson={lesson}
                                        onEdit={onEditDrill}
                                        onDelete={onDeleteDrill}
                                        onPreview={onPreviewDrill}
                                    />
                                );
                            })}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}
