import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Video, Music, FileIcon, PlayCircle, Pencil, Eye, MoreVertical, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MediaAsset } from '@/types';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface SortableMediaCardProps {
    id: string;
    media: MediaAsset;
    onDelete: (media: MediaAsset) => void;
    onEdit?: (media: MediaAsset) => void;
    onView?: (media: MediaAsset) => void;
}

export function SortableMediaCard({
    id,
    media,
    onDelete,
    onEdit,
    onView
}: SortableMediaCardProps) {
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
        <div ref={setNodeRef} style={style}>
            <Card 
                className={cn(
                    "hover:border-pink-400/50 transition-colors group",
                    isDragging && "border-pink-400/50",
                    onView && "cursor-pointer"
                )}
                onClick={() => onView?.(media)}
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

                    {/* Thumbnail */}
                    <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-md overflow-hidden bg-accent/30 flex items-center justify-center border relative group/preview">
                        {media.type === 'image' && media.url ? (
                            <img
                                src={media.url}
                                alt={media.name}
                                className="w-full h-full object-cover"
                            />
                        ) : media.type === 'youtube' ? (
                            (() => {
                                const youtubeId = media.url?.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^#&?]*)/)?.[1];
                                if (youtubeId) {
                                    return (
                                        <img
                                            src={`https://img.youtube.com/vi/${youtubeId}/0.jpg`}
                                            alt={media.name}
                                            className="w-full h-full object-cover"
                                        />
                                    );
                                }
                                return (
                                    <div className="flex flex-col items-center gap-1">
                                        <PlayCircle className="h-6 w-6 text-red-500" />
                                    </div>
                                );
                            })()
                        ) : media.type === 'video' ? (
                            <div className="flex flex-col items-center gap-1">
                                <Video className="h-6 w-6 text-purple-400" />
                            </div>
                        ) : media.type === 'audio' ? (
                            <div className="flex flex-col items-center gap-1">
                                <Music className="h-6 w-6 text-blue-400" />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-1">
                                <FileIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                                <h3 className="font-mono font-medium text-sm sm:text-base leading-tight break-words select-none">
                                    {media.name}
                                </h3>
                                <p className="font-mono text-xs text-muted-foreground mt-1 select-none line-clamp-2">
                                    {media.description || media.type}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="font-mono text-[10px] h-5 px-1.5 select-none uppercase">
                                {media.type}
                            </Badge>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'font-mono text-[10px] h-5 px-1.5 select-none',
                                    media.status === 'published' && 'text-terminal-green',
                                    media.status === 'draft' && 'text-yellow-400',
                                    media.status === 'archived' && 'text-muted-foreground'
                                )}
                            >
                                {media.status}
                            </Badge>
                        </div>
                    </div>

                    {/* Actions Menu */}
                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-1">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {onEdit && (
                                    <DropdownMenuItem onClick={() => onEdit(media)}>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Edit
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => onDelete(media)}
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
