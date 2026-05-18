import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Link as LinkIcon, Pencil, Trash2, GripVertical, MoreVertical } from 'lucide-react';
import { ResourceItem } from '@/types';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface SortableResourceCardProps {
    resource: ResourceItem;
    id?: string;
    onEdit: (resource: ResourceItem) => void;
    onDelete: (resource: ResourceItem) => void;
}

export function SortableResourceCard({ resource, id, onEdit, onDelete }: SortableResourceCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: id || resource.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
    };

    const handleOpenLink = () => {
        if (resource.url) {
            window.open(resource.url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div ref={setNodeRef} style={style} className="relative group">
            <Card 
                className={cn(
                    "hover:border-blue-400/50 transition-colors",
                    isDragging && "border-blue-400/50",
                    resource.url && "cursor-pointer"
                )}
                onClick={handleOpenLink}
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

                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-400/10 flex items-center justify-center shrink-0 mt-0.5">
                                <LinkIcon className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-mono font-medium text-sm sm:text-base leading-tight break-words select-none">
                                    {resource.title || "Untitled Resource"}
                                </h3>
                                <p className="font-mono text-xs text-muted-foreground mt-1 select-none leading-tight break-all">
                                    {resource.description || resource.url}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-[calc(2rem+0.75rem)] sm:pl-[calc(2.5rem+0.75rem)]">
                            <Badge variant="outline" className="font-mono text-[10px] h-5 px-1.5 select-none">
                                {resource.type}
                            </Badge>
                        </div>
                    </div>

                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-1">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {resource.url && (
                                    <DropdownMenuItem onClick={handleOpenLink}>
                                        <ExternalLink className="mr-2 h-4 w-4" />
                                        Open Link
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => onEdit(resource)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                    onClick={() => onDelete(resource)}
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
