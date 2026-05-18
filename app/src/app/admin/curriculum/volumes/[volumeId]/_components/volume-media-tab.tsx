'use client';

import { Plus, Image as ImageIcon } from 'lucide-react';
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
import { SortableMediaCard } from '@/components/admin/sortable-media-card';
import type { MediaAsset } from '@/types';

interface VolumeMediaTabProps {
    media: MediaAsset[];
    onUploadMedia: () => void;
    onEditMedia: (media: MediaAsset) => void;
    onDeleteMedia: (media: MediaAsset) => void;
    onPreviewMedia: (media: MediaAsset) => void;
    onMediaDragEnd: (event: DragEndEvent) => void;
}

export function VolumeMediaTab({
    media,
    onUploadMedia,
    onEditMedia,
    onDeleteMedia,
    onPreviewMedia,
    onMediaDragEnd,
}: VolumeMediaTabProps) {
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
                    <ImageIcon className="h-5 w-5 text-pink-400" />
                    Media Library
                </h2>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                    <Button
                        className="font-mono text-xs w-full sm:w-auto"
                        onClick={onUploadMedia}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Upload Media
                    </Button>
                </div>
            </div>

            {media.length === 0 ? (
                <Card className="py-12">
                    <div className="flex flex-col items-center justify-center">
                        <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="font-mono text-muted-foreground mb-4">No media files</p>
                        <Button
                            className="font-mono text-xs"
                            onClick={onUploadMedia}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Upload First Media
                        </Button>
                    </div>
                </Card>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={onMediaDragEnd}
                >
                    <SortableContext
                        items={media.map(m => `media-${m.id}`)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-2">
                            {media.map((item) => (
                                <SortableMediaCard
                                    key={item.id}
                                    id={`media-${item.id}`}
                                    media={item}
                                    onEdit={onEditMedia}
                                    onDelete={onDeleteMedia}
                                    onView={onPreviewMedia}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
}
