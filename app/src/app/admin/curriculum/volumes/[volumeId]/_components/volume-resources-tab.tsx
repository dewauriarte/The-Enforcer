'use client';

import { Plus, Globe } from 'lucide-react';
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
import { SortableResourceCard } from '@/components/admin/sortable-resource-card';
import type { ResourceItem } from '@/types';

interface VolumeResourcesTabProps {
    resources: ResourceItem[];
    onCreateResource: () => void;
    onEditResource: (resource: ResourceItem) => void;
    onDeleteResource: (resource: ResourceItem) => void;
    onResourceDragEnd: (event: DragEndEvent) => void;
}

export function VolumeResourcesTab({
    resources,
    onCreateResource,
    onEditResource,
    onDeleteResource,
    onResourceDragEnd,
}: VolumeResourcesTabProps) {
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
                    <Globe className="h-5 w-5 text-blue-400" />
                    External Resources
                </h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Button
                        className="font-mono text-xs w-full sm:w-auto"
                        onClick={onCreateResource}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Resource
                    </Button>
                </div>
            </div>

            {resources.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <Globe className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No external resources</p>
                        <Button
                            className="font-mono text-xs"
                            onClick={onCreateResource}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add First Resource
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onResourceDragEnd}
                >
                    <SortableContext
                        items={resources.map(r => `tab-${r.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {resources.map((resource) => (
                                <SortableResourceCard
                                    key={resource.id}
                                    id={`tab-${resource.id}`}
                                    resource={resource}
                                    onEdit={onEditResource}
                                    onDelete={onDeleteResource}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}
