'use client';

import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Globe, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SortableResourceCard } from '@/components/admin/sortable-resource-card';
import type { ResourceItem } from '@/types';

interface ChapterResourcesTabProps {
    resources: ResourceItem[];
    onDragEnd: (event: DragEndEvent) => void;
    onNewResource: () => void;
    onEdit: (resource: ResourceItem) => void;
    onDelete: (resource: ResourceItem) => void;
}

export function ChapterResourcesTab({
    resources,
    onDragEnd,
    onNewResource,
    onEdit,
    onDelete,
}: ChapterResourcesTabProps) {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h2 className="font-mono text-lg font-bold flex items-center gap-2">
                    <Globe className="h-5 w-5 text-blue-400" />
                    Resources
                </h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Button className="font-mono text-xs w-full sm:w-auto" onClick={onNewResource}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Resource
                    </Button>
                </div>
            </div>

            {resources.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <Globe className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No resources in this chapter</p>
                        <Button className="font-mono text-xs" onClick={onNewResource}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add First Resource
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
                        items={resources.map((r) => `resource-${r.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {resources.map((resource) => (
                                <SortableResourceCard
                                    key={resource.id}
                                    id={`resource-${resource.id}`}
                                    resource={resource}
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

