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
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import type { Drill, Chapter, Lesson } from '@/types';

interface DrillsTabContentProps {
    drills: Drill[];
    chapters?: Chapter[];
    lessons?: Lesson[];
    onCreateDrill: () => void;
    onEditDrill: (drill: Drill) => void;
    onDeleteDrill: (drill: Drill) => void;
    onPreviewDrill?: (drill: Drill) => void;
    onOpenAIGenerator?: () => void;
    onDrillDragEnd: (event: DragEndEvent) => void;
    showAIGenerator?: boolean;
}

export function DrillsTabContent({
    drills,
    chapters = [],
    lessons = [],
    onCreateDrill,
    onEditDrill,
    onDeleteDrill,
    onPreviewDrill,
    onOpenAIGenerator,
    onDrillDragEnd,
    showAIGenerator = true,
}: DrillsTabContentProps) {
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="font-mono text-lg font-bold flex items-center gap-2">
                    <Zap className="h-5 w-5 text-orange-400" />
                    Drills
                </h2>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    {showAIGenerator && onOpenAIGenerator && (
                        <Button
                            className="font-mono text-xs flex-1 md:flex-none bg-purple-600 hover:bg-purple-700 text-white"
                            onClick={onOpenAIGenerator}
                        >
                            <Wand2 className="mr-2 h-4 w-4" />
                            Generate with AI
                        </Button>
                    )}
                    <Button
                        className="font-mono text-xs bg-orange-600 hover:bg-orange-700 text-white flex-1 md:flex-none"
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
                        <p className="font-mono text-muted-foreground mb-4">No drills yet</p>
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
                        strategy={rectSortingStrategy}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
