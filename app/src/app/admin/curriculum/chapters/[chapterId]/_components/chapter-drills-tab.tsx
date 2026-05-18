'use client';

import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Wand2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SortableDrillCard } from '@/components/admin/sortable-drill-card';
import type { Drill } from '@/types';

interface ChapterDrillsTabProps {
    drills: Drill[];
    onDragEnd: (event: DragEndEvent) => void;
    onGenerateAI: () => void;
    onNewDrill: () => void;
    onEdit: (drill: Drill) => void;
    onDelete: (drill: Drill) => void;
}

export function ChapterDrillsTab({
    drills,
    onDragEnd,
    onGenerateAI,
    onNewDrill,
    onEdit,
    onDelete,
}: ChapterDrillsTabProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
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
                        onClick={onGenerateAI}
                    >
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate with AI
                    </Button>
                    <Button className="font-mono text-xs w-full sm:w-auto" onClick={onNewDrill}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Drill
                    </Button>
                </div>
            </div>

            {drills.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <Zap className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No drills in this chapter</p>
                        <Button className="font-mono text-xs" onClick={onNewDrill}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create First Drill
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onDragEnd}
                >
                    <SortableContext
                        items={drills.map((d) => `drill-${d.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {drills.map((drill) => (
                                <SortableDrillCard
                                    key={drill.id}
                                    id={`drill-${drill.id}`}
                                    drill={drill}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}

