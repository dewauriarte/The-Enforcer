import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Video, Music, FileIcon, ExternalLink, Pencil, Eye } from 'lucide-react';
import Link from 'next/link';
import { MediaAsset } from '@/types';

interface SortableMediaTileProps {
    id: string;
    media: MediaAsset;
    href: string;
    onEdit?: (media: MediaAsset) => void;
    onView?: (media: MediaAsset) => void;
}

export function SortableMediaTile({
    id,
    media,
    href,
    onEdit,
    onView
}: SortableMediaTileProps) {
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
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1 : 0,
        position: 'relative' as const,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="h-full">
            <div className="aspect-square rounded-lg border overflow-hidden hover:border-terminal-cyan/50 transition-colors cursor-grab active:cursor-grabbing group relative h-full bg-background">
                {media.type === 'image' && media.url ? (
                    <img
                        src={media.url}
                        alt={media.name}
                        className="w-full h-full object-cover"
                    />
                ) : media.type === 'video' ? (
                    <div className="w-full h-full bg-purple-400/10 flex items-center justify-center">
                        <Video className="h-6 w-6 text-purple-400" />
                    </div>
                ) : media.type === 'audio' ? (
                    <div className="w-full h-full bg-pink-400/10 flex items-center justify-center">
                        <Music className="h-6 w-6 text-pink-400" />
                    </div>
                ) : (
                    <div className="w-full h-full bg-blue-400/10 flex items-center justify-center">
                        <FileIcon className="h-6 w-6 text-blue-400" />
                    </div>
                )}

                {/* Overlay - allows dragging through it (pointer-events-none), but buttons are clickable */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none gap-2">
                    {onView ? (
                        <button
                            type="button"
                            className="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white transition-colors pointer-events-auto"
                            title="Preview"
                            onClick={(e) => {
                                e.stopPropagation();
                                onView(media);
                            }}
                        >
                            <Eye className="h-4 w-4" />
                        </button>
                    ) : (
                        <Link
                            href={href}
                            className="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white transition-colors pointer-events-auto"
                            title="Open Media"
                            onClick={(e) => e.stopPropagation()} // Prevent drag click interaction
                        >
                            <ExternalLink className="h-4 w-4" />
                        </Link>
                    )}
                    {onEdit && (
                        <button
                            type="button"
                            className="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white transition-colors pointer-events-auto"
                            title="Edit Media"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(media);
                            }}
                        >
                            <Pencil className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
